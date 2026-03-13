import { indicadores } from "../src/controllers/indicadoresController.js";
import { ModelService } from "../src/services/ModelService.js";
import { parseDateStart, parseDateEnd } from "../src/utils/dateUtils.js";

jest.mock("../src/services/ModelService.js");
jest.mock("../src/utils/dateUtils.js");

describe("indicadores controller", () => {
  let mockReq, mockRes;
  const mockUserId = "652f1a3b2a1b4f001234abcd";

  beforeEach(() => {
    mockReq = {
      params: { userId: mockUserId },
      query: {}
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    jest.clearAllMocks();
  });

  it("deve retornar erro 400 se o userId não for fornecido", async () => {
    mockReq.params = {};

    await indicadores(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({ error: "userId é obrigatório" });
  });

  it("deve retornar corretamente os indicadores calculados", async () => {

    const start = new Date("2025-10-01T00:00:00.000Z");
    const end = new Date("2025-10-31T23:59:59.999Z");
    parseDateStart.mockReturnValue(start);
    parseDateEnd.mockReturnValue(end);

    const Receita = { find: jest.fn().mockReturnValue({ lean: () => [
      { valorReceita: 200 }, 
      { valorReceita: 300 }
    ] })};

    const Despesa = { find: jest.fn().mockReturnValue({ lean: () => [
      { valordespesa: 100, status: "pendente" }
    ] })};

    const Objetivos = { find: jest.fn().mockReturnValue({ lean: () => [
      { objAlcancado: true, valorAtual: 50 },
      { objAlcancado: false, valorAtual: 0 }
    ] })};

    const ContaBancaria = { find: jest.fn().mockReturnValue({ lean: () => [
      { saldo: 400 },
      { saldo: 100 }
    ] })};

    ModelService.getModel.mockImplementation((modelName) => {
      switch (modelName) {
        case "Receita": return Receita;
        case "Despesa": return Despesa;
        case "Objetivos": return Objetivos;
        case "ContaBancaria": return ContaBancaria;
        default: throw new Error("Modelo desconhecido");
      }
    });

    await indicadores(mockReq, mockRes);

    expect(ModelService.getModel).toHaveBeenCalledTimes(4);
    expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
      usuario: mockUserId,
      periodo: expect.objectContaining({
        ano: expect.any(Number),
        mes: expect.any(Number),
        startDate: start.toISOString(),
        endDate: end.toISOString()
      }),
      indicadores: {
        totalReceitas: 500,        
        totalDespesas: 100,         
        objetivosCadastrados: 2,    
        totalInvestido: 500,      
        totalGeral: 950            
      }
    }));
  });

  it("deve retornar erro 500 em caso de exceção", async () => {
    ModelService.getModel.mockRejectedValue(new Error("Falha ao buscar modelo"));

    await indicadores(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({
      error: "Erro ao buscar indicadores do dashboard"
    });
  });
});
