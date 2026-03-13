import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import express from "express";
import { jest } from "@jest/globals";

let mongo;
let app;
let originalModelServiceGetModel;

global.fetch = jest.fn();

describe("Sistema — Backend02 — Dashboards", () => {
  beforeAll(async () => {
    console.log("Iniciando MongoDB Memory Server...");
    
    mongo = await MongoMemoryServer.create();
    const uri = mongo.getUri();
    
    // Desconecta qualquer conexão existente
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    
    // Limpa models e schemas existentes
    mongoose.models = {};
    mongoose.modelSchemas = {};
    
    // Conecta ao Memory Server
    await mongoose.connect(uri, {
      bufferCommands: false,
    });
    
    console.log("Mongoose conectado ao Memory Server:", uri);
    
    // Importa e mocka o ModelService DEPOIS da conexão
    const { ModelService } = await import("../../backend02/src/services/ModelService.js");
    
    // Salva o método original
    originalModelServiceGetModel = ModelService.getModel;
    
    // Substitui o método getModel para usar a conexão do teste
    ModelService.getModel = async function(modelName) {
      const key = String(modelName).toLowerCase();
      const mapping = {
        receita: "Receita",
        despesa: "Despesa",
        investimento: "Investimento",
        categoria: "Categoria",
        receitamodel: "Receita",
        despesamodel: "Despesa",
        investimentomodel: "Investimento"
      };
      
      const collectionName = mapping[key] || modelName;
      
      // Usa a conexão ativa do mongoose (Memory Server)
      if (mongoose.connection.models[collectionName]) {
        return mongoose.connection.models[collectionName];
      }
      
      const schema = new mongoose.Schema({}, { 
        collection: collectionName, 
        strict: false 
      });
      
      const model = mongoose.connection.model(collectionName, schema);
      console.log(`✅ Mock ModelService: criado model '${collectionName}' na conexão de teste`);
      
      return model;
    };
    
    // Agora importa as rotas (que usarão o ModelService mockado)
    const dashboardsRoutes = (await import("../../backend02/src/routes/dashboardsRoutes.js")).default;
    
    // Cria app Express para testes
    app = express();
    app.use(express.json());
    app.use("/api/dashboards", dashboardsRoutes);
    
    console.log("App de teste configurado");
  }, 60000);

  afterAll(async () => {
    console.log("Limpando ambiente de testes...");
    
    // Restaura o ModelService original
    if (originalModelServiceGetModel) {
      const { ModelService } = await import("../../backend02/src/services/ModelService.js");
      ModelService.getModel = originalModelServiceGetModel;
    }
    
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
    if (mongo) {
      await mongo.stop();
    }
    console.log("Ambiente limpo");
  }, 60000);

  beforeEach(async () => {
    // Limpa todas as collections
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      await collections[key].deleteMany({});
    }
    jest.clearAllMocks();
  }, 30000);

  const fakeUserId = new mongoose.Types.ObjectId();

  // TESTE 1 — Despesas por categoria (CORRIGIDO)
  it("Deve retornar despesas agrupadas por categoria", async () => {
    const hoje = new Date();
    const Despesa = mongoose.connection.collection("Despesa");
    const Categoria = mongoose.connection.collection("Categoria");

    // Primeiro cria as categorias
    const catAlimentacao = new mongoose.Types.ObjectId();
    const catTransporte = new mongoose.Types.ObjectId();

    await Categoria.insertMany([
      { 
        _id: catAlimentacao,
        nomeCategoria: "Alimentação",
        tipoCategoria: "despesa",
        usuarioId: fakeUserId
      },
      { 
        _id: catTransporte,
        nomeCategoria: "Transporte",
        tipoCategoria: "despesa",
        usuarioId: fakeUserId
      }
    ]);

    // Agora insere despesas com _idCategoria (não categoria)
    await Despesa.insertMany([
      { 
        _idUsuario: fakeUserId.toString(),
        _idCategoria: catAlimentacao, // ObjectId da categoria
        valordespesa: 150, 
        datadespesa: hoje 
      },
      { 
        _idUsuario: fakeUserId.toString(),
        _idCategoria: catAlimentacao,
        valordespesa: 50, 
        datadespesa: hoje 
      },
      { 
        _idUsuario: fakeUserId.toString(),
        _idCategoria: catTransporte,
        valordespesa: 100, 
        datadespesa: hoje 
      }
    ]);

    const res = await request(app)
      .get(`/api/dashboards/despesasCategoria/${fakeUserId}`)
      .query({
        startDate: new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString(),
        endDate: hoje.toISOString()
      });

    console.log("Teste 1 - Status:", res.status);
    console.log("Teste 1 - Body:", JSON.stringify(res.body, null, 2));
    
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(2);
    
    const alimentacao = res.body.find(c => c.categoria === "Alimentação");
    const transporte = res.body.find(c => c.categoria === "Transporte");
    
    expect(alimentacao).toBeDefined();
    expect(alimentacao.total).toBe(200);
    expect(transporte).toBeDefined();
    expect(transporte.total).toBe(100);
  });

  // TESTE 2 — Economia mensal
  it("Deve calcular a economia mensal corretamente", async () => {
    const hoje = new Date();

    const Receita = mongoose.connection.collection("Receita");
    const Despesa = mongoose.connection.collection("Despesa");

    await Receita.insertMany([
      { 
        _idUsuario: fakeUserId.toString(),
        valorReceita: 3000, 
        dataReceita: hoje 
      },
      { 
        _idUsuario: fakeUserId.toString(),
        valorReceita: 500, 
        dataReceita: hoje 
      }
    ]);

    await Despesa.insertMany([
      { 
        _idUsuario: fakeUserId.toString(),
        valordespesa: 1200, 
        datadespesa: hoje 
      },
      { 
        _idUsuario: fakeUserId.toString(),
        valordespesa: 800, 
        datadespesa: hoje 
      }
    ]);

    const res = await request(app)
      .get(`/api/dashboards/economiaMensal/${fakeUserId}`)
      .query({
        startDate: new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString(),
        endDate: hoje.toISOString()
      });

    console.log("Teste 2 - Status:", res.status);
    console.log("Teste 2 - Body:", JSON.stringify(res.body, null, 2));

    expect(res.status).toBe(200);
    expect(res.body.economia).toBeDefined();
    expect(res.body.economia.totalReceitas).toBe(3500);
    expect(res.body.economia.totalDespesas).toBe(2000);
    expect(res.body.economia.economia).toBe(1500);
  });

  // TESTE 3 — Evolução despesas
  it("Deve retornar a evolução de despesas ao longo dos meses", async () => {
    const ano = new Date().getFullYear();
    const Despesa = mongoose.connection.collection("Despesa");

    await Despesa.insertMany([
      { 
        _idUsuario: fakeUserId.toString(),
        valordespesa: 1000, 
        datadespesa: new Date(ano, 0, 15) 
      },
      { 
        _idUsuario: fakeUserId.toString(),
        valordespesa: 1500, 
        datadespesa: new Date(ano, 1, 15) 
      },
      { 
        _idUsuario: fakeUserId.toString(),
        valordespesa: 1200, 
        datadespesa: new Date(ano, 2, 15) 
      }
    ]);

    const res = await request(app)
      .get(`/api/dashboards/evolucaoDespesas/${fakeUserId}`)
      .query({
        startDate: new Date(ano, 0, 1).toISOString(),
        endDate: new Date(ano, 2, 31).toISOString()
      });

    console.log("Teste 3 - Status:", res.status);
    console.log("Teste 3 - Body:", JSON.stringify(res.body, null, 2));

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(3);
    expect(res.body[0].total).toBe(1000);
    expect(res.body[1].total).toBe(1500);
    expect(res.body[2].total).toBe(1200);
  });

  // TESTE 4 — Mock backend01
  it("Deve retornar contas e saldos do backend01", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => [
        { _id: "1", banco: "Inter", saldo: { $numberDecimal: "1000" } }
      ]
    });

    const res = await request(app)
      .get(`/api/dashboards/contasSaldo/${fakeUserId}`);

    console.log("Teste 4 - Status:", res.status);
    console.log("Teste 4 - Body:", JSON.stringify(res.body, null, 2));

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
    expect(res.body[0].saldo).toBe(1000);
  });

  // TESTE 5 — Sem categoria → Outros
  it("Deve categorizar despesas sem categoria como 'Outros'", async () => {
    const hoje = new Date();
    const Despesa = mongoose.connection.collection("Despesa");

    await Despesa.insertMany([
      { 
        _idUsuario: fakeUserId.toString(),
        valordespesa: 100, 
        datadespesa: hoje 
        // Sem _idCategoria
      },
      { 
        _idUsuario: fakeUserId.toString(),
        _idCategoria: null, 
        valordespesa: 200, 
        datadespesa: hoje 
      }
    ]);

    const res = await request(app)
      .get(`/api/dashboards/despesasCategoria/${fakeUserId}`)
      .query({
        startDate: new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString(),
        endDate: hoje.toISOString()
      });

    console.log("Teste 5 - Status:", res.status);
    console.log("Teste 5 - Body:", JSON.stringify(res.body, null, 2));

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    const outros = res.body.find(c => c.categoria === "Outros");
    expect(outros).toBeDefined();
    expect(outros.total).toBe(300);
  });

  // TESTE 6 — Backend01 offline
  it("Deve retornar erro 500 quando backend01 está indisponível", async () => {
    global.fetch.mockRejectedValueOnce(new Error("Connection refused"));

    const res = await request(app)
      .get(`/api/dashboards/contasSaldo/${fakeUserId}`);

    console.log("Teste 6 - Status:", res.status);
    console.log("Teste 6 - Body:", JSON.stringify(res.body, null, 2));

    expect(res.status).toBe(500);
    expect(res.body.error).toContain("Erro ao obter contas");
  });

  // TESTE 7 — Validação start/end
  it("Deve retornar erro 400 se startDate ou endDate não forem fornecidos", async () => {
    const res = await request(app)
      .get(`/api/dashboards/evolucaoDespesas/${fakeUserId}`);

    console.log("Teste 7 - Status:", res.status);
    console.log("Teste 7 - Body:", JSON.stringify(res.body, null, 2));

    expect(res.status).toBe(400);
    expect(res.body.error).toContain("obrigatórios");
  });

  // TESTE 8 — Filtro por período (CORRIGIDO)
  it("Deve filtrar despesas apenas no período especificado", async () => {
    const ano = new Date().getFullYear();
    const Despesa = mongoose.connection.collection("Despesa");
    const Categoria = mongoose.connection.collection("Categoria");

    // Cria categorias
    const catX = new mongoose.Types.ObjectId();
    const catAlimentacao = new mongoose.Types.ObjectId();

    await Categoria.insertMany([
      { 
        _id: catX,
        nomeCategoria: "X",
        tipoCategoria: "despesa",
        usuarioId: fakeUserId
      },
      { 
        _id: catAlimentacao,
        nomeCategoria: "Alimentação",
        tipoCategoria: "despesa",
        usuarioId: fakeUserId
      }
    ]);

    await Despesa.insertMany([
      { 
        _idUsuario: fakeUserId.toString(),
        _idCategoria: catX,
        valordespesa: 500, 
        datadespesa: new Date(ano, 0, 5) // Janeiro
      },
      { 
        _idUsuario: fakeUserId.toString(),
        _idCategoria: catAlimentacao,
        valordespesa: 1000, 
        datadespesa: new Date(ano, 1, 10) // Fevereiro
      }
    ]);

    const res = await request(app)
      .get(`/api/dashboards/despesasCategoria/${fakeUserId}`)
      .query({
        startDate: new Date(ano, 1, 1).toISOString(), // Início de fevereiro
        endDate: new Date(ano, 1, 28).toISOString()   // Fim de fevereiro
      });

    console.log("Teste 8 - Status:", res.status);
    console.log("Teste 8 - Body:", JSON.stringify(res.body, null, 2));

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
    expect(res.body[0].categoria).toBe("Alimentação");
    expect(res.body[0].total).toBe(1000);
  });
});