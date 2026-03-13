import request from "supertest";
import express from "express";
import { jest } from "@jest/globals";

let app;
let mockAxiosClient;

describe("Sistema — BFF — Indicadores", () => {
  beforeAll(async () => {
    console.log("Configurando testes do BFF Indicadores...");
    
    // Mock do axiosClient02
    mockAxiosClient = {
      get: jest.fn()
    };

    // Mock do módulo axiosClient02
    jest.unstable_mockModule("../../api/config/axiosClient02.js", () => ({
      default: mockAxiosClient
    }));

    // Importa as rotas DEPOIS do mock
    const indicadoresRoutes = (await import("../../api/routes/indicadoresRouter.js")).default;
    
    // Cria app Express para testes
    app = express();
    app.use(express.json());
    app.use("/api/indicadores", indicadoresRoutes);
    
    console.log("App BFF de teste configurado");
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const fakeUserId = "507f1f77bcf86cd799439011";

  // ========================================
  // TESTES - GET INDICADORES
  // ========================================

  describe("GET /api/indicadores/:userId", () => {
    it("Deve fazer proxy para backend02 e retornar indicadores", async () => {
      const mockData = {
        usuario: fakeUserId,
        periodo: {
          ano: 2024,
          mes: 5,
          startDate: "2024-05-01T00:00:00.000Z",
          endDate: "2024-05-31T23:59:59.999Z"
        },
        indicadores: {
          totalReceitas: 5000,
          totalDespesas: 2000,
          objetivosCadastrados: 3,
          totalInvestido: 10000,
          totalGeral: 13000
        }
      };

      mockAxiosClient.get.mockResolvedValueOnce({
        data: mockData
      });

      const res = await request(app)
        .get(`/api/indicadores/${fakeUserId}`)
        .query({
          ano: 2024,
          mes: 5
        });

      console.log("BFF Indicadores - Status:", res.status);
      console.log("BFF Indicadores - Body:", JSON.stringify(res.body, null, 2));

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockData);
      expect(res.body.indicadores).toBeDefined();
      expect(res.body.indicadores.totalReceitas).toBe(5000);
      expect(res.body.indicadores.totalDespesas).toBe(2000);
      expect(res.body.indicadores.totalGeral).toBe(13000);
      
      expect(mockAxiosClient.get).toHaveBeenCalledTimes(1);
      expect(mockAxiosClient.get).toHaveBeenCalledWith(
        expect.stringContaining(`api/indicadores/${fakeUserId}`)
      );
      expect(mockAxiosClient.get).toHaveBeenCalledWith(
        expect.stringContaining("ano=2024")
      );
      expect(mockAxiosClient.get).toHaveBeenCalledWith(
        expect.stringContaining("mes=5")
      );
    });

    it("Deve funcionar sem query params (período atual)", async () => {
      const hoje = new Date();
      const mockData = {
        usuario: fakeUserId,
        periodo: {
          ano: hoje.getFullYear(),
          mes: hoje.getMonth() + 1,
          startDate: new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString(),
          endDate: new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).toISOString()
        },
        indicadores: {
          totalReceitas: 3000,
          totalDespesas: 1500,
          objetivosCadastrados: 2,
          totalInvestido: 5000,
          totalGeral: 6500
        }
      };

      mockAxiosClient.get.mockResolvedValueOnce({
        data: mockData
      });

      const res = await request(app)
        .get(`/api/indicadores/${fakeUserId}`);

      console.log("BFF Indicadores Sem Params - Status:", res.status);
      console.log("BFF Indicadores Sem Params - Body:", JSON.stringify(res.body, null, 2));

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockData);
      expect(mockAxiosClient.get).toHaveBeenCalledWith(
        `api/indicadores/${fakeUserId}`
      );
    });

    it("Deve retornar erro 500 quando backend02 falha", async () => {
      mockAxiosClient.get.mockRejectedValueOnce(new Error("Backend02 indisponível"));

      const res = await request(app)
        .get(`/api/indicadores/${fakeUserId}`)
        .query({
          ano: 2024,
          mes: 5
        });

      console.log("BFF Indicadores Erro - Status:", res.status);
      console.log("BFF Indicadores Erro - Body:", JSON.stringify(res.body, null, 2));

      expect(res.status).toBe(500);
      expect(res.body.message).toContain("Erro ao buscar indicadores");
      expect(res.body.error).toBeDefined();
    });

    it("Deve passar apenas ano sem mês", async () => {
      mockAxiosClient.get.mockResolvedValueOnce({
        data: {
          usuario: fakeUserId,
          periodo: { ano: 2024, mes: 1 },
          indicadores: {}
        }
      });

      const res = await request(app)
        .get(`/api/indicadores/${fakeUserId}`)
        .query({
          ano: 2024
        });

      expect(res.status).toBe(200);
      const callUrl = mockAxiosClient.get.mock.calls[0][0];
      expect(callUrl).toContain("ano=2024");
      expect(callUrl).not.toContain("mes=");
    });

    it("Deve passar apenas mês sem ano", async () => {
      mockAxiosClient.get.mockResolvedValueOnce({
        data: {
          usuario: fakeUserId,
          periodo: { ano: 2024, mes: 5 },
          indicadores: {}
        }
      });

      const res = await request(app)
        .get(`/api/indicadores/${fakeUserId}`)
        .query({
          mes: 5
        });

      expect(res.status).toBe(200);
      const callUrl = mockAxiosClient.get.mock.calls[0][0];
      expect(callUrl).toContain("mes=5");
      expect(callUrl).not.toContain("ano=");
    });

    it("Deve fazer encode correto de query params", async () => {
      mockAxiosClient.get.mockResolvedValueOnce({
        data: {
          usuario: fakeUserId,
          indicadores: {}
        }
      });

      const res = await request(app)
        .get(`/api/indicadores/${fakeUserId}`)
        .query({
          ano: 2024,
          mes: 5,
          filtro: "completo"
        });

      expect(res.status).toBe(200);
      const callUrl = mockAxiosClient.get.mock.calls[0][0];
      expect(callUrl).toContain("ano=2024");
      expect(callUrl).toContain("mes=5");
      expect(callUrl).toContain("filtro=completo");
    });

    it("Deve ignorar query params undefined", async () => {
      mockAxiosClient.get.mockResolvedValueOnce({
        data: {
          usuario: fakeUserId,
          indicadores: {}
        }
      });

      const res = await request(app)
        .get(`/api/indicadores/${fakeUserId}`)
        .query({
          ano: 2024,
          mes: undefined
        });

      expect(res.status).toBe(200);
      const callUrl = mockAxiosClient.get.mock.calls[0][0];
      expect(callUrl).toContain("ano=2024");
      expect(callUrl).not.toContain("mes");
    });

    it("Deve retornar indicadores zerados quando backend retorna zerados", async () => {
      const mockData = {
        usuario: fakeUserId,
        periodo: {
          ano: 2024,
          mes: 5,
          startDate: "2024-05-01T00:00:00.000Z",
          endDate: "2024-05-31T23:59:59.999Z"
        },
        indicadores: {
          totalReceitas: 0,
          totalDespesas: 0,
          objetivosCadastrados: 0,
          totalInvestido: 0,
          totalGeral: 0
        }
      };

      mockAxiosClient.get.mockResolvedValueOnce({
        data: mockData
      });

      const res = await request(app)
        .get(`/api/indicadores/${fakeUserId}`)
        .query({
          ano: 2024,
          mes: 5
        });

      expect(res.status).toBe(200);
      expect(res.body.indicadores.totalReceitas).toBe(0);
      expect(res.body.indicadores.totalDespesas).toBe(0);
      expect(res.body.indicadores.objetivosCadastrados).toBe(0);
      expect(res.body.indicadores.totalInvestido).toBe(0);
      expect(res.body.indicadores.totalGeral).toBe(0);
    });

    it("Deve retornar erro detalhado quando backend retorna erro específico", async () => {
      const errorMessage = "userId é obrigatório";
      mockAxiosClient.get.mockRejectedValueOnce(new Error(errorMessage));

      const res = await request(app)
        .get(`/api/indicadores/${fakeUserId}`);

      expect(res.status).toBe(500);
      expect(res.body.message).toBeDefined();
      expect(res.body.error).toBe(errorMessage);
    });

    it("Deve funcionar com diferentes formatos de userId", async () => {
      const userIdString = "user123abc";
      mockAxiosClient.get.mockResolvedValueOnce({
        data: {
          usuario: userIdString,
          indicadores: {}
        }
      });

      const res = await request(app)
        .get(`/api/indicadores/${userIdString}`)
        .query({
          ano: 2024,
          mes: 5
        });

      expect(res.status).toBe(200);
      expect(mockAxiosClient.get).toHaveBeenCalledWith(
        expect.stringContaining(userIdString)
      );
    });

    it("Deve preservar a estrutura completa da resposta do backend02", async () => {
      const mockData = {
        usuario: fakeUserId,
        periodo: {
          ano: 2024,
          mes: 5,
          startDate: "2024-05-01T00:00:00.000Z",
          endDate: "2024-05-31T23:59:59.999Z"
        },
        indicadores: {
          totalReceitas: 5000,
          totalDespesas: 2000,
          objetivosCadastrados: 3,
          totalInvestido: 10000,
          totalGeral: 13000
        },
        metadados: {
          versao: "1.0",
          timestamp: new Date().toISOString()
        }
      };

      mockAxiosClient.get.mockResolvedValueOnce({
        data: mockData
      });

      const res = await request(app)
        .get(`/api/indicadores/${fakeUserId}`)
        .query({
          ano: 2024,
          mes: 5
        });

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockData);
      expect(res.body.usuario).toBe(fakeUserId);
      expect(res.body.periodo).toBeDefined();
      expect(res.body.indicadores).toBeDefined();
      expect(res.body.metadados).toBeDefined();
    });

    it("Deve validar meses válidos (1-12)", async () => {
      mockAxiosClient.get.mockResolvedValueOnce({
        data: {
          usuario: fakeUserId,
          indicadores: {}
        }
      });

      const res = await request(app)
        .get(`/api/indicadores/${fakeUserId}`)
        .query({
          ano: 2024,
          mes: 12
        });

      expect(res.status).toBe(200);
      const callUrl = mockAxiosClient.get.mock.calls[0][0];
      expect(callUrl).toContain("mes=12");
    });
  });
});