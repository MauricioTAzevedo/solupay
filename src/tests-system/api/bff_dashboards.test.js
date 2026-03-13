import request from "supertest";
import express from "express";
import { jest } from "@jest/globals";

let app;
let mockAxiosClient;

describe("Sistema — BFF — Dashboards", () => {
  beforeAll(async () => {
    console.log("Configurando testes do BFF Dashboards...");
    
    // Mock do axiosClient02
    mockAxiosClient = {
      get: jest.fn()
    };

    // Mock do módulo axiosClient02
    jest.unstable_mockModule("../../api/config/axiosClient02.js", () => ({
      default: mockAxiosClient
    }));

    // Importa as rotas DEPOIS do mock
    const dashboardsRoutes = (await import("../../api/routes/dashboardsRouter.js")).default;
    
    // Cria app Express para testes
    app = express();
    app.use(express.json());
    app.use("/api/dashboards", dashboardsRoutes);
    
    console.log("App BFF de teste configurado");
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const fakeUserId = "507f1f77bcf86cd799439011";

  // ========================================
  // TESTES - DESPESAS POR CATEGORIA
  // ========================================

  describe("GET /api/dashboards/despesasCategoria/:userId", () => {
    it("Deve fazer proxy para backend02 e retornar despesas por categoria", async () => {
      const mockData = [
        { categoria: "Alimentação", total: 500 },
        { categoria: "Transporte", total: 200 }
      ];

      mockAxiosClient.get.mockResolvedValueOnce({
        data: mockData
      });

      const res = await request(app)
        .get(`/api/dashboards/despesasCategoria/${fakeUserId}`)
        .query({
          startDate: "2024-01-01",
          endDate: "2024-01-31"
        });

      console.log("BFF Despesas Categoria - Status:", res.status);
      console.log("BFF Despesas Categoria - Body:", JSON.stringify(res.body, null, 2));

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockData);
      expect(mockAxiosClient.get).toHaveBeenCalledTimes(1);
      expect(mockAxiosClient.get).toHaveBeenCalledWith(
        expect.stringContaining(`api/dashboards/despesasCategoria/${fakeUserId}`)
      );
      expect(mockAxiosClient.get).toHaveBeenCalledWith(
        expect.stringContaining("startDate=2024-01-01")
      );
      expect(mockAxiosClient.get).toHaveBeenCalledWith(
        expect.stringContaining("endDate=2024-01-31")
      );
    });

    it("Deve retornar erro 500 quando backend02 falha", async () => {
      mockAxiosClient.get.mockRejectedValueOnce(new Error("Backend02 indisponível"));

      const res = await request(app)
        .get(`/api/dashboards/despesasCategoria/${fakeUserId}`)
        .query({
          startDate: "2024-01-01",
          endDate: "2024-01-31"
        });

      console.log("BFF Erro Backend02 - Status:", res.status);
      console.log("BFF Erro Backend02 - Body:", JSON.stringify(res.body, null, 2));

      expect(res.status).toBe(500);
      expect(res.body.message).toContain("Erro ao buscar dashboard");
    });

    it("Deve construir query string corretamente sem parâmetros", async () => {
      mockAxiosClient.get.mockResolvedValueOnce({
        data: []
      });

      const res = await request(app)
        .get(`/api/dashboards/despesasCategoria/${fakeUserId}`);

      expect(res.status).toBe(200);
      expect(mockAxiosClient.get).toHaveBeenCalledWith(
        `api/dashboards/despesasCategoria/${fakeUserId}`
      );
    });
  });

  // ========================================
  // TESTES - ECONOMIA MENSAL
  // ========================================

  describe("GET /api/dashboards/economiaMensal/:userId", () => {
    it("Deve fazer proxy para backend02 e retornar economia mensal", async () => {
      const mockData = {
        economia: {
          totalReceitas: 5000,
          totalDespesas: 3000,
          economia: 2000
        }
      };

      mockAxiosClient.get.mockResolvedValueOnce({
        data: mockData
      });

      const res = await request(app)
        .get(`/api/dashboards/economiaMensal/${fakeUserId}`)
        .query({
          startDate: "2024-01-01",
          endDate: "2024-01-31"
        });

      console.log("BFF Economia Mensal - Status:", res.status);
      console.log("BFF Economia Mensal - Body:", JSON.stringify(res.body, null, 2));

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockData);
      expect(mockAxiosClient.get).toHaveBeenCalledWith(
        expect.stringContaining(`api/dashboards/economiaMensal/${fakeUserId}`)
      );
    });

    it("Deve passar todos os query params para o backend02", async () => {
      mockAxiosClient.get.mockResolvedValueOnce({
        data: {}
      });

      const res = await request(app)
        .get(`/api/dashboards/economiaMensal/${fakeUserId}`)
        .query({
          startDate: "2024-01-01",
          endDate: "2024-01-31",
          categoria: "Alimentação"
        });

      expect(res.status).toBe(200);
      const callUrl = mockAxiosClient.get.mock.calls[0][0];
      expect(callUrl).toContain("startDate=2024-01-01");
      expect(callUrl).toContain("endDate=2024-01-31");
      expect(callUrl).toContain("categoria=Alimenta%C3%A7%C3%A3o");
    });
  });

  // ========================================
  // TESTES - EVOLUÇÃO DESPESAS
  // ========================================

  describe("GET /api/dashboards/evolucaoDespesas/:userId", () => {
    it("Deve fazer proxy para backend02 e retornar evolução de despesas", async () => {
      const mockData = [
        { mes: "jan", total: 1000, name: "jan", value: 1000 },
        { mes: "fev", total: 1500, name: "fev", value: 1500 },
        { mes: "mar", total: 1200, name: "mar", value: 1200 }
      ];

      mockAxiosClient.get.mockResolvedValueOnce({
        data: mockData
      });

      const res = await request(app)
        .get(`/api/dashboards/evolucaoDespesas/${fakeUserId}`)
        .query({
          startDate: "2024-01-01",
          endDate: "2024-03-31"
        });

      console.log("BFF Evolução Despesas - Status:", res.status);
      console.log("BFF Evolução Despesas - Body:", JSON.stringify(res.body, null, 2));

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockData);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(3);
    });
  });

  // ========================================
  // TESTES - CONTAS POR SALDO
  // ========================================

  describe("GET /api/dashboards/contasSaldo/:userId", () => {
    it("Deve fazer proxy para backend02 e retornar contas por saldo", async () => {
      const mockData = [
        { nomeConta: "Inter", saldo: 5000 },
        { nomeConta: "Nubank", saldo: 3000 }
      ];

      mockAxiosClient.get.mockResolvedValueOnce({
        data: mockData
      });

      const res = await request(app)
        .get(`/api/dashboards/contasSaldo/${fakeUserId}`);

      console.log("BFF Contas Saldo - Status:", res.status);
      console.log("BFF Contas Saldo - Body:", JSON.stringify(res.body, null, 2));

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockData);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(2);
    });

    it("Deve funcionar sem query params", async () => {
      mockAxiosClient.get.mockResolvedValueOnce({
        data: []
      });

      const res = await request(app)
        .get(`/api/dashboards/contasSaldo/${fakeUserId}`);

      expect(res.status).toBe(200);
      expect(mockAxiosClient.get).toHaveBeenCalledWith(
        `api/dashboards/contasSaldo/${fakeUserId}`
      );
    });
  });

  // ========================================
  // TESTES GERAIS
  // ========================================

  describe("Testes Gerais de Proxy", () => {
    it("Deve fazer encode correto de caracteres especiais nos query params", async () => {
      mockAxiosClient.get.mockResolvedValueOnce({
        data: []
      });

      const res = await request(app)
        .get(`/api/dashboards/despesasCategoria/${fakeUserId}`)
        .query({
          categoria: "Alimentação & Bebidas",
          descricao: "Café/Padaria"
        });

      expect(res.status).toBe(200);
      const callUrl = mockAxiosClient.get.mock.calls[0][0];
      expect(callUrl).toContain("categoria=Alimenta%C3%A7%C3%A3o");
      expect(callUrl).toContain("descricao=Caf%C3%A9");
    });

    it("Deve ignorar query params undefined", async () => {
      mockAxiosClient.get.mockResolvedValueOnce({
        data: []
      });

      const res = await request(app)
        .get(`/api/dashboards/despesasCategoria/${fakeUserId}`)
        .query({
          startDate: "2024-01-01",
          endDate: undefined
        });

      expect(res.status).toBe(200);
      const callUrl = mockAxiosClient.get.mock.calls[0][0];
      expect(callUrl).toContain("startDate=2024-01-01");
      expect(callUrl).not.toContain("endDate");
    });

    it("Deve retornar erro com detalhes quando backend02 retorna erro", async () => {
      const errorMessage = "Erro de validação no backend02";
      mockAxiosClient.get.mockRejectedValueOnce(new Error(errorMessage));

      const res = await request(app)
        .get(`/api/dashboards/economiaMensal/${fakeUserId}`);

      expect(res.status).toBe(500);
      expect(res.body.message).toBeDefined();
      expect(res.body.error).toBe(errorMessage);
    });

    it("Deve funcionar com userId em diferentes formatos", async () => {
      mockAxiosClient.get.mockResolvedValueOnce({
        data: []
      });

      const userIdString = "user123";
      const res = await request(app)
        .get(`/api/dashboards/despesasCategoria/${userIdString}`);

      expect(res.status).toBe(200);
      expect(mockAxiosClient.get).toHaveBeenCalledWith(
        expect.stringContaining(userIdString)
      );
    });
  });
});