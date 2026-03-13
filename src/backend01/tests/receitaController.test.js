// tests/receitaController.test.js
import request from "supertest";
import express from "express";
import mongoose from "mongoose";

import {
  createReceita,
  listReceitas,
  getReceitaById,
  getReceitaByUsuario,
  updateReceita,
  deleteReceita,
} from "../src/controllers/receitaController.js";

import Receitas from "../src/models/Receita.js";

// -------- helpers ----------
const oid = () => new mongoose.Types.ObjectId().toString();

// encadeia .sort().skip().limit() e ainda permite await
function makeChainableResult(value) {
  const chain = {
    sort: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    limit: jest.fn().mockResolvedValue(value),
    then: undefined,
  };
  chain.then = (...args) => Promise.resolve(value).then(...args);
  return chain;
}

// monta um app só para os testes, chamando os controllers DIRETO
const app = express();
app.use(express.json());

app.post("/receitas", createReceita);
app.get("/receitas", listReceitas);
app.get("/receitas/:id", getReceitaById);
app.get("/usuarios/:_idUsuario/receitas", getReceitaByUsuario);
app.get("/usuarios/:usuarioId/receitas", getReceitaByUsuario); // cobre variações
app.patch("/receitas/:id", updateReceita);
app.put("/receitas/:id", updateReceita);
app.delete("/receitas/:id", deleteReceita);

// silencia logs de erro para não poluir saída
let spyErr;
beforeAll(() => { spyErr = jest.spyOn(console, "error").mockImplementation(() => {}); });
afterAll(() => { spyErr.mockRestore(); });

beforeEach(() => jest.clearAllMocks());

