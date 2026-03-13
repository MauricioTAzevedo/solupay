import request from "supertest";
import express from "express";
import { jest } from "@jest/globals";

let app;
let mockAxiosClient;

describe("Sistema — BFF — Relatórios", () => {
  beforeAll(async () => {
    console.log("Configurando testes do BFF Relatórios...");
    
    // Mock do axiosClient02
    mockAxiosClient = {
      get: jest.fn()
    };

    // Mock do módulo axiosClient02
    jest.unstable_mockModule("../../api/config/axiosClient02.js", () => ({
      default: mockAxiosClient
    }));

    // Importa as rotas DEPOIS do mock
    const relatoriosRoutes = (await import("../../api/routes/relatoriosRouter.js")).default;
    
    // Cria app Express para testes
    app = express();
    app.use(express.json());
    app.use("/api/relatorios", relatoriosRoutes);
    
    console.log("App BFF de teste configurado");
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const fakeUserId = "507f1f77bcf86cd799439011";

  // ========================================
  // TESTES - RELATÓRIO FLUXO DE CAIXA
  // ========================================

  describe("GET /api/relatorios/fluxo-caixa/:userId", () => {
    it("Deve fazer proxy para backend02 e retornar fluxo de caixa", async () => {
      const mockData = {
        usuario: fakeUserId,
        periodo: {
          startDate: "2024-01-01T00:00:00.000Z",
          endDate: "2024-01-31T23:59:59.999Z"
        },
        totais: {
          entradas: 6500,
          saidas: 3000,
          movimentado: 9500,
          saldoLiquido: 3500
        },
        componentes: {
          receitas: 5000,
          despesas: 2000,
          transacoes: {
            entradas: 1500,
            saidas: 1000
          },
          investimentos: 0
        },
        porContaBancaria: {},
        status: "Positivo"
      };

      mockAxiosClient.get.mockResolvedValueOnce({
        data: mockData
      });

      const res = await request(app)
        .get(`/api/relatorios/fluxo-caixa/${fakeUserId}`)
        .query({
          startDate: "2024-01-01",
          endDate: "2024-01-31"
        });

      console.log("BFF Fluxo Caixa - Status:", res.status);
      console.log("BFF Fluxo Caixa - Body:", JSON.stringify(res.body, null, 2));

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockData);
      expect(res.body.totais.saldoLiquido).toBe(3500);
      expect(res.body.status).toBe("Positivo");
      
      expect(mockAxiosClient.get).toHaveBeenCalledTimes(1);
      expect(mockAxiosClient.get).toHaveBeenCalledWith(
        expect.stringContaining(`api/relatorios/fluxo-caixa/${fakeUserId}`)
      );
      expect(mockAxiosClient.get).toHaveBeenCalledWith(
        expect.stringContaining("startDate=2024-01-01")
      );
      expect(mockAxiosClient.get).toHaveBeenCalledWith(
        expect.stringContaining("endDate=2024-01-31")
      );
    });

    it("Deve funcionar sem query params (período padrão)", async () => {
      const mockData = {
        usuario: fakeUserId,
        periodo: {
          startDate: "2025-01-01T00:00:00.000Z",
          endDate: "2025-12-31T23:59:59.999Z"
        },
        totais: {
          entradas: 0,
          saidas: 0,
          movimentado: 0,
          saldoLiquido: 0
        },
        componentes: {},
        porContaBancaria: {},
        status: "Neutro"
      };

      mockAxiosClient.get.mockResolvedValueOnce({
        data: mockData
      });

      const res = await request(app)
        .get(`/api/relatorios/fluxo-caixa/${fakeUserId}`);

      console.log("BFF Fluxo Caixa Sem Params - Status:", res.status);

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockData);
      expect(mockAxiosClient.get).toHaveBeenCalledWith(
        `api/relatorios/fluxo-caixa/${fakeUserId}`
      );
    });

    it("Deve retornar erro 500 quando backend02 falha", async () => {
      mockAxiosClient.get.mockRejectedValueOnce(new Error("Backend02 indisponível"));

      const res = await request(app)
        .get(`/api/relatorios/fluxo-caixa/${fakeUserId}`)
        .query({
          startDate: "2024-01-01",
          endDate: "2024-01-31"
        });

      expect(res.status).toBe(500);
      expect(res.body.message).toContain("Erro ao buscar relatório");
    });
  });

  // ========================================
  // TESTES - RELATÓRIO PROGRESSO OBJETIVOS
  // ========================================

  describe("GET /api/relatorios/progresso-objetivos/:userId", () => {
    it("Deve fazer proxy para backend02 e retornar progresso de objetivos", async () => {
      const mockData = {
        usuario: fakeUserId,
        periodo: {
          startDate: "2024-01-01T00:00:00.000Z",
          endDate: "2024-12-31T23:59:59.999Z"
        },
        resumoGeral: {
          quantidadeObjetivos: 3,
          totalMetas: 50000,
          totalAcumulado: 25000,
          percentualMedioConclusao: 50
        },
        objetivos: [
          {
            idObjetivo: "obj1",
            titulo: "Viagem",
            meta: 10000,
            acumulado: 5000,
            percentualConcluido: 50,
            status: "Em andamento"
          },
          {
            idObjetivo: "obj2",
            titulo: "Carro",
            meta: 30000,
            acumulado: 15000,
            percentualConcluido: 50,
            status: "Em andamento"
          },
          {
            idObjetivo: "obj3",
            titulo: "Casa",
            meta: 10000,
            acumulado: 5000,
            percentualConcluido: 50,
            status: "Em andamento"
          }
        ],
        status: "Saudável"
      };

      mockAxiosClient.get.mockResolvedValueOnce({
        data: mockData
      });

      const res = await request(app)
        .get(`/api/relatorios/progresso-objetivos/${fakeUserId}`)
        .query({
          startDate: "2024-01-01",
          endDate: "2024-12-31"
        });

      console.log("BFF Progresso Objetivos - Status:", res.status);
      console.log("BFF Progresso Objetivos - Body:", JSON.stringify(res.body, null, 2));

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockData);
      expect(res.body.objetivos.length).toBe(3);
      expect(res.body.resumoGeral.quantidadeObjetivos).toBe(3);
      expect(res.body.status).toBe("Saudável");
      
      expect(mockAxiosClient.get).toHaveBeenCalledWith(
        expect.stringContaining(`api/relatorios/progresso-objetivos/${fakeUserId}`)
      );
    });

    it("Deve retornar mensagem quando não há objetivos", async () => {
      const mockData = {
        usuario: fakeUserId,
        mensagem: "Nenhum objetivo encontrado para este usuário.",
        objetivos: []
      };

      mockAxiosClient.get.mockResolvedValueOnce({
        data: mockData
      });

      const res = await request(app)
        .get(`/api/relatorios/progresso-objetivos/${fakeUserId}`)
        .query({
          startDate: "2024-01-01",
          endDate: "2024-12-31"
        });

      console.log("BFF Sem Objetivos - Body:", JSON.stringify(res.body, null, 2));

      expect(res.status).toBe(200);
      expect(res.body.mensagem).toContain("Nenhum objetivo encontrado");
      expect(res.body.objetivos).toEqual([]);
    });
  });

  // ========================================
  // TESTES - RELATÓRIO PATRIMÔNIO LÍQUIDO
  // ========================================

  describe("GET /api/relatorios/patrimonio-liquido/:userId", () => {
    it("Deve fazer proxy para backend02 e retornar patrimônio líquido", async () => {
      const mockData = {
        usuario: fakeUserId,
        periodo: {
          startDate: "2024-01-01T00:00:00.000Z",
          endDate: "2024-12-31T23:59:59.999Z"
        },
        patrimonioTotal: 50000,
        distribuicao: {
          contas: 20000,
          investimentos: 25000,
          objetivosAlcancados: 10000,
          despesasPendentes: 5000
        },
        percentual: {
          liquidez: "40.00",
          investimentos: "50.00",
          objetivos: "20.00",
          despesas: "-10.00"
        },
        evolucaoMeses: [
          {
            mes: "2024-01",
            contas: 15000,
            investimentos: 20000,
            objetivos: 5000,
            despesas: 3000,
            patrimonio: 37000
          },
          {
            mes: "2024-02",
            contas: 18000,
            investimentos: 22000,
            objetivos: 7000,
            despesas: 4000,
            patrimonio: 43000
          }
        ]
      };

      mockAxiosClient.get.mockResolvedValueOnce({
        data: mockData
      });

      const res = await request(app)
        .get(`/api/relatorios/patrimonio-liquido/${fakeUserId}`)
        .query({
          startDate: "2024-01-01",
          endDate: "2024-12-31"
        });

      console.log("BFF Patrimônio Líquido - Status:", res.status);
      console.log("BFF Patrimônio Líquido - Body:", JSON.stringify(res.body, null, 2));

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockData);
      expect(res.body.patrimonioTotal).toBe(50000);
      expect(res.body.distribuicao).toBeDefined();
      expect(res.body.percentual).toBeDefined();
      expect(res.body.evolucaoMeses.length).toBe(2);
      
      expect(mockAxiosClient.get).toHaveBeenCalledWith(
        expect.stringContaining(`api/relatorios/patrimonio-liquido/${fakeUserId}`)
      );
    });

    it("Deve retornar patrimônio zerado quando não há dados", async () => {
      const mockData = {
        usuario: fakeUserId,
        periodo: {
          startDate: "2024-01-01T00:00:00.000Z",
          endDate: "2024-12-31T23:59:59.999Z"
        },
        patrimonioTotal: 0,
        distribuicao: {
          contas: 0,
          investimentos: 0,
          objetivosAlcancados: 0,
          despesasPendentes: 0
        },
        percentual: {
          liquidez: "0.00",
          investimentos: "0.00",
          objetivos: "0.00",
          despesas: "0.00"
        },
        evolucaoMeses: []
      };

      mockAxiosClient.get.mockResolvedValueOnce({
        data: mockData
      });

      const res = await request(app)
        .get(`/api/relatorios/patrimonio-liquido/${fakeUserId}`)
        .query({
          startDate: "2024-01-01",
          endDate: "2024-12-31"
        });

      expect(res.status).toBe(200);
      expect(res.body.patrimonioTotal).toBe(0);
      expect(res.body.evolucaoMeses).toEqual([]);
    });
  });
})