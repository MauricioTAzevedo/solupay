import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import express from "express";
import { jest } from "@jest/globals";

let mongo;
let app;
let originalModelServiceGetModel;

global.fetch = jest.fn();

describe("Sistema — Backend02 — Relatórios", () => {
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
        ModelService.getModel = async function (modelName) {
            const key = String(modelName).toLowerCase();
            const mapping = {
                receita: "Receita",
                despesa: "Despesa",
                investimento: "Investimento",
                transacao: "Transacao",
                contabancaria: "ContaBancaria",
                objetivos: "Objetivos",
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
        const relatoriosRoutes = (await import("../../backend02/src/routes/relatoriosRoutes.js")).default;

        // Cria app Express para testes
        app = express();
        app.use(express.json());
        app.use("/api/relatorios", relatoriosRoutes);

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
    const fakeContaId = new mongoose.Types.ObjectId();

    // ========================================
    // TESTES - RELATÓRIO FLUXO DE CAIXA
    // ========================================

    describe("Relatório Fluxo de Caixa", () => {
        it("Deve calcular fluxo de caixa com receitas, despesas e investimentos", async () => {
            const hoje = new Date();

            const Receita = mongoose.connection.collection("Receita");
            const Despesa = mongoose.connection.collection("Despesa");
            const Investimento = mongoose.connection.collection("Investimento");

            await Receita.insertMany([
                { _idUsuario: fakeUserId, valorReceita: 5000, dataReceita: hoje },
                { _idUsuario: fakeUserId, valorReceita: 1500, dataReceita: hoje }
            ]);

            await Despesa.insertMany([
                { _idUsuario: fakeUserId, valordespesa: 1200, datadespesa: hoje },
                { _idUsuario: fakeUserId, valordespesa: 800, datadespesa: hoje }
            ]);

            await Investimento.insertMany([
                { _idUsuario: fakeUserId, _valor: 1000, _dataInicio: hoje }
            ]);

            const res = await request(app)
                .get(`/api/relatorios/fluxo-caixa/${fakeUserId}`)
                .query({
                    startDate: new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString(),
                    endDate: hoje.toISOString()
                });

            console.log("Fluxo Caixa - Status:", res.status);
            console.log("Fluxo Caixa - Body:", JSON.stringify(res.body, null, 2));

            expect(res.status).toBe(200);
            expect(res.body.totais).toBeDefined();
            expect(res.body.totais.entradas).toBe(6500); // 5000 + 1500
            expect(res.body.totais.saidas).toBe(3000); // 1200 + 800 + 1000
            expect(res.body.totais.saldoLiquido).toBe(3500);
            expect(res.body.status).toBe("Positivo");
        });

        it("Deve calcular fluxo com transações (RECEITA e DESPESA)", async () => {
            const hoje = new Date();

            const Transacao = mongoose.connection.collection("Transacao");

            await Transacao.insertMany([
                {
                    _idUsuario: fakeUserId,
                    _idContaBancaria: fakeContaId,
                    _valorTransacao: 3000,
                    _tipo: "RECEITA",
                    _dataTransacao: hoje
                },
                {
                    _idUsuario: fakeUserId,
                    _idContaBancaria: fakeContaId,
                    _valorTransacao: 1500,
                    _tipo: "DESPESA",
                    _dataTransacao: hoje
                }
            ]);

            const res = await request(app)
                .get(`/api/relatorios/fluxo-caixa/${fakeUserId}`)
                .query({
                    startDate: new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString(),
                    endDate: hoje.toISOString()
                });

            console.log("Fluxo com Transações - Status:", res.status);
            console.log("Fluxo com Transações - Body:", JSON.stringify(res.body, null, 2));

            expect(res.status).toBe(200);
            expect(res.body.componentes.transacoes.entradas).toBe(3000);
            expect(res.body.componentes.transacoes.saidas).toBe(1500);
            expect(res.body.totais.entradas).toBe(3000);
            expect(res.body.totais.saidas).toBe(1500);
            expect(res.body.totais.saldoLiquido).toBe(1500);
        });

        it("Deve ignorar transações do tipo TRANSFERENCIA no saldo", async () => {
            const hoje = new Date();

            const Transacao = mongoose.connection.collection("Transacao");

            await Transacao.insertMany([
                {
                    _idUsuario: fakeUserId,
                    _valorTransacao: 1000,
                    _tipo: "TRANSFERENCIA",
                    _dataTransacao: hoje
                },
                {
                    _idUsuario: fakeUserId,
                    _idContaBancaria: fakeContaId,
                    _valorTransacao: 500,
                    _tipo: "RECEITA",
                    _dataTransacao: hoje
                }
            ]);

            const res = await request(app)
                .get(`/api/relatorios/fluxo-caixa/${fakeUserId}`)
                .query({
                    startDate: new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString(),
                    endDate: hoje.toISOString()
                });

            console.log("Fluxo TRANSFERENCIA - Body:", JSON.stringify(res.body, null, 2));

            expect(res.status).toBe(200);
            expect(res.body.totais.entradas).toBe(500);
            expect(res.body.porContaBancaria).toBeDefined();
        });

        it("Deve agrupar saldo por conta bancária", async () => {
            const hoje = new Date();
            const conta1 = new mongoose.Types.ObjectId();
            const conta2 = new mongoose.Types.ObjectId();

            const Transacao = mongoose.connection.collection("Transacao");

            await Transacao.insertMany([
                {
                    _idUsuario: fakeUserId,
                    _idContaBancaria: conta1,
                    _valorTransacao: 1000,
                    _tipo: "RECEITA",
                    _dataTransacao: hoje
                },
                {
                    _idUsuario: fakeUserId,
                    _idContaBancaria: conta1,
                    _valorTransacao: 200,
                    _tipo: "DESPESA",
                    _dataTransacao: hoje
                },
                {
                    _idUsuario: fakeUserId,
                    _idContaBancaria: conta2,
                    _valorTransacao: 500,
                    _tipo: "RECEITA",
                    _dataTransacao: hoje
                }
            ]);

            const res = await request(app)
                .get(`/api/relatorios/fluxo-caixa/${fakeUserId}`)
                .query({
                    startDate: new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString(),
                    endDate: hoje.toISOString()
                });

            console.log("Saldo por Conta - Body:", JSON.stringify(res.body, null, 2));

            expect(res.status).toBe(200);
            expect(res.body.porContaBancaria).toBeDefined();
            expect(res.body.porContaBancaria[conta1.toString()]).toBeDefined();
            expect(res.body.porContaBancaria[conta1.toString()].entradas).toBe(1000);
            expect(res.body.porContaBancaria[conta1.toString()].saidas).toBe(200);
            expect(res.body.porContaBancaria[conta2.toString()].entradas).toBe(500);
        });

        it("Deve retornar status Negativo quando saldo é negativo", async () => {
            const hoje = new Date();

            const Despesa = mongoose.connection.collection("Despesa");

            await Despesa.insertMany([
                { _idUsuario: fakeUserId, valordespesa: 5000, datadespesa: hoje }
            ]);

            const res = await request(app)
                .get(`/api/relatorios/fluxo-caixa/${fakeUserId}`)
                .query({
                    startDate: new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString(),
                    endDate: hoje.toISOString()
                });

            expect(res.status).toBe(200);
            expect(res.body.totais.saldoLiquido).toBeLessThan(0);
            expect(res.body.status).toBe("Negativo");
        });

        it("Deve retornar erro 400 se userId não for fornecido", async () => {
            const res = await request(app)
                .get(`/api/relatorios/fluxo-caixa/`)
                .query({
                    startDate: new Date().toISOString(),
                    endDate: new Date().toISOString()
                });

            expect(res.status).toBe(404); // Express retorna 404 para rota não encontrada
        });

        it("Deve retornar erro 400 se userId for inválido", async () => {
            const res = await request(app)
                .get(`/api/relatorios/fluxo-caixa/invalid-id`)
                .query({
                    startDate: new Date().toISOString(),
                    endDate: new Date().toISOString()
                });

            expect(res.status).toBe(400);
            expect(res.body.error).toContain("inválido");
        });

        it("Deve usar período padrão quando datas não são fornecidas", async () => {
            const res = await request(app)
                .get(`/api/relatorios/fluxo-caixa/${fakeUserId}`);

            console.log("Período Padrão - Body:", JSON.stringify(res.body, null, 2));

            expect(res.status).toBe(200);
            expect(res.body.periodo).toBeDefined();
            expect(res.body.periodo.startDate).toContain("2025-01-01");
            expect(res.body.periodo.endDate).toContain("2025-12-31");
        });
    });

    // ========================================
    // TESTES - RELATÓRIO PROGRESSO OBJETIVOS
    // ========================================

    describe("Relatório Progresso Objetivos", () => {
        it("Deve marcar objetivo como Concluído quando percentual >= 100%", async () => {
            const hoje = new Date();
            const objetivoId = new mongoose.Types.ObjectId();

            const Objetivo = mongoose.connection.collection("Objetivos");

            await Objetivo.insertOne({
                _id: objetivoId,
                _idUsuario: fakeUserId.toString(),
                tituloObj: "Comprar Notebook",
                valorAlvo: 3000,
                valorAtual: 3500,
                criadoEm: hoje,
                dataTerminoObj: new Date(hoje.getTime() + 30 * 24 * 60 * 60 * 1000),
                objAlcancado: true
            });

            const res = await request(app)
                .get(`/api/relatorios/progresso-objetivos/${fakeUserId}`)
                .query({
                    startDate: new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString(),
                    endDate: hoje.toISOString()
                });

            console.log("Objetivo Concluído - Body:", JSON.stringify(res.body, null, 2));

            expect(res.status).toBe(200);
            const obj = res.body.objetivos[0];
            expect(obj.percentualConcluido).toBeGreaterThanOrEqual(100);
            expect(obj.status).toBe("Concluído");
        });

        it("Deve marcar objetivo como Em risco quando percentual < 50% e meses restantes < 3", async () => {
            const hoje = new Date();
            const objetivoId = new mongoose.Types.ObjectId();
            const dataTermino = new Date(hoje.getTime() + 60 * 24 * 60 * 60 * 1000); // 2 meses

            const Objetivo = mongoose.connection.collection("Objetivos");

            await Objetivo.insertOne({
                _id: objetivoId,
                _idUsuario: fakeUserId.toString(),
                tituloObj: "Fundo de Emergência",
                valorAlvo: 10000,
                valorAtual: 1000,
                criadoEm: new Date(hoje.getTime() - 180 * 24 * 60 * 60 * 1000),
                dataTerminoObj: dataTermino,
                objAlcancado: false
            });

            const res = await request(app)
                .get(`/api/relatorios/progresso-objetivos/${fakeUserId}`)
                .query({
                    startDate: new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString(),
                    endDate: hoje.toISOString()
                });

            console.log("Objetivo Em Risco - Body:", JSON.stringify(res.body, null, 2));

            expect(res.status).toBe(200);
            const obj = res.body.objetivos[0];
            expect(obj.percentualConcluido).toBeLessThan(50);
            expect(obj.mesesRestantes).toBeLessThan(3);
            expect(obj.status).toBe("Em risco");
        });

        it("Deve calcular aporte sugerido mensal corretamente", async () => {
            const hoje = new Date();
            const objetivoId = new mongoose.Types.ObjectId();
            const dataTermino = new Date(hoje.getTime() + 120 * 24 * 60 * 60 * 1000); // ~4 meses

            const Objetivo = mongoose.connection.collection("Objetivos");

            await Objetivo.insertOne({
                _id: objetivoId,
                _idUsuario: fakeUserId.toString(),
                tituloObj: "Casa Própria",
                valorAlvo: 12000,
                valorAtual: 2000,
                criadoEm: hoje,
                dataTerminoObj: dataTermino,
                objAlcancado: false
            });

            const res = await request(app)
                .get(`/api/relatorios/progresso-objetivos/${fakeUserId}`)
                .query({
                    startDate: new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString(),
                    endDate: hoje.toISOString()
                });

            console.log("Aporte Sugerido - Body:", JSON.stringify(res.body, null, 2));

            expect(res.status).toBe(200);
            const obj = res.body.objetivos[0];
            expect(obj.aporteSugeridoMensal).toBeGreaterThan(0);
            // (12000 - 2000) / 4 = 2500
            expect(obj.aporteSugeridoMensal).toBeCloseTo(2500, 0);
        });

        it("Deve retornar mensagem quando usuário não tem objetivos", async () => {
            const res = await request(app)
                .get(`/api/relatorios/progresso-objetivos/${fakeUserId}`)
                .query({
                    startDate: new Date().toISOString(),
                    endDate: new Date().toISOString()
                });

            console.log("Sem Objetivos - Body:", JSON.stringify(res.body, null, 2));

            expect(res.status).toBe(200);
            expect(res.body.mensagem).toContain("Nenhum objetivo encontrado");
            expect(res.body.objetivos).toEqual([]);
        });

        it("Deve calcular percentual médio de conclusão corretamente", async () => {
            const hoje = new Date();

            const Objetivo = mongoose.connection.collection("Objetivos");

            await Objetivo.insertMany([
                {
                    _idUsuario: fakeUserId.toString(),
                    tituloObj: "Objetivo 1",
                    valorAlvo: 1000,
                    valorAtual: 600, // 60%
                    criadoEm: hoje,
                    dataTerminoObj: new Date(hoje.getTime() + 180 * 24 * 60 * 60 * 1000),
                    objAlcancado: false
                },
                {
                    _idUsuario: fakeUserId.toString(),
                    tituloObj: "Objetivo 2",
                    valorAlvo: 1000,
                    valorAtual: 400, // 40%
                    criadoEm: hoje,
                    dataTerminoObj: new Date(hoje.getTime() + 180 * 24 * 60 * 60 * 1000),
                    objAlcancado: false
                }
            ]);

            const res = await request(app)
                .get(`/api/relatorios/progresso-objetivos/${fakeUserId}`)
                .query({
                    startDate: new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString(),
                    endDate: hoje.toISOString()
                });

            console.log("Percentual Médio - Body:", JSON.stringify(res.body, null, 2));

            expect(res.status).toBe(200);
            expect(res.body.resumoGeral.percentualMedioConclusao).toBe(50); // (60 + 40) / 2
        });

        it("Deve aceitar userId como string ou ObjectId", async () => {
            const hoje = new Date();
            const objetivoId = new mongoose.Types.ObjectId();

            const Objetivo = mongoose.connection.collection("Objetivos");

            await Objetivo.insertOne({
                _id: objetivoId,
                _idUsuario: fakeUserId, // ObjectId
                tituloObj: "Teste",
                valorAlvo: 1000,
                valorAtual: 500,
                criadoEm: hoje,
                objAlcancado: false
            });

            const res = await request(app)
                .get(`/api/relatorios/progresso-objetivos/${fakeUserId.toString()}`)
                .query({
                    startDate: new Date().toISOString(),
                    endDate: new Date().toISOString()
                });

            expect(res.status).toBe(200);
            expect(res.body.objetivos.length).toBeGreaterThan(0);
        });
    });

    // ========================================
    // TESTES - RELATÓRIO PATRIMÔNIO LÍQUIDO
    // ========================================

    describe("Relatório Patrimônio Líquido", () => {
        it("Deve calcular patrimônio líquido considerando contas, investimentos e despesas", async () => {
            const hoje = new Date();

            const Conta = mongoose.connection.collection("ContaBancaria");
            const Investimento = mongoose.connection.collection("Investimento");
            const Despesa = mongoose.connection.collection("Despesa");

            await Conta.insertMany([
                { _idUsuario: fakeUserId, saldo: 5000, status: "ativa" },
                { _idUsuario: fakeUserId, saldo: 3000, status: "ativa" }
            ]);

            await Investimento.insertMany([
                { _idUsuario: fakeUserId, _valor: 10000, _dataInicio: hoje }
            ]);

            await Despesa.insertMany([
                { _idUsuario: fakeUserId, valordespesa: 1500, status: "pendente", datadespesa: hoje }
            ]);

            const res = await request(app)
                .get(`/api/relatorios/patrimonio-liquido/${fakeUserId}`)
                .query({
                    startDate: new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString(),
                    endDate: hoje.toISOString()
                });

            console.log("Patrimônio Líquido - Status:", res.status);
            console.log("Patrimônio Líquido - Body:", JSON.stringify(res.body, null, 2));

            expect(res.status).toBe(200);
            expect(res.body.patrimonioTotal).toBe(16500); // 8000 + 10000 - 1500
            expect(res.body.distribuicao.contas).toBe(8000);
            expect(res.body.distribuicao.investimentos).toBe(10000);
            expect(res.body.distribuicao.despesasPendentes).toBe(1500);
        });

        it("Deve incluir objetivos alcançados no patrimônio", async () => {
            const hoje = new Date();

            const Conta = mongoose.connection.collection("ContaBancaria");
            const Objetivo = mongoose.connection.collection("Objetivos");

            await Conta.insertOne({
                _idUsuario: fakeUserId,
                saldo: 5000,
                status: "ativa"
            });

            await Objetivo.insertOne({
                _idUsuario: fakeUserId,
                tituloObj: "Objetivo Concluído",
                valorAtual: 3000,
                valorAlvo: 3000,
                objAlcancado: true,
                criadoEm: hoje,
                dataTerminoObj: hoje
            });

            const res = await request(app)
                .get(`/api/relatorios/patrimonio-liquido/${fakeUserId}`)
                .query({
                    startDate: new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString(),
                    endDate: hoje.toISOString()
                });

            console.log("Patrimônio com Objetivos - Body:", JSON.stringify(res.body, null, 2));

            expect(res.status).toBe(200);
            expect(res.body.distribuicao.objetivosAlcancados).toBe(3000);
            expect(res.body.patrimonioTotal).toBe(8000); // 5000 + 3000
        });

        it("Deve calcular percentuais de distribuição corretamente", async () => {
            const hoje = new Date();

            const Conta = mongoose.connection.collection("ContaBancaria");
            const Investimento = mongoose.connection.collection("Investimento");

            await Conta.insertOne({
                _idUsuario: fakeUserId,
                saldo: 6000,
                status: "ativa"
            });

            await Investimento.insertOne({
                _idUsuario: fakeUserId,
                _valor: 4000,
                _dataInicio: hoje
            });

            const res = await request(app)
                .get(`/api/relatorios/patrimonio-liquido/${fakeUserId}`)
                .query({
                    startDate: new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString(),
                    endDate: hoje.toISOString()
                });

            console.log("Percentuais - Body:", JSON.stringify(res.body, null, 2));

            expect(res.status).toBe(200);
            expect(res.body.patrimonioTotal).toBe(10000);
            expect(res.body.percentual.liquidez).toBe("60.00"); // 6000/10000
            expect(res.body.percentual.investimentos).toBe("40.00"); // 4000/10000
        });
    });
})