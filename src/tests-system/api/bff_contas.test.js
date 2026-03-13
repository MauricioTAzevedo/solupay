import request from "supertest";
import express from "express";
import { jest } from "@jest/globals";

let app;
let mockAxiosClient;

describe("Sistema — BFF — Contas", () => {
  beforeAll(async () => {
    console.log("Configurando testes do BFF Contas...");
    
    // Mock do axiosClient
    mockAxiosClient = {
      get: jest.fn(),
      post: jest.fn(),
      patch: jest.fn(),
      delete: jest.fn()
    };

    // Mock do módulo axiosClient
    jest.unstable_mockModule("../../api/config/axiosClient.js", () => ({
      default: mockAxiosClient
    }));

    // Mock do middleware protect
    jest.unstable_mockModule("../../api/middleware/authMiddleware.js", () => ({
      protect: (req, res, next) => {
        req.user = { id: "507f1f77bcf86cd799439011" };
        next();
      }
    }));

    // Importa as rotas DEPOIS dos mocks
    const contaRoutes = (await import("../../api/routes/contaRouter.js")).default;
    
    // Cria app Express para testes
    app = express();
    app.use(express.json());
    app.use("/api/contas", contaRoutes);
    
    console.log("App BFF de teste configurado");
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const fakeUserId = "507f1f77bcf86cd799439011";
  const fakeContaId = "507f1f77bcf86cd799439012";

  // ========================================
  // TESTES - GET CONTAS
  // ========================================

  describe("GET /api/contas", () => {
    it("Deve fazer proxy para backend01 e retornar contas do usuário", async () => {
      const mockData = [
        {
          _id: fakeContaId,
          _idUsuario: fakeUserId,
          nomeConta: "Nubank",
          saldo: 5000,
          status: "ativa"
        },
        {
          _id: "507f1f77bcf86cd799439013",
          _idUsuario: fakeUserId,
          nomeConta: "Inter",
          saldo: 3000,
          status: "ativa"
        }
      ];

      mockAxiosClient.get.mockResolvedValueOnce({
        data: mockData
      });

      const res = await request(app)
        .get("/api/contas");

      console.log("BFF Get Contas - Status:", res.status);
      console.log("BFF Get Contas - Body:", JSON.stringify(res.body, null, 2));

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockData);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(2);
      
      expect(mockAxiosClient.get).toHaveBeenCalledTimes(1);
      expect(mockAxiosClient.get).toHaveBeenCalledWith(
        "/api/contas",
        expect.objectContaining({
          headers: { "x-user-id": fakeUserId }
        })
      );
    });

    it("Deve retornar erro 401 quando usuário não está autenticado", async () => {
      // Mock do protect que rejeita
      jest.unstable_mockModule("../../api/middleware/authMiddleware.js", () => ({
        protect: (req, res, next) => {
          return res.status(401).json({ error: "Usuário não autenticado" });
        }
      }));

      // Reimporta as rotas com o novo mock
      jest.resetModules();
      
      const mockClient = {
        get: jest.fn(),
        post: jest.fn(),
        patch: jest.fn(),
        delete: jest.fn()
      };
      
      jest.unstable_mockModule("../../api/config/axiosClient.js", () => ({
        default: mockClient
      }));
      
      const contaRoutes = (await import("../../api/routes/contaRouter.js?t=" + Date.now())).default;
      
      const appSemAuth = express();
      appSemAuth.use(express.json());
      appSemAuth.use("/api/contas", contaRoutes);

      const res = await request(appSemAuth)
        .get("/api/contas");

      console.log("BFF Sem Auth - Status:", res.status);
      console.log("BFF Sem Auth - Body:", JSON.stringify(res.body, null, 2));

      expect(res.status).toBe(401);
      expect(res.body.error).toContain("Usuário não autenticado");
      
      // Restaura o mock original
      jest.resetModules();
    });

    it("Deve retornar erro quando backend01 falha", async () => {
      mockAxiosClient.get.mockRejectedValueOnce({
        response: {
          status: 500,
          data: { error: "Erro interno do servidor" }
        }
      });

      const res = await request(app)
        .get("/api/contas");

      expect(res.status).toBe(500);
      expect(res.body.message).toContain("Erro ao buscar contas");
    });

    it("Deve enviar x-user-id no header corretamente", async () => {
      mockAxiosClient.get.mockResolvedValueOnce({
        data: []
      });

      await request(app).get("/api/contas");

      expect(mockAxiosClient.get).toHaveBeenCalledWith(
        "/api/contas",
        expect.objectContaining({
          headers: expect.objectContaining({
            "x-user-id": fakeUserId
          })
        })
      );
    });

    it("Deve retornar array vazio quando usuário não tem contas", async () => {
      mockAxiosClient.get.mockResolvedValueOnce({
        data: []
      });

      const res = await request(app)
        .get("/api/contas");

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  // ========================================
  // TESTES - POST CONTA
  // ========================================

  describe("POST /api/contas", () => {
    it("Deve fazer proxy para backend01 e criar nova conta", async () => {
      const novaConta = {
        _idUsuario: fakeUserId,
        nomeConta: "C6 Bank",
        saldo: 1000,
        status: "ativa"
      };

      const mockResponse = {
        _id: fakeContaId,
        ...novaConta
      };

      mockAxiosClient.post.mockResolvedValueOnce({
        data: mockResponse
      });

      const res = await request(app)
        .post("/api/contas")
        .send(novaConta);

      console.log("BFF Post Conta - Status:", res.status);
      console.log("BFF Post Conta - Body:", JSON.stringify(res.body, null, 2));

      expect(res.status).toBe(201);
      expect(res.body).toEqual(mockResponse);
      expect(res.body._id).toBe(fakeContaId);
      
      expect(mockAxiosClient.post).toHaveBeenCalledTimes(1);
      expect(mockAxiosClient.post).toHaveBeenCalledWith(
        "/api/contas",
        novaConta
      );
    });

    it("Deve retornar erro 500 quando backend01 falha ao criar conta", async () => {
      mockAxiosClient.post.mockRejectedValueOnce(new Error("Erro ao criar conta"));

      const res = await request(app)
        .post("/api/contas")
        .send({
          nomeConta: "Teste",
          saldo: 100
        });

      expect(res.status).toBe(500);
      expect(res.body.message).toContain("Erro ao criar conta");
    });

    it("Deve repassar todos os campos do body corretamente", async () => {
      const contaCompleta = {
        _idUsuario: fakeUserId,
        nomeConta: "Banco Original",
        saldo: 2500.50,
        status: "ativa",
        tipoConta: "corrente",
        agencia: "0001",
        numeroConta: "12345-6"
      };

      mockAxiosClient.post.mockResolvedValueOnce({
        data: { _id: fakeContaId, ...contaCompleta }
      });

      const res = await request(app)
        .post("/api/contas")
        .send(contaCompleta);

      expect(res.status).toBe(201);
      expect(mockAxiosClient.post).toHaveBeenCalledWith(
        "/api/contas",
        contaCompleta
      );
    });
  });

  // ========================================
  // TESTES - PATCH SALDO
  // ========================================

  describe("PATCH /api/contas/saldo/:id", () => {
    it("Deve fazer proxy para backend01 e atualizar saldo da conta", async () => {
      const novoSaldo = { saldo: 7500 };
      const mockResponse = {
        _id: fakeContaId,
        nomeConta: "Nubank",
        saldo: 7500,
        status: "ativa"
      };

      mockAxiosClient.patch.mockResolvedValueOnce({
        data: mockResponse
      });

      const res = await request(app)
        .patch(`/api/contas/saldo/${fakeContaId}`)
        .send(novoSaldo);

      console.log("BFF Patch Saldo - Status:", res.status);
      console.log("BFF Patch Saldo - Body:", JSON.stringify(res.body, null, 2));

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockResponse);
      expect(res.body.saldo).toBe(7500);
      
      expect(mockAxiosClient.patch).toHaveBeenCalledTimes(1);
      expect(mockAxiosClient.patch).toHaveBeenCalledWith(
        `/api/contas/saldo/${fakeContaId}`,
        novoSaldo
      );
    });

    it("Deve retornar erro 500 quando backend01 falha ao atualizar saldo", async () => {
      mockAxiosClient.patch.mockRejectedValueOnce(new Error("Conta não encontrada"));

      const res = await request(app)
        .patch(`/api/contas/saldo/${fakeContaId}`)
        .send({ saldo: 5000 });

      expect(res.status).toBe(500);
      expect(res.body.message).toContain("Erro ao atualizar saldo");
    });

    it("Deve funcionar com valores decimais", async () => {
      const saldoDecimal = { saldo: 1234.56 };
      
      mockAxiosClient.patch.mockResolvedValueOnce({
        data: { _id: fakeContaId, saldo: 1234.56 }
      });

      const res = await request(app)
        .patch(`/api/contas/saldo/${fakeContaId}`)
        .send(saldoDecimal);

      expect(res.status).toBe(200);
      expect(mockAxiosClient.patch).toHaveBeenCalledWith(
        `/api/contas/saldo/${fakeContaId}`,
        saldoDecimal
      );
    });
  });

  // ========================================
  // TESTES - PATCH INATIVAR
  // ========================================

  describe("PATCH /api/contas/:id/inativar", () => {
    it("Deve fazer proxy para backend01 e inativar conta", async () => {
      const mockResponse = {
        _id: fakeContaId,
        nomeConta: "Nubank",
        saldo: 5000,
        status: "inativa"
      };

      mockAxiosClient.patch.mockResolvedValueOnce({
        data: mockResponse
      });

      const res = await request(app)
        .patch(`/api/contas/${fakeContaId}/inativar`)
        .send({});

      console.log("BFF Inativar - Status:", res.status);
      console.log("BFF Inativar - Body:", JSON.stringify(res.body, null, 2));

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockResponse);
      expect(res.body.status).toBe("inativa");
      
      expect(mockAxiosClient.patch).toHaveBeenCalledTimes(1);
      expect(mockAxiosClient.patch).toHaveBeenCalledWith(
        `/api/contas/${fakeContaId}/inativar`,
        {}
      );
    });

    it("Deve retornar erro 400 quando conta já está inativa", async () => {
      mockAxiosClient.patch.mockRejectedValueOnce({
        response: {
          status: 400,
          data: { error: "Conta já está inativa" }
        }
      });

      const res = await request(app)
        .patch(`/api/contas/${fakeContaId}/inativar`)
        .send({});

      console.log("BFF Conta Já Inativa - Status:", res.status);
      console.log("BFF Conta Já Inativa - Body:", JSON.stringify(res.body, null, 2));

      expect(res.status).toBe(400);
      expect(res.body.error).toContain("Conta já está inativa");
    });

    it("Deve retornar status correto do backend01", async () => {
      mockAxiosClient.patch.mockRejectedValueOnce({
        response: {
          status: 404,
          data: { error: "Conta não encontrada" }
        }
      });

      const res = await request(app)
        .patch(`/api/contas/${fakeContaId}/inativar`)
        .send({});

      expect(res.status).toBe(404);
      expect(res.body.error).toBe("Conta não encontrada");
    });

    it("Deve retornar erro 500 para erros sem response", async () => {
      mockAxiosClient.patch.mockRejectedValueOnce(new Error("Network error"));

      const res = await request(app)
        .patch(`/api/contas/${fakeContaId}/inativar`)
        .send({});

      expect(res.status).toBe(500);
      expect(res.body.error).toBe("Network error");
    });
  });

  // ========================================
  // TESTES - DELETE CONTA
  // ========================================

  describe("DELETE /api/contas/:id", () => {
    it("Deve fazer proxy para backend01 e excluir conta", async () => {
      const mockResponse = {
        message: "Conta excluída com sucesso",
        _id: fakeContaId
      };

      mockAxiosClient.delete.mockResolvedValueOnce({
        data: mockResponse
      });

      const res = await request(app)
        .delete(`/api/contas/${fakeContaId}`)
        .send({});

      console.log("BFF Delete Conta - Status:", res.status);
      console.log("BFF Delete Conta - Body:", JSON.stringify(res.body, null, 2));

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockResponse);
      expect(res.body.message).toContain("excluída com sucesso");
      
      expect(mockAxiosClient.delete).toHaveBeenCalledTimes(1);
      expect(mockAxiosClient.delete).toHaveBeenCalledWith(
        `/api/contas/${fakeContaId}`,
        { data: {} }
      );
    });

    it("Deve retornar erro 500 quando backend01 falha ao excluir", async () => {
      mockAxiosClient.delete.mockRejectedValueOnce(new Error("Erro ao excluir conta"));

      const res = await request(app)
        .delete(`/api/contas/${fakeContaId}`)
        .send({});

      expect(res.status).toBe(500);
      expect(res.body.message).toContain("Erro ao excluir conta");
    });

    it("Deve enviar body na propriedade data do delete", async () => {
      const bodyData = { motivo: "Conta duplicada" };
      
      mockAxiosClient.delete.mockResolvedValueOnce({
        data: { message: "Excluído" }
      });

      const res = await request(app)
        .delete(`/api/contas/${fakeContaId}`)
        .send(bodyData);

      expect(res.status).toBe(200);
      expect(mockAxiosClient.delete).toHaveBeenCalledWith(
        `/api/contas/${fakeContaId}`,
        { data: bodyData }
      );
    });

    it("Deve funcionar com diferentes IDs", async () => {
      const outroContaId = "507f1f77bcf86cd799439099";
      
      mockAxiosClient.delete.mockResolvedValueOnce({
        data: { message: "Excluído" }
      });

      const res = await request(app)
        .delete(`/api/contas/${outroContaId}`)
        .send({});

      expect(res.status).toBe(200);
      expect(mockAxiosClient.delete).toHaveBeenCalledWith(
        `/api/contas/${outroContaId}`,
        expect.anything()
      );
    });
  });
});