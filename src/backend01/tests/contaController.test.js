import request from "supertest";
import express from "express";
import mongoose from 'mongoose';

jest.mock("../src/models/ContaBancaria.js", () => {
  return {
    __esModule: true,
    default: {
      create: jest.fn(),
      find: jest.fn(() => ({
        populate: jest.fn().mockReturnThis()
      })),
      findById: jest.fn()
    }
  };
});

import { createConta, getContas, updateSaldo, deleteConta } from "../src/controllers/contaController.js";
import ContaBancaria from "../src/models/ContaBancaria.js";

const app = express();
app.use(express.json());
app.post("/contas", createConta);
app.get("/contas", getContas);

// TESTE GETCONTAS
describe("GET /contas - getContas", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("Deve retornar todas as contas com usuários populados", async () => {
    const contasMock = [
      {
        _id: "123",
        _idUsuario: {
          _id: "456",
          nome: "João Silva",
          email: "joao@email.com"
        },
        tipoConta: 1,
        banco: "Banco Teste",
        saldo: 100,
        status: "ativa"
      }
    ];

    const mockPopulate = jest.fn().mockResolvedValue(contasMock);
    ContaBancaria.find.mockReturnValue({
      populate: mockPopulate
    });

    const res = await request(app).get("/contas");

    expect(res.status).toBe(200);
    expect(res.body).toEqual(contasMock);
    expect(ContaBancaria.find).toHaveBeenCalledTimes(1);
    expect(mockPopulate).toHaveBeenCalledWith("_idUsuario", "nome email");
  });

  it("Deve retornar array vazio quando não houver contas", async () => {
    const mockPopulate = jest.fn().mockResolvedValue([]);
    ContaBancaria.find.mockReturnValue({
      populate: mockPopulate
    });

    const res = await request(app).get("/contas");

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
    expect(ContaBancaria.find).toHaveBeenCalledTimes(1);
  });

  it("Deve retornar 400 em caso de erro no banco", async () => {
    const mockPopulate = jest.fn().mockRejectedValue(new Error("Erro de conexão"));
    ContaBancaria.find.mockReturnValue({
      populate: mockPopulate
    });

    const res = await request(app).get("/contas");

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error", "Erro de conexão");
  });
});

// TESTE CREATECONTA
describe("POST /contas - createConta", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("Deve criar uma conta e retornar 201", async () => {
    const contaMock = {
      _id: "123",
      _idUsuario: "456",
      tipoConta: 1,
      banco: "Banco Teste",
      saldo: 100
    };

    ContaBancaria.create.mockResolvedValueOnce(contaMock);

    const res = await request(app)
      .post("/contas")
      .send({
        _idUsuario: "456",
        tipoConta: 1,
        banco: "Banco Teste",
        saldo: 100
      });

    expect(res.status).toBe(201);
    expect(res.body).toEqual(contaMock);
    expect(ContaBancaria.create).toHaveBeenCalledTimes(1);
  });

  it("Deve retornar 400 se faltar campos obrigatórios", async () => {
    const res = await request(app)
      .post("/contas")
      .send({
        tipoConta: 1,
        banco: "Banco Teste"
      });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
    expect(ContaBancaria.create).not.toHaveBeenCalled();
  });

  it("Deve retornar 400 em caso de erro no banco", async () => {
    ContaBancaria.create.mockRejectedValueOnce(new Error("Erro no banco"));

    const res = await request(app)
      .post("/contas")
      .send({
        _idUsuario: "456",
        tipoConta: 1,
        banco: "Banco Teste",
        saldo: 50
      });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error", "Erro no banco");
  });
});

