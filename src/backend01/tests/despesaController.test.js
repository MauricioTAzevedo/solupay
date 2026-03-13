// tests/despesaController.test.js
import request from "supertest";
import express from "express";
import mongoose from "mongoose";

// Dar mais tempo ao jest neste arquivo (opcional, evita falsos positivos em máquinas lentas)
jest.setTimeout(20000);

/**
 * MOCKS: sempre declarar os jest.mock ANTES de importar o controller
 * e expor um `default` com as funções usadas no controller.
 */
jest.mock("../src/models/despesa.js", () => {
  return {
    __esModule: true,
    default: {
      find: jest.fn(),
      countDocuments: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      findByIdAndUpdate: jest.fn(),
      findByIdAndDelete: jest.fn(),
      aggregate: jest.fn()
    }
  };
});

jest.mock("../src/models/ContaBancaria.js", () => {
  return {
    __esModule: true,
    default: {
      findById: jest.fn()
    }
  };
});

// agora importe o controller (que usa os models)
import {
  getDespesas,
  getDespesaById,
  createDespesa,
  updateDespesa,
  deleteDespesa,
  getDespesasDoUsuario,
  getResumoMensal
} from "../src/controllers/despesaController.js";

import DespesaModel from "../src/models/despesa.js";
import ContaBancaria from "../src/models/ContaBancaria.js";

const app = express();
app.use(express.json());

// rotas - usamos as funções diretamente para isolar ao invés de importar um `app` externo
app.get("/despesas", getDespesas);
app.post("/despesas", createDespesa);
app.get("/despesas/:id", getDespesaById);
app.patch("/despesas/:id", updateDespesa);
app.delete("/despesas/:id", deleteDespesa);
app.get("/usuarios/:usuarioId/despesas", getDespesasDoUsuario);
app.get("/resumo", getResumoMensal);

// util para chainable mongoose (sort().skip().limit())
function makeChainableResult(value) {
  const chain = {
    sort: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    limit: jest.fn().mockResolvedValue(value),
    then: undefined
  };
  chain.then = (...args) => Promise.resolve(value).then(...args);
  return chain;
}

// evitar poluição do console durante testes
let consoleErrorSpy;
beforeAll(() => {
  consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
});
afterAll(() => {
  consoleErrorSpy.mockRestore();
});

beforeEach(() => {
  jest.clearAllMocks();

  // --- DEFAULTS IMPORTANTES: garantem que NENHUMA chamada fique pendente
  // ContaBancaria padrão (conta ativa com saldo suficiente)
  ContaBancaria.findById.mockResolvedValue({
    _id: new mongoose.Types.ObjectId().toString(),
    _idUsuario: new mongoose.Types.ObjectId().toString(),
    status: "ativa",
    saldo: mongoose.Types.Decimal128.fromString("1000.00"),
    save: jest.fn().mockResolvedValue(true)
  });

  // Despesa defaults
  DespesaModel.find.mockReturnValue(makeChainableResult([])); // GET /despesas
  DespesaModel.countDocuments.mockResolvedValue(0);
  DespesaModel.findById.mockResolvedValue(null);
  DespesaModel.create.mockResolvedValue({ _id: new mongoose.Types.ObjectId().toString() });
  DespesaModel.findByIdAndUpdate.mockResolvedValue(null);
  DespesaModel.findByIdAndDelete.mockResolvedValue(null);
  DespesaModel.aggregate.mockResolvedValue([]); // GET /resumo
});

