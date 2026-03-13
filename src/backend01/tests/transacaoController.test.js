// tests/transacaoController.test.js
import request from "supertest";
import express from "express";
import mongoose from "mongoose";

import transacaoRoutes from "../src/routes/transacaoRoutes.js";
import Transacao from "../src/models/Transacao.js";

// ===== Helpers =====
const oid = () => new mongoose.Types.ObjectId().toString();

// “Banco” fake para findOne/updateOne usados no controller (requireConta/findContaByIdAny)
const contas = {
  A: { _id: oid(), saldo: 500 },
  B: { _id: oid(), saldo: 50 },
  C: { _id: oid(), saldo: 200 },
};

// Mock da collection do mongoose (para as contas)
const collectionMock = {
  findOne: jest.fn(async (q) => {
    // o controller consulta com { $or: [ {_id: ObjectId(...)}, {_id: "..." } ] }
    const ids = (q?.$or || []).map((e) => String(e._id));
    const found = Object.values(contas).find((c) => ids.includes(String(c._id))) || null;
    return found ? { ...found } : null;
  }),
  updateOne: jest.fn(async ({ _id }, update) => {
    const c = Object.values(contas).find((x) => x._id === String(_id));
    if (!c) return { acknowledged: false, modifiedCount: 0 };
    let inc = update?.$inc?.saldo ?? 0;
    // pode vir Decimal128
    if (inc && typeof inc === "object" && inc.toString) inc = Number(inc.toString());
    c.saldo += Number(inc);
    return { acknowledged: true, modifiedCount: 1 };
  }),
};

// Mock da sessão do mongoose (sem DB real)
jest.spyOn(mongoose, "startSession").mockResolvedValue({
  withTransaction: async (fn) => await fn(),
  endSession: jest.fn(),
});

// Direciona mongoose.connection.collection(...) para a nossa fake collection
if (!mongoose.connection?.collection) {
  Object.defineProperty(mongoose, "connection", {
    value: { collection: jest.fn(() => collectionMock) }
  });
} else {
  jest.spyOn(mongoose.connection, "collection").mockImplementation(() => collectionMock);
}

// App real montando as rotas
const app = express();
app.use(express.json());
app.use("/transacoes", transacaoRoutes);

// Silencia console.error nos testes (para não poluir output quando simulamos 500)
let spyErr;
beforeAll(() => { spyErr = jest.spyOn(console, "error").mockImplementation(() => {}); });
afterAll(() => { spyErr.mockRestore(); });

beforeEach(() => {
  jest.clearAllMocks();
  // reseta saldos entre os testes
  Object.assign(contas, {
    A: { ...contas.A, saldo: 500 },
    B: { ...contas.B, saldo: 50 },
    C: { ...contas.C, saldo: 200 },
  });
});