// TESTE UPDATESALDO CORRIGIDO
describe("updateSaldo - Função de Serviço", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // 🎯 CENÁRIO 1: Fluxo principal - operações básicas
  it("Deve realizar operações de adição e subtração corretamente", async () => {
    // Teste adição
    const mockSave1 = jest.fn().mockResolvedValue(true);
    const contaMock1 = {
      _id: "123",
      saldo: 100,
      status: "ativa",
      save: mockSave1
    };

    ContaBancaria.findById.mockResolvedValueOnce(contaMock1);
    const resultado1 = await updateSaldo("123", 50, "adicao");

    expect(contaMock1.saldo).toBe(150);
    expect(mockSave1).toHaveBeenCalledTimes(1);
    expect(resultado1).toBe(contaMock1);

    // Teste subtração  
    const mockSave2 = jest.fn().mockResolvedValue(true);
    const contaMock2 = {
      _id: "123",
      saldo: 100,
      status: "ativa",
      save: mockSave2
    };

    ContaBancaria.findById.mockResolvedValueOnce(contaMock2);
    const resultado2 = await updateSaldo("123", 30, "subtracao");

    expect(contaMock2.saldo).toBe(70);
    expect(mockSave2).toHaveBeenCalledTimes(1);
    expect(resultado2).toBe(contaMock2);
  });

  // 🎯 CENÁRIO 2: Validações de estado da conta
  it("Deve validar estado da conta antes de operações", async () => {
    const testCases = [
      { status: "inativa", erro: "Conta está inativa, não deve haver movimentação!" },
      { status: "bloqueada", erro: "Conta está bloqueada, não deve haver movimentação!" }
    ];

    for (const { status, erro } of testCases) {
      const contaMock = {
        _id: "123",
        saldo: 100,
        status,
        save: jest.fn()
      };

      ContaBancaria.findById.mockResolvedValueOnce(contaMock);
      await expect(updateSaldo("123", 50, "adicao"))
        .rejects.toThrow(erro);
    }
  });

  // 🎯 CENÁRIO 3: Validações de entrada
  it("Deve validar entradas antes de processar", async () => {
    // Conta não encontrada
    ContaBancaria.findById.mockResolvedValueOnce(null);
    await expect(updateSaldo("999", 50, "adicao"))
      .rejects.toThrow("Conta não encontrada");

    // Operação inválida
    const contaMock = {
      _id: "123",
      saldo: 100,
      status: "ativa",
      save: jest.fn()
    };
    ContaBancaria.findById.mockResolvedValueOnce(contaMock);
    await expect(updateSaldo("123", 50, "operacao_invalida"))
      .rejects.toThrow("Operação Inválida");
  });

  // 🎯 CENÁRIO 4: Casos edge importantes
  it("Deve lidar com casos edge específicos", async () => {
    // Valor zero
    const mockSave1 = jest.fn().mockResolvedValue(true);
    const contaMock1 = {
      _id: "123",
      saldo: 100,
      status: "ativa",
      save: mockSave1
    };
    ContaBancaria.findById.mockResolvedValueOnce(contaMock1);
    await updateSaldo("123", 0, "adicao");
    expect(contaMock1.saldo).toBe(100);
    expect(mockSave1).toHaveBeenCalledTimes(1);

    // Saldo negativo
    const mockSave2 = jest.fn().mockResolvedValue(true);
    const contaMock2 = {
      _id: "123",
      saldo: 50,
      status: "ativa",
      save: mockSave2
    };
    ContaBancaria.findById.mockResolvedValueOnce(contaMock2);
    await updateSaldo("123", 100, "subtracao");
    expect(contaMock2.saldo).toBe(-50);
    expect(mockSave2).toHaveBeenCalledTimes(1);

    // Decimais (usando toString para Decimal128)
    const mockSave3 = jest.fn().mockResolvedValue(true);
    const contaMock3 = {
      _id: "123",
      saldo: {
        toString: jest.fn().mockReturnValue("150.75")
      },
      status: "ativa",
      save: mockSave3
    };
    ContaBancaria.findById.mockResolvedValueOnce(contaMock3);
    await updateSaldo("123", 25.25, "subtracao");
    expect(contaMock3.saldo).toBe(125.50);
    expect(mockSave3).toHaveBeenCalledTimes(1);
  });

  // 🎯 CENÁRIO 5: Tratamento de erros
  it("Deve propagar erros do banco de dados", async () => {
    // Erro no findById
    ContaBancaria.findById.mockRejectedValueOnce(new Error("Erro de conexão com o banco"));
    await expect(updateSaldo("123", 50, "adicao"))
      .rejects.toThrow("Erro de conexão com o banco");

    // Erro no save
    const mockSave = jest.fn().mockRejectedValue(new Error("Erro ao salvar"));
    const contaMock = {
      _id: "123",
      saldo: 100,
      status: "ativa",
      save: mockSave
    };
    ContaBancaria.findById.mockResolvedValueOnce(contaMock);
    await expect(updateSaldo("123", 50, "adicao"))
      .rejects.toThrow("Erro ao salvar");
  });
});