describe("API Despesas - controllers", () => {

  it("GET /despesas - retorna lista paginada", async () => {
    const fakeItems = [{ _id: "1", valordespesa: 10 }, { _id: "2", valordespesa: 20 }];
    DespesaModel.find.mockReturnValueOnce(makeChainableResult(fakeItems));
    DespesaModel.countDocuments.mockResolvedValueOnce(2);

    const res = await request(app).get("/despesas").query({ page: "1", limit: "20" });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      page: 1,
      limit: 20,
      total: 2,
      items: fakeItems
    });
  });

  it("GET /despesas - com filtros usuario + categoria + from+to", async () => {
    DespesaModel.find.mockReturnValueOnce(makeChainableResult([]));
    DespesaModel.countDocuments.mockResolvedValueOnce(0);

    const res = await request(app).get("/despesas").query({
      usuario: "60f8b2c1a2b3c4d5e6f78901",
      categoria: "60f8b2c1a2b3c4d5e6f78902",
      from: "2025-09-01",
      to: "2025-09-30",
      page: "1",
      limit: "10"
    });

    expect(res.status).toBe(200);
    const filtroUsado = DespesaModel.find.mock.calls[0][0];
    expect(filtroUsado).toBeDefined();
    expect(filtroUsado.datadespesa).toBeDefined();
    expect(filtroUsado.datadespesa.$gte).toBeInstanceOf(Date);
    expect(filtroUsado.datadespesa.$lte).toBeInstanceOf(Date);
  });

  it("GET /despesas - from apenas", async () => {
    DespesaModel.find.mockReturnValueOnce(makeChainableResult([]));
    DespesaModel.countDocuments.mockResolvedValueOnce(0);

    const res = await request(app).get("/despesas").query({ from: "2025-09-01" });
    expect(res.status).toBe(200);
    const filtro = DespesaModel.find.mock.calls[0][0];
    expect(filtro.datadespesa.$gte).toBeInstanceOf(Date);
  });

  it("GET /despesas - to apenas", async () => {
    DespesaModel.find.mockReturnValueOnce(makeChainableResult([]));
    DespesaModel.countDocuments.mockResolvedValueOnce(0);

    const res = await request(app).get("/despesas").query({ to: "2025-09-30" });
    expect(res.status).toBe(200);
    const filtro = DespesaModel.find.mock.calls[0][0];
    expect(filtro.datadespesa.$lte).toBeInstanceOf(Date);
  });

  // === CREATE validations ===
  it("POST /despesas - validação falha quando usuario inválido", async () => {
    const res = await request(app)
      .post("/despesas")
      .send({ _idUsuario: "invalid", _idCategoria: "000000000000000000000000", valordespesa: 10 });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error", "Usuario inválido");
  });

  it("POST /despesas - categoria inválida retorna 400", async () => {
    const res = await request(app)
      .post("/despesas")
      .send({ _idUsuario: "60f8b2c1a2b3c4d5e6f78901", _idCategoria: "invalid", valordespesa: 10 });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error", "Categoria inválida");
  });

  it("POST /despesas - valordespesa não numérico retorna 400", async () => {
    const res = await request(app)
      .post("/despesas")
      .send({ _idUsuario: "60f8b2c1a2b3c4d5e6f78901", _idCategoria: "60f8b2c1a2b3c4d5e6f78902", valordespesa: "abc" });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error", "Valor da despesa inválido");
  });

  it("POST /despesas - cria com sucesso (com datadespesa)", async () => {
    const body = {
      _idUsuario: "60f8b2c1a2b3c4d5e6f78901",
      _idCategoria: "60f8b2c1a2b3c4d5e6f78902",
      valordespesa: 125.5,
      datadespesa: "2025-09-15T00:00:00Z",
      _idContaBancaria: new mongoose.Types.ObjectId().toString()
    };
    const saved = { ...body, _id: "newid" };
    DespesaModel.create.mockResolvedValueOnce(saved);

    const res = await request(app).post("/despesas").send(body);

    expect(res.status).toBe(201);
    expect(res.body).toEqual(saved);
    expect(DespesaModel.create).toHaveBeenCalled();
    // garante que a data virou Date no payload criado
    const payloadSent = DespesaModel.create.mock.calls[0][0];
    expect(payloadSent.datadespesa).toBeInstanceOf(Date);
  });

  it("POST /despesas - create rejeita -> retorna 400", async () => {
    const body = {
      _idUsuario: "60f8b2c1a2b3c4d5e6f78901",
      _idCategoria: "60f8b2c1a2b3c4d5e6f78902",
      valordespesa: 10,
      _idContaBancaria: new mongoose.Types.ObjectId().toString()
    };
    DespesaModel.create.mockRejectedValueOnce(new Error("CREATE_FAIL"));
    const res = await request(app).post("/despesas").send(body);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  // === FIND BY ID (GET) ===
  it("GET /despesas/:id - id inválido retorna 400", async () => {
    const res = await request(app).get("/despesas/abc");
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "ID inválido" });
  });

  it("GET /despesas/:id - não encontrado retorna 404", async () => {
    DespesaModel.findById.mockResolvedValueOnce(null);
    const res = await request(app).get("/despesas/60f8b2c1a2b3c4d5e6f78901");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Despesa não encontrada" });
  });

  // === PATCH ===
  it("PATCH /despesas/:id - atualiza datadespesa e valordespesa com sucesso", async () => {
    const id = "60f8b2c1a2b3c4d5e6f78901";
    const body = { datadespesa: "2025-09-20T00:00:00Z", valordespesa: 200, _idContaBancaria: new mongoose.Types.ObjectId().toString() };
    const updated = { _id: id, ...body };
    DespesaModel.findById.mockResolvedValueOnce({ _idContaBancaria: body._idContaBancaria, valordespesa: 100 });
    DespesaModel.findByIdAndUpdate.mockResolvedValueOnce(updated);
    ContaBancaria.findById.mockResolvedValueOnce({
      _id: body._idContaBancaria,
      status: "ativa",
      saldo: mongoose.Types.Decimal128.fromString("1000.00"),
      save: jest.fn().mockResolvedValue(true)
    });

    const res = await request(app).patch(`/despesas/${id}`).send(body);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(updated);
    const calledUpdates = DespesaModel.findByIdAndUpdate.mock.calls[0][1];
    expect(calledUpdates.datadespesa).toBeInstanceOf(Date);
    expect(calledUpdates.valordespesa).toBe(Number(body.valordespesa));
  });

  it("PATCH /despesas/:id - update rejeita -> retorna 400", async () => {
    const id = "60f8b2c1a2b3c4d5e6f78901";
    DespesaModel.findById.mockResolvedValueOnce({ _idContaBancaria: new mongoose.Types.ObjectId().toString(), valordespesa: 100 });
    DespesaModel.findByIdAndUpdate.mockRejectedValueOnce(new Error("UPDATE_FAIL"));

    const res = await request(app).patch(`/despesas/${id}`).send({ valordespesa: 200 });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  // === DELETE ===
  it("DELETE /despesas/:id - id inválido -> 400", async () => {
    const res = await request(app).delete("/despesas/abc");
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "ID inválido" });
  });

  it("DELETE /despesas/:id - deleta com sucesso", async () => {
    const id = "60f8b2c1a2b3c4d5e6f78901";
    const removed = { _id: id, _idContaBancaria: new mongoose.Types.ObjectId().toString(), valordespesa: 50 };
    DespesaModel.findById.mockResolvedValueOnce(removed);
    DespesaModel.findByIdAndDelete.mockResolvedValueOnce(removed);
    ContaBancaria.findById.mockResolvedValueOnce({
      _id: removed._idContaBancaria,
      status: "ativa",
      saldo: mongoose.Types.Decimal128.fromString("1000.00"),
      save: jest.fn().mockResolvedValue(true)
    });

    const res = await request(app).delete(`/despesas/${id}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: "Despesa deletada e valor estornado à conta bancária" });
    expect(DespesaModel.findByIdAndDelete).toHaveBeenCalledWith(id);
  });

  it("DELETE /despesas/:id - delete rejeita -> retorna 400", async () => {
    const id = "60f8b2c1a2b3c4d5e6f78901";
    DespesaModel.findById.mockResolvedValueOnce({ _idContaBancaria: new mongoose.Types.ObjectId().toString(), valordespesa: 50 });
    DespesaModel.findByIdAndDelete.mockRejectedValueOnce(new Error("DELETE_FAIL"));

    const res = await request(app).delete(`/despesas/${id}`);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  // === GET despesas do usuario ===
  it("GET /usuarios/:usuarioId/despesas - lista despesas do usuário", async () => {
    const usuarioId = "60f8b2c1a2b3c4d5e6f78901";
    const items = [{ _id: "1", _idUsuario: usuarioId }];
    DespesaModel.find.mockReturnValueOnce(makeChainableResult(items));

    const res = await request(app).get(`/usuarios/${usuarioId}/despesas`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(items);
    expect(DespesaModel.find).toHaveBeenCalledWith({ _idUsuario: usuarioId });
  });

  it("GET /usuarios/:usuarioId/despesas - usuarioId inválido -> 400", async () => {
    const res = await request(app).get("/usuarios/abc/despesas");
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "ID de usuário inválido" });
  });

  // === RESUMO ===
  it("GET /resumo - retorna agregação", async () => {
    const agg = [{ _id: { year: 2025, month: 9 }, total: 1000, count: 5 }];
    DespesaModel.aggregate.mockResolvedValueOnce(agg);

    const res = await request(app).get("/resumo").query({
      usuario: "60f8b2c1a2b3c4d5e6f78901",
      ano: "2025",
      mes: "9"
    });

    expect(res.status).toBe(200);
    expect(res.body).toEqual(agg);
    expect(DespesaModel.aggregate).toHaveBeenCalled();
  });

  it("GET /resumo - aggregate rejeita -> retorna 500", async () => {
    DespesaModel.aggregate.mockRejectedValueOnce(new Error("AGG_FAIL"));
    const res = await request(app).get("/resumo").query({
      usuario: "60f8b2c1a2b3c4d5e6f78901",
      ano: "2025",
      mes: "9"
    });
    expect(res.status).toBe(500);
    expect(res.body).toHaveProperty("error");
  });

});