// ================= TESTES =================
describe("Transacao Controller - create", () => {
  it("RECEITA -> cria e credita (201)", async () => {
    jest.spyOn(Transacao, "create").mockResolvedValue([{ _id: oid(), _tipo: "RECEITA" }]);
    const res = await request(app).post("/transacoes").send({
      _idUsuario: oid(),
      _idContaBancaria: contas.A._id,
      _valorTransacao: 100,
      _tipo: "RECEITA",
    });
    expect(res.status).toBe(201);
    expect(contas.A.saldo).toBe(600); // 500 + 100
  });

  it("DESPESA -> saldo insuficiente (400)", async () => {
    const res = await request(app).post("/transacoes").send({
      _idUsuario: oid(),
      _idContaBancaria: contas.B._id,
      _valorTransacao: 999,
      _tipo: "DESPESA",
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/saldo insuficiente/i);
  });

  it("TRANSFERENCIA -> origem e destino válidos (201)", async () => {
    jest.spyOn(Transacao, "create").mockResolvedValue([{ _id: oid(), _tipo: "TRANSFERENCIA" }]);
    const res = await request(app).post("/transacoes").send({
      _idUsuario: oid(),
      _bancoOrigem: contas.A._id,
      _bancoDestino: contas.C._id,
      _valorTransacao: 200,
      _tipo: "TRANSFERENCIA",
    });
    expect(res.status).toBe(201);
    expect(contas.A.saldo).toBe(300); // 500 - 200
    expect(contas.C.saldo).toBe(400); // 200 + 200
  });

  it("TRANSFERENCIA -> mesma conta (400)", async () => {
    const same = contas.A._id;
    const res = await request(app).post("/transacoes").send({
      _idUsuario: oid(),
      _bancoOrigem: same,
      _bancoDestino: same,
      _valorTransacao: 200,
      _tipo: "TRANSFERENCIA",
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/mesma conta/i);
  });

  it("TRANSFERENCIA -> faltam contas (400)", async () => {
    const res = await request(app).post("/transacoes").send({
      _idUsuario: oid(),
      _valorTransacao: 100,
      _tipo: "TRANSFERENCIA",
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/conta/i);
  });

  it("RECEITA -> conta inexistente (400)", async () => {
    // força erro de conta, sem mudar controller
    jest.spyOn(Transacao, "create").mockImplementation(() => { throw new Error("ACCOUNT_NOT_FOUND"); });
    const res = await request(app).post("/transacoes").send({
      _idUsuario: oid(),
      _idContaBancaria: oid(), // não está em 'contas'
      _valorTransacao: 50,
      _tipo: "RECEITA",
    });
    expect(res.status).toBe(400);
  });

  it("tipo inválido (400)", async () => {
    const res = await request(app).post("/transacoes").send({
      _idUsuario: oid(),
      _valorTransacao: 50,
      _tipo: "TESTE",
    });
    expect(res.status).toBe(400);
  });

  it("payload inválido (400)", async () => {
    const res = await request(app).post("/transacoes").send({
      _tipo: "RECEITA",
      _valorTransacao: 100,
    });
    expect(res.status).toBe(400);
  });

  it("create -> erro interno (500)", async () => {
    jest.spyOn(Transacao, "create").mockRejectedValue(new Error("DB down"));
    const res = await request(app).post("/transacoes").send({
      _idUsuario: oid(),
      _idContaBancaria: contas.A._id,
      _valorTransacao: 10,
      _tipo: "RECEITA",
    });
    expect(res.status).toBe(500);
  });
});

describe("Transacao Controller - list/get", () => {
  it("listTransacoes -> sem filtro (200)", async () => {
    jest.spyOn(Transacao, "find").mockReturnValue({
      sort: () => ({ limit: () => [{ _id: oid(), _tipo: "RECEITA" }] }),
    });
    const res = await request(app).get("/transacoes");
    expect(res.status).toBe(200);
  });

  it("listTransacoes -> com userId válido (200)", async () => {
    jest.spyOn(Transacao, "find").mockReturnValue({
      sort: () => ({ limit: () => [{ _id: oid(), _tipo: "DESPESA" }] }),
    });
    const res = await request(app).get(`/transacoes?userId=${oid()}`);
    expect(res.status).toBe(200);
  });

  it("listTransacoes -> erro interno (500)", async () => {
    jest.spyOn(Transacao, "find").mockImplementation(() => { throw new Error("Falha DB"); });
    const res = await request(app).get("/transacoes");
    expect(res.status).toBe(500);
  });

  it("getTransacaoById -> inválido (400)", async () => {
    const res = await request(app).get("/transacoes/123");
    expect(res.status).toBe(400);
  });

  it("getTransacaoById -> não encontrada (404)", async () => {
    jest.spyOn(Transacao, "findById").mockResolvedValue(null);
    const res = await request(app).get(`/transacoes/${oid()}`);
    expect(res.status).toBe(404);
  });

  it("getTransacaoById -> sucesso (200)", async () => {
    jest.spyOn(Transacao, "findById").mockResolvedValue({ _id: oid(), _tipo: "RECEITA" });
    const res = await request(app).get(`/transacoes/${oid()}`);
    expect(res.status).toBe(200);
  });

  it("getTransacaoById -> erro interno (500)", async () => {
    jest.spyOn(Transacao, "findById").mockImplementation(() => { throw new Error("boom"); });
    const res = await request(app).get(`/transacoes/${oid()}`);
    expect(res.status).toBe(500);
  });
});

describe("Transacao Controller - update", () => {
  it("altera valor e tipo válidos (200)", async () => {
    jest.spyOn(Transacao, "findById").mockReturnValue({
      session: () => Promise.resolve({
        _id: oid(), _tipo: "RECEITA", _valorTransacao: 100, _idContaBancaria: contas.A._id,
        toObject() { return { ...this }; },
      })
    });
    jest.spyOn(Transacao, "findByIdAndUpdate").mockResolvedValue({
      _id: oid(), _tipo: "RECEITA", _valorTransacao: 150, _idContaBancaria: contas.A._id,
    });

    const res = await request(app)
      .patch(`/transacoes/${oid()}`)
      .send({ tipo: "RECEITA", valorTransacao: 150 });

    expect(res.status).toBe(200);
  });

  it("update -> id inválido (400)", async () => {
    const res = await request(app).patch("/transacoes/123").send({ _valorTransacao: 10 });
    expect(res.status).toBe(400);
  });

  it("update -> tipo inválido (400)", async () => {
    jest.spyOn(Transacao, "findById").mockReturnValue({
      session: () => Promise.resolve({ _id: oid(), _tipo: "RECEITA", toObject(){return this;} })
    });
    const res = await request(app).patch(`/transacoes/${oid()}`).send({ tipo: "ABC" });
    expect(res.status).toBe(400);
  });

  it("update -> RECEITA sem conta (400)", async () => {
    jest.spyOn(Transacao, "findById").mockReturnValue({
      session: () => Promise.resolve({
        _id: oid(), _tipo: "DESPESA", _valorTransacao: 20, toObject(){return {...this};}
      })
    });
    const res = await request(app).patch(`/transacoes/${oid()}`).send({ tipo: "RECEITA", valorTransacao: 30 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/conta/i);
  });

  it("update -> TRANSFERENCIA sem contas (400)", async () => {
    const atual = { _id: oid(), _tipo: "TRANSFERENCIA", _valorTransacao: 20, toObject(){return {...this};} };
    jest.spyOn(Transacao, "findById").mockReturnValue({ session: () => Promise.resolve(atual) });
    const res = await request(app).patch(`/transacoes/${atual._id}`).send({ tipo: "TRANSFERENCIA", valorTransacao: 10 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/_bancoOrigem|_bancoDestino|informe/i);
  });

  it("update -> TRANSFERENCIA mesma conta (400)", async () => {
    jest.spyOn(Transacao, "findById").mockReturnValue({
      session: () => Promise.resolve({
        _id: oid(), _tipo: "TRANSFERENCIA", _valorTransacao: 10,
        _bancoOrigem: contas.A._id, _bancoDestino: contas.C._id, toObject(){return {...this};}
      })
    });
    const res = await request(app).patch(`/transacoes/${oid()}`).send({
      tipo: "TRANSFERENCIA", valorTransacao: 10, _bancoOrigem: contas.A._id, _bancoDestino: contas.A._id
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/mesma conta/i);
  });

  it("update -> DESPESA com fundos insuficientes (400)", async () => {
    jest.spyOn(Transacao, "findById").mockReturnValue({
      session: () => Promise.resolve({
        _id: oid(), _tipo: "DESPESA", _valorTransacao: 10, _idContaBancaria: contas.B._id,
        toObject(){return {...this};}
      })
    });
    const res = await request(app).patch(`/transacoes/${oid()}`).send({
      tipo: "DESPESA", valorTransacao: 10000, _idContaBancaria: contas.B._id
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/saldo insuficiente/i);
  });

  it("update -> conta não encontrada (400)", async () => {
    jest.spyOn(Transacao, "findById").mockReturnValue({
      session: () => Promise.resolve({
        _id: oid(), _tipo: "RECEITA", _valorTransacao: 10, _idContaBancaria: contas.A._id,
        toObject(){return {...this};}
      })
    });
    const res = await request(app).patch(`/transacoes/${oid()}`).send({
      tipo: "RECEITA", valorTransacao: 10, _idContaBancaria: oid() // inexistente
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/conta/i);
  });

  it("update -> NOT_FOUND (404)", async () => {
    jest.spyOn(Transacao, "findById").mockReturnValue({ session: () => Promise.resolve(null) });
    const res = await request(app).patch(`/transacoes/${oid()}`).send({ valorTransacao: 10 });
    expect(res.status).toBe(404);
  });

  it("update -> erro interno (500)", async () => {
    jest.spyOn(Transacao, "findById").mockImplementation(() => { throw new Error("X"); });
    const res = await request(app).patch(`/transacoes/${oid()}`).send({ valorTransacao: 10 });
    expect(res.status).toBe(500);
  });
});

describe("Transacao Controller - delete", () => {
  it("deleta existente (200)", async () => {
    jest.spyOn(Transacao, "findById").mockReturnValue({
      session: () => Promise.resolve({
        _id: oid(), _tipo: "RECEITA", _valorTransacao: 80, _idContaBancaria: contas.C._id
      })
    });
    jest.spyOn(Transacao, "findByIdAndDelete").mockReturnValue({
      session: () => Promise.resolve({ _id: oid() })
    });

    const res = await request(app).delete(`/transacoes/${oid()}`);
    expect(res.status).toBe(200);
    expect(contas.C.saldo).toBe(120); // 200 - 80 revertido
  });

  it("delete -> id inválido (400)", async () => {
    const res = await request(app).delete("/transacoes/123");
    expect(res.status).toBe(400);
  });

  it("delete -> NOT_FOUND (404)", async () => {
    jest.spyOn(Transacao, "findById").mockReturnValue({ session: () => Promise.resolve(null) });
    const res = await request(app).delete(`/transacoes/${oid()}`);
    expect(res.status).toBe(404);
  });

  it("delete -> erro interno (500)", async () => {
    jest.spyOn(Transacao, "findById").mockImplementation(() => { throw new Error("boom"); });
    const res = await request(app).delete(`/transacoes/${oid()}`);
    expect(res.status).toBe(500);
  });
});