// ================== CREATE ==================
describe("POST /receitas (createReceita)", () => {
  it("-> 400 se faltar usuário", async () => {
    const res = await request(app).post("/receitas").send({
      _idCategoria: oid(),
      valorReceita: 100,
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/Usuario inválido/i);
  });

  it("-> 400 se faltar categoria", async () => {
    const res = await request(app).post("/receitas").send({
      _idUsuario: oid(),
      valorReceita: 100,
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/categoria/i);
  });

  it("-> 400 se valor inválido", async () => {
    const res = await request(app).post("/receitas").send({
      _idUsuario: oid(),
      _idCategoria: oid(),
      valorReceita: "abc",
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/valor/i);
  });

  it("-> 201 cria com sucesso", async () => {
    const body = {
      _idUsuario: oid(),
      _idCategoria: oid(),
      valorReceita: 125.5,
      dataReceita: "2025-09-15T00:00:00Z",
      descricao: "teste",
    };
    const saved = { ...body, _id: oid() };
    jest.spyOn(Receitas, "create").mockResolvedValue(saved);

    const res = await request(app).post("/receitas").send(body);

    expect(res.status).toBe(201);
    expect(res.body).toEqual(saved);
    expect(Receitas.create).toHaveBeenCalled();
    const arg = Receitas.create.mock.calls[0][0]; // payload enviado ao model
    expect(arg.dataReceita).toBeInstanceOf(Date);
  });

  it("-> 400 ValidationError do schema", async () => {
    const err = new Error("validation fail");
    err.name = "ValidationError";
    err.errors = { valorReceita: { message: "invalid" } };
    jest.spyOn(Receitas, "create").mockRejectedValue(err);

    const res = await request(app).post("/receitas").send({
      _idUsuario: oid(),
      _idCategoria: oid(),
      valorReceita: 10,
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/Validação/i);
    expect(res.body.validation).toBeDefined();
  });

  it("-> 500 erro interno (reject genérico)", async () => {
    jest.spyOn(Receitas, "create").mockRejectedValue(new Error("DB down"));
    const res = await request(app).post("/receitas").send({
      _idUsuario: oid(),
      _idCategoria: oid(),
      valorReceita: 10,
    });
    expect(res.status).toBe(500);
  });
});

// ================== LIST ==================
describe("GET /receitas (listReceitas)", () => {
  it("-> 200 lista paginada", async () => {
    const items = [{ _id: oid(), valorReceita: 10 }, { _id: oid(), valorReceita: 20 }];
    jest.spyOn(Receitas, "find").mockReturnValue(makeChainableResult(items));
    jest.spyOn(Receitas, "countDocuments").mockResolvedValue(2);

    const res = await request(app).get("/receitas").query({ page: "1", limit: "20" });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ page: 1, limit: 20, total: 2, items });
  });

  it("-> 500 erro interno", async () => {
    jest.spyOn(Receitas, "find").mockImplementation(() => { throw new Error("boom"); });
    const res = await request(app).get("/receitas");
    expect(res.status).toBe(500);
  });
});

// ================== GET BY ID ==================
describe("GET /receitas/:id (getReceitaById)", () => {
  it("-> 404 se não encontrada", async () => {
    jest.spyOn(Receitas, "findById").mockResolvedValue(null);
    const res = await request(app).get(`/receitas/${oid()}`);
    expect(res.status).toBe(404);
  });

  it("-> 500 erro interno (ex.: CastError)", async () => {
    jest.spyOn(Receitas, "findById").mockImplementation(() => { throw new Error("CastError"); });
    const res = await request(app).get(`/receitas/abc`);
    expect(res.status).toBe(500);
  });

  it("-> 200 sucesso", async () => {
    const doc = { _id: oid(), valorReceita: 123.45 };
    jest.spyOn(Receitas, "findById").mockResolvedValue(doc);
    const res = await request(app).get(`/receitas/${doc._id}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual(doc);
  });
});

// ================== GET BY USER ==================
describe("GET /usuarios/:id/receitas (getReceitaByUsuario)", () => {
  it("-> 200 lista receitas do usuário", async () => {
    const userId = oid();
    const items = [{ _id: oid(), _idUsuario: userId, valorReceita: 10 }];
    jest.spyOn(Receitas, "find").mockReturnValue(makeChainableResult(items));

    const res = await request(app).get(`/usuarios/${userId}/receitas`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(items);
    expect(Receitas.find).toHaveBeenCalled();
  });

  it("-> 500 erro interno", async () => {
    jest.spyOn(Receitas, "find").mockImplementation(() => { throw new Error("DB err"); });
    const res = await request(app).get(`/usuarios/${oid()}/receitas`);
    expect(res.status).toBe(500);
  });
});

// ================== UPDATE ==================
describe("PATCH /receitas/:id (updateReceita)", () => {
  it("-> 200 atualiza valor e data", async () => {
    const id = oid();
    const updated = { _id: id, valorReceita: 200, dataReceita: new Date().toISOString() };
    jest.spyOn(Receitas, "findByIdAndUpdate").mockResolvedValue(updated);

    const res = await request(app).patch(`/receitas/${id}`).send({
      valorReceita: 200,
      dataReceita: "2025-09-20",
    });

    expect(res.status).toBe(200);
    expect(res.body).toEqual(updated);
    const called = Receitas.findByIdAndUpdate.mock.calls[0][1];
    expect(called.valorReceita).toBe(200);
    expect(called.dataReceita).toBeInstanceOf(Date);
  });

  it("-> 404 se não encontrada", async () => {
    jest.spyOn(Receitas, "findByIdAndUpdate").mockResolvedValue(null);
    const res = await request(app).patch(`/receitas/${oid()}`).send({ valorReceita: 10 });
    expect(res.status).toBe(404);
  });

  it("-> 500 erro interno", async () => {
    jest.spyOn(Receitas, "findByIdAndUpdate").mockRejectedValue(new Error("UPDATE_FAIL"));
    const res = await request(app).patch(`/receitas/${oid()}`).send({ valorReceita: 10 });
    expect(res.status).toBe(500);
  });
});

// ================== DELETE ==================
describe("DELETE /receitas/:id (deleteReceita)", () => {
  it("-> 200 deleta com sucesso", async () => {
    const id = oid();
    jest.spyOn(Receitas, "findByIdAndDelete").mockResolvedValue({ _id: id });

    const res = await request(app).delete(`/receitas/${id}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: "Receita deletada" });
    expect(Receitas.findByIdAndDelete).toHaveBeenCalledWith(id);
  });

  it("-> 404 se não encontrada", async () => {
    jest.spyOn(Receitas, "findByIdAndDelete").mockResolvedValue(null);
    const res = await request(app).delete(`/receitas/${oid()}`);
    expect(res.status).toBe(404);
  });

  it("-> 500 erro interno", async () => {
    jest.spyOn(Receitas, "findByIdAndDelete").mockRejectedValue(new Error("DELETE_FAIL"));
    const res = await request(app).delete(`/receitas/${oid()}`);
    expect(res.status).toBe(500);
  });
});
