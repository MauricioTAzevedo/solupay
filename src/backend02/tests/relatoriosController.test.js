// tests/relatoriosController.test.js
import mongoose from "mongoose";
import { relatorioFluxoCaixa, relatorioProgressoObjetivos, relatorioPatrimonioLiquido } from "../src/controllers/relatoriosController.js";
import { ModelService } from "../src/services/ModelService.js";
import { parseDateStart, parseDateEnd } from "../src/utils/dateUtils.js";

jest.mock("../src/services/ModelService.js");
jest.mock("../src/utils/dateUtils.js");

describe("Relatórios Controller - testes unitários simples", () => {
  const userId = "64a1f0b2c3d4e5f678901234";

  beforeEach(() => {
    jest.clearAllMocks();
    parseDateStart.mockImplementation(d => d ? new Date(d) : new Date("2025-01-01T00:00:00.000Z"));
    parseDateEnd.mockImplementation(d => d ? new Date(d) : new Date("2025-12-31T23:59:59.999Z"));
  });

  const mockReceita = { find: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue([{ valorReceita: 500, dataReceita: new Date() }]) }) };
  const mockDespesa = { find: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue([{ valordespesa: 200, datadespesa: new Date() }]) }) };
  const mockTransacao = { find: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue([{ _tipo: "RECEITA", _valorTransacao: 100, _idContaBancaria: "conta1", _dataTransacao: new Date() }]) }) };
  const mockInvestimento = { find: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue([{ _valor: 50, _dataInicio: new Date() }]) }) };
  const mockObjetivo = { find: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue([{ _id: "obj1", tituloObj: "Meta 1", valorAtual: 50, valorAlvo: 100, criadoEm: new Date(), dataTerminoObj: new Date() }]) }) };
  const mockConta = { find: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue([{ nomeConta: "Conta 1", saldo: 300, updatedAt: new Date() }]) }) };

  ModelService.getModel.mockImplementation(name => {
    if (name === "Receita") return mockReceita;
    if (name === "Despesa") return mockDespesa;
    if (name === "Transacao") return mockTransacao;
    if (name === "Investimento") return mockInvestimento;
    if (name === "Objetivos") return mockObjetivo;
    if (name === "ContaBancaria") return mockConta;
  });

  const createReqRes = () => {
    const req = { params: { userId }, query: {} };
    const res = { 
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    return { req, res };
  };

  it("relatorioFluxoCaixa deve retornar JSON com totais e status", async () => {
    const { req, res } = createReqRes();
    await relatorioFluxoCaixa(req, res);

    expect(res.json).toHaveBeenCalled();
    const result = res.json.mock.calls[0][0];

    expect(result).toHaveProperty("totais");
    expect(result.totais).toHaveProperty("saldoLiquido");
    expect(result).toHaveProperty("status");
    expect(result.totais.entradas).toBe(600); 
    expect(result.totais.saidas).toBe(250);   
    expect(result.totais.saldoLiquido).toBe(350); 
  });

  it("relatorioProgressoObjetivos deve retornar JSON com objetivos e status", async () => {
    const { req, res } = createReqRes();
    await relatorioProgressoObjetivos(req, res);

    expect(res.json).toHaveBeenCalled();
    const result = res.json.mock.calls[0][0];

    expect(result).toHaveProperty("objetivos");
    expect(result.objetivos.length).toBeGreaterThan(0);
    expect(result.objetivos[0]).toHaveProperty("titulo");
    expect(result.objetivos[0]).toHaveProperty("meta");
    expect(result.objetivos[0]).toHaveProperty("acumulado");
    expect(result).toHaveProperty("status");
  });

  it("relatorioPatrimonioLiquido deve retornar JSON com patrimônio total e distribuição", async () => {
    const { req, res } = createReqRes();
    await relatorioPatrimonioLiquido(req, res);

    expect(res.json).toHaveBeenCalled();
    const result = res.json.mock.calls[0][0];

    expect(result).toHaveProperty("patrimonioTotal");
    expect(result.patrimonioTotal).toBe(200); 
    expect(result).toHaveProperty("distribuicao");
    expect(result).toHaveProperty("percentual");
    expect(result).toHaveProperty("evolucaoMeses");
    expect(Array.isArray(result.evolucaoMeses)).toBe(true);
  });
});