// TESTE DELETECONTA 
describe("deleteConta - Função de Serviço", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Fluxo principal - inativação simples
  it("Deve inativar conta com saldo zero sem transferência", async () => {
    const mockSave = jest.fn().mockResolvedValue(true);
    const contaMock = {
      _id: "123",
      saldo: 0,
      status: "ativa",
      save: mockSave
    };

    ContaBancaria.findById.mockResolvedValueOnce(contaMock);
    const resultado = await deleteConta("123");

    expect(contaMock.status).toBe("inativa");
    expect(mockSave).toHaveBeenCalledTimes(1);
    expect(resultado.message).toBe("Conta inativada com sucesso!");
  });

  // Fluxo principal - transferência + inativação
  it("Deve transferir saldo e inativar conta quando há saldo positivo", async () => {
    const mockSaveConta1 = jest.fn().mockResolvedValue(true);
    const mockSaveConta2 = jest.fn().mockResolvedValue(true);

    const contaOrigemMock = {
      _id: "123",
      saldo: { toString: () => "100.50" },
      status: "ativa",
      save: mockSaveConta1
    };

    const contaDestinoMock = {
      _id: "456",
      saldo: { toString: () => "200.25" },
      status: "ativa",
      save: mockSaveConta2
    };

    ContaBancaria.findById
      .mockResolvedValueOnce(contaOrigemMock)
      .mockResolvedValueOnce(contaDestinoMock);

    await deleteConta("123", "456");

    expect(contaDestinoMock.saldo).toEqual(mongoose.Types.Decimal128.fromString("300.75"));
    expect(contaOrigemMock.saldo).toEqual(mongoose.Types.Decimal128.fromString("0"));
    expect(contaOrigemMock.status).toBe("inativa");
  });

  // Validação - conta não existe
  it("Deve lançar erro quando conta não for encontrada", async () => {
    ContaBancaria.findById.mockResolvedValueOnce(null);
    await expect(deleteConta("999")).rejects.toThrow("Conta não encontrada!");
  });

  // Validação - conta já inativa
  it("Deve lançar erro quando conta já está inativa", async () => {
    const contaMock = {
      _id: "123",
      saldo: 0,
      status: "inativa",
      save: jest.fn()
    };
    ContaBancaria.findById.mockResolvedValueOnce(contaMock);
    await expect(deleteConta("123")).rejects.toThrow("Conta já está inativa!");
  });

  // Validação - saldo sem destino
  it("Deve lançar erro quando há saldo positivo sem conta destino", async () => {
    const contaMock = {
      _id: "123",
      saldo: { toString: () => "100.50" },
      status: "ativa",
      save: jest.fn()
    };
    ContaBancaria.findById.mockResolvedValueOnce(contaMock);
    await expect(deleteConta("123")).rejects.toThrow("É necessário informar uma conta para transferência do saldo!");
  });

  // Validação - conta destino inválida
  it("Deve lançar erro quando conta destino está inativa", async () => {
    const contaOrigemMock = {
      _id: "123",
      saldo: { toString: () => "100.50" },
      status: "ativa",
      save: jest.fn()
    };
    const contaDestinoMock = {
      _id: "456",
      saldo: { toString: () => "200.25" },
      status: "inativa",
      save: jest.fn()
    };
    ContaBancaria.findById
      .mockResolvedValueOnce(contaOrigemMock)
      .mockResolvedValueOnce(contaDestinoMock);
    await expect(deleteConta("123", "456")).rejects.toThrow("Conta destino está inativa!");
  });

  // Caso edge - conta bloqueada
  it("Deve funcionar com conta bloqueada (deve permitir inativação)", async () => {
    const mockSave = jest.fn().mockResolvedValue(true);
    const contaMock = {
      _id: "123",
      saldo: 0,
      status: "bloqueada",
      save: mockSave
    };
    ContaBancaria.findById.mockResolvedValueOnce(contaMock);
    await deleteConta("123");
    expect(contaMock.status).toBe("inativa");
  });

  // Tratamento de erro genérico
  it("Deve propagar erros do banco de dados", async () => {
    ContaBancaria.findById.mockRejectedValueOnce(new Error("Erro de conexão com o banco"));
    await expect(deleteConta("123")).rejects.toThrow("Erro de conexão com o banco");
  });
});