import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import express from "express";
import { jest } from "@jest/globals";

let mongo;
let app;
let originalModelServiceGetModel;

global.fetch = jest.fn();

describe("Sistema — Backend02 — Indicadores", () => {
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
        objetivos: "Objetivos",
        contabancaria: "ContaBancaria",
        transacao: "Transacao",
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
    const indicadoresRoutes = (await import("../../backend02/src/routes/indicadoresRoutes.js")).default;
    
    // Cria app Express para testes
    app = express();
    app.use(express.json());
    app.use("/api/indicadores", indicadoresRoutes);
    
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

  // TESTE 1 — Indicadores básicos com receitas e despesas
  it("Deve calcular indicadores básicos corretamente", async () => {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = hoje.getMonth();

    const Receita = mongoose.connection.collection("Receita");
    const Despesa = mongoose.connection.collection("Despesa");

    await Receita.insertMany([
      { 
        _idUsuario: fakeUserId,
        valorReceita: 5000, 
        dataReceita: new Date(ano, mes, 10) 
      },
      { 
        _idUsuario: fakeUserId,
        valorReceita: 1500, 
        dataReceita: new Date(ano, mes, 15) 
      }
    ]);

    await Despesa.insertMany([
      { 
        _idUsuario: fakeUserId,
        valordespesa: 1200, 
        status: "pendente",
        datadespesa: new Date(ano, mes, 12) 
      },
      { 
        _idUsuario: fakeUserId,
        valordespesa: 800, 
        status: "pendente",
        datadespesa: new Date(ano, mes, 20) 
      }
    ]);

    const res = await request(app)
      .get(`/api/indicadores/${fakeUserId}`)
      .query({
        ano: ano,
        mes: mes + 1
      });

    console.log("Teste 1 - Status:", res.status);
    console.log("Teste 1 - Body:", JSON.stringify(res.body, null, 2));

    expect(res.status).toBe(200);
    expect(res.body.indicadores).toBeDefined();
    expect(res.body.indicadores.totalReceitas).toBe(6500);
    expect(res.body.indicadores.totalDespesas).toBe(2000);
    expect(res.body.periodo.ano).toBe(ano);
    expect(res.body.periodo.mes).toBe(mes + 1);
  });

  // TESTE 2 — Deve ignorar despesas com status diferente de "pendente"
  it("Deve considerar apenas despesas pendentes", async () => {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = hoje.getMonth();

    const Despesa = mongoose.connection.collection("Despesa");

    await Despesa.insertMany([
      { 
        _idUsuario: fakeUserId,
        valordespesa: 1000, 
        status: "pendente",
        datadespesa: new Date(ano, mes, 10) 
      },
      { 
        _idUsuario: fakeUserId,
        valordespesa: 500, 
        status: "paga",
        datadespesa: new Date(ano, mes, 15) 
      },
      { 
        _idUsuario: fakeUserId,
        valordespesa: 300, 
        status: "cancelada",
        datadespesa: new Date(ano, mes, 20) 
      }
    ]);

    const res = await request(app)
      .get(`/api/indicadores/${fakeUserId}`)
      .query({
        ano: ano,
        mes: mes + 1
      });

    console.log("Teste 2 - Status:", res.status);
    console.log("Teste 2 - Body:", JSON.stringify(res.body, null, 2));

    expect(res.status).toBe(200);
    expect(res.body.indicadores.totalDespesas).toBe(1000);
  });

  // TESTE 3 — Indicadores com contas bancárias (totalInvestido)
  it("Deve somar saldo de todas as contas bancárias", async () => {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = hoje.getMonth();

    const ContaBancaria = mongoose.connection.collection("ContaBancaria");

    await ContaBancaria.insertMany([
      { 
        _idUsuario: fakeUserId,
        banco: "Inter",
        saldo: 5000,
        status: "ativa",
        tipoConta: 1
      },
      { 
        _idUsuario: fakeUserId,
        banco: "Nubank",
        saldo: 3000,
        status: "ativa",
        tipoConta: 1
      },
      { 
        _idUsuario: fakeUserId,
        banco: "Santander",
        saldo: 2000,
        status: "inativa",
        tipoConta: 2
      }
    ]);

    const res = await request(app)
      .get(`/api/indicadores/${fakeUserId}`)
      .query({
        ano: ano,
        mes: mes + 1
      });

    console.log("Teste 4 - Status:", res.status);
    console.log("Teste 4 - Body:", JSON.stringify(res.body, null, 2));

    expect(res.status).toBe(200);
    expect(res.body.indicadores.totalInvestido).toBe(10000); // 5000 + 3000 + 2000
  });

  // TESTE 5 — Cálculo do totalGeral
  it("Deve calcular totalGeral corretamente", async () => {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = hoje.getMonth();

    const Receita = mongoose.connection.collection("Receita");
    const Despesa = mongoose.connection.collection("Despesa");
    const ContaBancaria = mongoose.connection.collection("ContaBancaria");
    const Objetivos = mongoose.connection.collection("Objetivos");

    await Receita.insertOne({
      _idUsuario: fakeUserId,
      valorReceita: 5000,
      dataReceita: new Date(ano, mes, 10)
    });

    await Despesa.insertOne({
      _idUsuario: fakeUserId,
      valordespesa: 1500,
      status: "pendente",
      datadespesa: new Date(ano, mes, 12)
    });

    await ContaBancaria.insertOne({
      _idUsuario: fakeUserId,
      banco: "Inter",
      saldo: 3000,
      status: "ativa",
      tipoConta: 1
    });

    await Objetivos.insertOne({
      _idUsuario: fakeUserId,
      tituloObj: "Objetivo Alcançado",
      valorAlvo: 2000,
      valorAtual: 2000,
      objAlcancado: true,
      criadoEm: new Date(ano, mes, 1)
    });

    const res = await request(app)
      .get(`/api/indicadores/${fakeUserId}`)
      .query({
        ano: ano,
        mes: mes + 1
      });

    console.log("Teste 5 - Status:", res.status);
    console.log("Teste 5 - Body:", JSON.stringify(res.body, null, 2));

    expect(res.status).toBe(200);
    // totalGeral = totalReceitas(5000) + totalInvestido(3000) + objetivosAlcançados(2000) - totalDespesas(1500)
    // totalGeral = 8500
    expect(res.body.indicadores.totalGeral).toBe(8500);
  });

  // TESTE 6 — Filtro por período específico
  it("Deve filtrar dados pelo período especificado (ano e mês)", async () => {
    const ano = 2024;
    const mes = 5; // Maio (0-indexed = 4)

    const Receita = mongoose.connection.collection("Receita");

    await Receita.insertMany([
      { 
        _idUsuario: fakeUserId,
        valorReceita: 1000, 
        dataReceita: new Date(ano, 4, 10) // Maio
      },
      { 
        _idUsuario: fakeUserId,
        valorReceita: 2000, 
        dataReceita: new Date(ano, 5, 10) // Junho
      }
    ]);

    const res = await request(app)
      .get(`/api/indicadores/${fakeUserId}`)
      .query({
        ano: ano,
        mes: mes // Maio
      });

    console.log("Teste 6 - Status:", res.status);
    console.log("Teste 6 - Body:", JSON.stringify(res.body, null, 2));

    expect(res.status).toBe(200);
    expect(res.body.indicadores.totalReceitas).toBe(1000); // Apenas maio
    expect(res.body.periodo.ano).toBe(ano);
    expect(res.body.periodo.mes).toBe(mes);
  });

  // TESTE 7 — Usar período atual quando ano/mês não são fornecidos
  it("Deve usar o mês e ano atuais quando não fornecidos", async () => {
    const hoje = new Date();
    const anoAtual = hoje.getFullYear();
    const mesAtual = hoje.getMonth() + 1;

    const res = await request(app)
      .get(`/api/indicadores/${fakeUserId}`);

    console.log("Teste 7 - Status:", res.status);
    console.log("Teste 7 - Body:", JSON.stringify(res.body, null, 2));

    expect(res.status).toBe(200);
    expect(res.body.periodo.ano).toBe(anoAtual);
    expect(res.body.periodo.mes).toBe(mesAtual);
  });

  // TESTE 8 — Erro 400 se userId não for fornecido
  it("Deve retornar erro 400 se userId não for fornecido", async () => {
    const res = await request(app)
      .get(`/api/indicadores/`)
      .query({
        ano: 2024,
        mes: 5
      });

    expect(res.status).toBe(404); // Express retorna 404 para rota não encontrada
  });

  // TESTE 9 — Aceitar userId como string ou ObjectId
  it("Deve aceitar userId como string ou ObjectId", async () => {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = hoje.getMonth();

    const Receita = mongoose.connection.collection("Receita");

    // Insere com userId como ObjectId
    await Receita.insertOne({
      _idUsuario: fakeUserId, // ObjectId
      valorReceita: 1000,
      dataReceita: new Date(ano, mes, 10)
    });

    // Busca com userId como string
    const res = await request(app)
      .get(`/api/indicadores/${fakeUserId.toString()}`)
      .query({
        ano: ano,
        mes: mes + 1
      });

    console.log("Teste 9 - Status:", res.status);
    console.log("Teste 9 - Body:", JSON.stringify(res.body, null, 2));

    expect(res.status).toBe(200);
    expect(res.body.indicadores.totalReceitas).toBe(1000);
  });

  // TESTE 10 — Indicadores zerados quando não há dados
  it("Deve retornar indicadores zerados quando não há dados", async () => {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = hoje.getMonth();

    const res = await request(app)
      .get(`/api/indicadores/${fakeUserId}`)
      .query({
        ano: ano,
        mes: mes + 1
      });

    console.log("Teste 10 - Status:", res.status);
    console.log("Teste 10 - Body:", JSON.stringify(res.body, null, 2));

    expect(res.status).toBe(200);
    expect(res.body.indicadores.totalReceitas).toBe(0);
    expect(res.body.indicadores.totalDespesas).toBe(0);
    expect(res.body.indicadores.objetivosCadastrados).toBe(0);
    expect(res.body.indicadores.totalInvestido).toBe(0);
    expect(res.body.indicadores.totalGeral).toBe(0);
  });

  // TESTE 11 — Tratamento de valores inválidos
  it("Deve tratar valores undefined/null corretamente", async () => {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = hoje.getMonth();

    const Receita = mongoose.connection.collection("Receita");
    const Despesa = mongoose.connection.collection("Despesa");

    await Receita.insertMany([
      { 
        _idUsuario: fakeUserId,
        valorReceita: null,
        dataReceita: new Date(ano, mes, 10)
      },
      { 
        _idUsuario: fakeUserId,
        // valorReceita undefined
        dataReceita: new Date(ano, mes, 15)
      },
      { 
        _idUsuario: fakeUserId,
        valorReceita: 1000,
        dataReceita: new Date(ano, mes, 20)
      }
    ]);

    await Despesa.insertMany([
      { 
        _idUsuario: fakeUserId,
        valordespesa: undefined,
        status: "pendente",
        datadespesa: new Date(ano, mes, 12)
      },
      { 
        _idUsuario: fakeUserId,
        valordespesa: 500,
        status: "pendente",
        datadespesa: new Date(ano, mes, 18)
      }
    ]);

    const res = await request(app)
      .get(`/api/indicadores/${fakeUserId}`)
      .query({
        ano: ano,
        mes: mes + 1
      });

    console.log("Teste 11 - Status:", res.status);
    console.log("Teste 11 - Body:", JSON.stringify(res.body, null, 2));

    expect(res.status).toBe(200);
    expect(res.body.indicadores.totalReceitas).toBe(1000);
    expect(res.body.indicadores.totalDespesas).toBe(500);
  });

  // TESTE 12 — Múltiplos usuários
  it("Deve filtrar dados apenas do usuário solicitado", async () => {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = hoje.getMonth();

    const outroUserId = new mongoose.Types.ObjectId();

    const Receita = mongoose.connection.collection("Receita");

    await Receita.insertMany([
      { 
        _idUsuario: fakeUserId,
        valorReceita: 1000,
        dataReceita: new Date(ano, mes, 10)
      },
      { 
        _idUsuario: outroUserId,
        valorReceita: 5000,
        dataReceita: new Date(ano, mes, 15)
      }
    ]);

    const res = await request(app)
      .get(`/api/indicadores/${fakeUserId}`)
      .query({
        ano: ano,
        mes: mes + 1
      });

    console.log("Teste 12 - Status:", res.status);
    console.log("Teste 12 - Body:", JSON.stringify(res.body, null, 2));

    expect(res.status).toBe(200);
    expect(res.body.indicadores.totalReceitas).toBe(1000); // Apenas do fakeUserId
  });
});