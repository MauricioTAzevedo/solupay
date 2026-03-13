import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import app from "../../backend01/src/app.js";
import ContaBancaria from "../../backend01/src/models/ContaBancaria.js";

let mongo;

describe("Sistema — Backend01 — Contas Bancárias", () => {

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    const uri = mongo.getUri();

    await mongoose.connect(uri);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
    await mongo.stop();
  });

  beforeEach(async () => {
    await ContaBancaria.deleteMany({});
  });

  const fakeUserId = new mongoose.Types.ObjectId();


  // TESTE 1 — Criar Conta
  it("Deve criar uma conta bancária", async () => {
    const contaData = {
      _idUsuario: fakeUserId,
      tipoConta: 1,
      banco: "Nubank",
      saldo: 100
    };

    const res = await request(app)
      .post("/api/contas")
      .send(contaData)
      .expect(201);

    expect(res.body).toHaveProperty("_id");
    expect(res.body.banco).toBe("Nubank");
    expect(res.body.tipoConta).toBe(1);
  });

 
  // TESTE 2 — Listar contas
  it("Deve listar as contas de um usuário", async () => {
    await ContaBancaria.create({
      _idUsuario: fakeUserId,
      tipoConta: 2,
      banco: "Banco do Brasil",
      saldo: 500
    });

    const res = await request(app)
      .get("/api/contas")
      .set("x-user-id", fakeUserId.toString())
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
    expect(res.body[0].banco).toBe("Banco do Brasil");
  });

  // TESTE 3 — Atualizar Saldo (adição)
  it("Deve adicionar valor ao saldo", async () => {
    const conta = await ContaBancaria.create({
      _idUsuario: fakeUserId,
      tipoConta: 1,
      banco: "Caixa",
      saldo: 100
    });

    const res = await request(app)
      .patch(`/api/contas/saldo/${conta._id}`)
      .send({ valor: 50, operacao: "adicao" })
      .expect(200);

    expect(Number(res.body.saldo.$numberDecimal)).toBe(150);
  });


// TESTE 4 — Atualizar Saldo (subtração)
it("Deve subtrair valor do saldo", async () => {
  const conta = await ContaBancaria.create({
    _idUsuario: fakeUserId,
    tipoConta: 1,
    banco: "Santander",
    saldo: 200
  });

  const res = await request(app)
    .patch(`/api/contas/saldo/${conta._id}`)
    .send({ valor: 80, operacao: "subtracao" })
    .expect(200);

  const saldoAtual = Number(res.body.saldo.$numberDecimal || res.body.saldo);
  expect(saldoAtual).toBe(120); 
});

});
