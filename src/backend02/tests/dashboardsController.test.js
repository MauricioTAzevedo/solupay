import * as Controller from "../src/controllers/dashboardsController.js"; 
import { ModelService } from "../src/services/ModelService.js";
import { parseDateStart, parseDateEnd } from "../src/utils/dateUtils.js";

// Mocks
jest.mock("../src/services/ModelService.js");
jest.mock("../src/utils/dateUtils.js");

describe("Dashboards Controller", () => {
    beforeEach(() => {
      jest.clearAllMocks();
      parseDateStart.mockImplementation(d => d);
      parseDateEnd.mockImplementation(d => d);
    });
  
    const mockDespesa = {
      find: jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue([
          { categoria: "Alimentação", valordespesa: 100 },
          { categoria: "Alimentação", valordespesa: 50 },
          { categoria: "Transporte", valordespesa: 30 },
        ]),
      }),
    };
  
    const mockReceita = {
      find: jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue([{ valorReceita: 500 }]),
      }),
    };
  
    const mockContaBancaria = {
      find: jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue([
          { nomeConta: "Conta 1", saldo: 100 },
          { nomeConta: "Conta 2" }, 
        ]),
      }),
    };
  
    ModelService.getModel.mockImplementation(name => {
      if (name === "Despesa") return mockDespesa;
      if (name === "Receita") return mockReceita;
      if (name === "ContaBancaria") return mockContaBancaria;
    });
  
    describe("despesasPorCategoria", () => {
      it("deve retornar categorias com soma de despesas", async () => {
        const result = await Controller.despesasPorCategoria("user123", null, null);
  
        expect(result).toEqual([
          { categoria: "Alimentação", total: 150 },
          { categoria: "Transporte", total: 30 },
        ]);
        expect(mockDespesa.find).toHaveBeenCalled();
      });
  
      it("deve retornar array vazio se não houver despesas", async () => {
        mockDespesa.find.mockReturnValueOnce({ lean: jest.fn().mockResolvedValue([]) });
        const result = await Controller.despesasPorCategoria("user123");
        expect(result).toEqual([]);
      });
    });
  
    describe("economiaMensal", () => {
      it("deve calcular total de receitas, despesas e economia", async () => {
        const result = await Controller.economiaMensal("user123");
  
        expect(result).toEqual({
          totalReceitas: 500,
          totalDespesas: 180, 
          economia: 320,
        });
      });
    });
  
    describe("evolucaoDespesas", () => {
      it("deve retornar soma de despesas por mês", async () => {
        const result = await Controller.evolucaoDespesas("user123", 2);
  
        expect(result.length).toBe(2);
        expect(result[0]).toHaveProperty("mes");
        expect(result[0]).toHaveProperty("total", 180);
      });
    });
  
    describe("contasPorSaldo", () => {
      it("deve retornar contas com saldo", async () => {
        const result = await Controller.contasPorSaldo("user123");
  
        expect(result).toEqual([
          { nomeConta: "Conta 1", saldo: 100 },
          { nomeConta: "Conta 2", saldo: 0 },
        ]);
      });
    });
  });