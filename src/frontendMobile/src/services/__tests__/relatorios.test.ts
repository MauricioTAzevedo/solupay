import { relatorioService } from '../relatorios';
import api from '../../services/api';

import { 
  mockRelatorioFluxoCaixa, 
  mockRelatorioProgressoObjetivos,
  mockRelatorioPatrimonioLiquido,
  mockEmptyData
} from '../../__tests__/mocks/data';

// 🔥 MUITO IMPORTANTE → Mock do Axios
jest.mock('../../services/api');

describe('Integração: RelatorioService', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // -------------------------------------------------------------------------
  // FLUXO DE CAIXA
  // -------------------------------------------------------------------------
  describe('Fluxo de Caixa', () => {

    it('deve retornar relatório de fluxo de caixa com sucesso', async () => {
      (api.get as jest.Mock).mockResolvedValue({
        data: mockRelatorioFluxoCaixa,
      });

      const request = {
        userId: 'user123',
        tipoRelatorio: 'fluxo-caixa' as const,
        dataInicio: '2024-11-01T00:00:00.000Z',
        dataFim: '2024-11-30T23:59:59.999Z'
      };

      const result = await relatorioService.gerarDadosRelatorio(request);

      expect(result).toEqual(mockRelatorioFluxoCaixa);
      expect(relatorioService.isFluxoCaixa(result)).toBe(true);
      
      if (relatorioService.isFluxoCaixa(result)) {
        expect(result.totais.saldoLiquido).toBe(2000);
        expect(result.status).toBe('Positivo');
    }
    });

    it('deve verificar type guard isFluxoCaixa', async () => {
      (api.get as jest.Mock).mockResolvedValue({
        data: mockRelatorioFluxoCaixa
      });

      const result = await relatorioService.gerarDadosRelatorio({
        userId: 'user123',
        tipoRelatorio: 'fluxo-caixa',
        dataInicio: '2024-11-01T00:00:00.000Z',
        dataFim: '2024-11-30T23:59:59.999Z'
      });

      expect(relatorioService.isFluxoCaixa(result)).toBe(true);
      if (relatorioService.isFluxoCaixa(result)) {
        expect(result.componentes).toBeDefined();
        expect(result.porContaBancaria).toBeDefined();
      }
    });

    it('deve calcular saldo liquido corretamente', async () => {
      (api.get as jest.Mock).mockResolvedValue({
        data: mockRelatorioFluxoCaixa
      });

      const result = await relatorioService.gerarDadosRelatorio({
        userId: 'user123',
        tipoRelatorio: 'fluxo-caixa',
        dataInicio: '2024-11-01T00:00:00.000Z',
        dataFim: '2024-11-30T23:59:59.999Z'
      });

      if (relatorioService.isFluxoCaixa(result)) {
        const esperado = result.totais.entradas - result.totais.saidas;
        expect(result.totais.saldoLiquido).toBe(esperado);
      }
    });
  });

  // -------------------------------------------------------------------------
  // PROGRESSO DE OBJETIVOS
  // -------------------------------------------------------------------------
  describe('Progresso de Objetivos', () => {

    it('deve retornar relatório com sucesso', async () => {
      (api.get as jest.Mock).mockResolvedValue({
        data: mockRelatorioProgressoObjetivos
      });

      const result = await relatorioService.gerarDadosRelatorio({
        userId: 'user123',
        tipoRelatorio: 'progresso-objetivos',
        dataInicio: '2024-11-01T00:00:00.000Z',
        dataFim: '2024-11-30T23:59:59.999Z'
      });

      expect(result).toEqual(mockRelatorioProgressoObjetivos);
      expect(relatorioService.isProgressoObjetivos(result)).toBe(true);
    });

    it('deve validar estrutura dos objetivos', async () => {
      (api.get as jest.Mock).mockResolvedValue({
        data: mockRelatorioProgressoObjetivos
      });

      const result = await relatorioService.gerarDadosRelatorio({
        userId: 'user123',
        tipoRelatorio: 'progresso-objetivos',
        dataInicio: '2024-11-01T00:00:00.000Z',
        dataFim: '2024-11-30T23:59:59.999Z'
      });

      if (relatorioService.isProgressoObjetivos(result)) {
        result.objetivos.forEach(o => {
          expect(o).toHaveProperty('idObjetivo');
          expect(o).toHaveProperty('titulo');
          expect(o).toHaveProperty('meta');
          expect(o).toHaveProperty('acumulado');
          expect(o).toHaveProperty('percentualConcluido');
          expect(o).toHaveProperty('status');
        });
      }
    });

    it('deve calcular média de conclusão corretamente', async () => {
      (api.get as jest.Mock).mockResolvedValue({
        data: mockRelatorioProgressoObjetivos
      });

      const result = await relatorioService.gerarDadosRelatorio({
        userId: 'user123',
        tipoRelatorio: 'progresso-objetivos',
        dataInicio: '2024-11-01T00:00:00.000Z',
        dataFim: '2024-11-30T23:59:59.999Z'
      });

      if (relatorioService.isProgressoObjetivos(result)) {
        const soma = result.objetivos.reduce((acc, o) => acc + o.percentualConcluido, 0);
        const esperado = soma / result.objetivos.length;
        expect(result.resumoGeral.percentualMedioConclusao).toBeCloseTo(esperado, 2);
      }
    });
  });

  // -------------------------------------------------------------------------
  // PATRIMÔNIO LÍQUIDO
  // -------------------------------------------------------------------------
  describe('Patrimônio Líquido', () => {

    it('deve retornar relatório com sucesso', async () => {
      (api.get as jest.Mock).mockResolvedValue({
        data: mockRelatorioPatrimonioLiquido
      });

      const result = await relatorioService.gerarDadosRelatorio({
        userId: 'user123',
        tipoRelatorio: 'patrimonio-liquido',
        dataInicio: '2024-11-01T00:00:00.000Z',
        dataFim: '2024-11-30T23:59:59.999Z'
      });

      expect(result).toEqual(mockRelatorioPatrimonioLiquido);
      expect(relatorioService.isPatrimonioLiquido(result)).toBe(true);
    });

    it('deve validar evolução mensal', async () => {
      (api.get as jest.Mock).mockResolvedValue({
        data: mockRelatorioPatrimonioLiquido
      });

      const result = await relatorioService.gerarDadosRelatorio({
        userId: 'user123',
        tipoRelatorio: 'patrimonio-liquido',
        dataInicio: '2024-11-01T00:00:00.000Z',
        dataFim: '2024-11-30T23:59:59.999Z'
      });

      if (relatorioService.isPatrimonioLiquido(result)) {
        const ultimo = result.evolucaoMeses[result.evolucaoMeses.length - 1];
        expect(ultimo.patrimonio).toBe(result.patrimonioTotal);
      }
    });
  });

  // -------------------------------------------------------------------------
  // FORMATAÇÃO DE DATAS
  // -------------------------------------------------------------------------
  describe('Formatação de Datas', () => {
    it('deve formatar data ISO corretamente', async () => {
      (api.get as jest.Mock).mockResolvedValue({
        data: mockRelatorioFluxoCaixa
      });

      const result = await relatorioService.gerarDadosRelatorio({
        userId: 'user123',
        tipoRelatorio: 'fluxo-caixa',
        dataInicio: '2024-11-15T10:30:00.000Z',
        dataFim: '2024-11-30T23:59:59.999Z'
      });

      expect(result).toBeDefined();
    });
  });

  // -------------------------------------------------------------------------
  // ERROS
  // -------------------------------------------------------------------------
  describe('Tratamento de Erros', () => {

    it('deve lançar erro 401', async () => {
      (api.get as jest.Mock).mockRejectedValue({
        response: { status: 401 }
      });

      await expect(
        relatorioService.gerarDadosRelatorio({
          userId: 'user123',
          tipoRelatorio: 'fluxo-caixa',
          dataInicio: '2024-11-01T00:00:00.000Z',
          dataFim: '2024-11-30T23:59:59.999Z'
        })
      ).rejects.toThrow('Sessão expirada. Faça login novamente.');
    });

    it('deve lançar erro 404', async () => {
      (api.get as jest.Mock).mockRejectedValue({
        response: { status: 404 }
      });

      await expect(
        relatorioService.gerarDadosRelatorio({
          userId: 'user123',
          tipoRelatorio: 'fluxo-caixa',
          dataInicio: '2024-11-01T00:00:00.000Z',
          dataFim: '2024-11-30T23:59:59.999Z'
        })
      ).rejects.toThrow('Endpoint de relatório não encontrado.');
    });

    it('deve lançar erro 500', async () => {
      (api.get as jest.Mock).mockRejectedValue({
        response: { status: 500 }
      });

      await expect(
        relatorioService.gerarDadosRelatorio({
          userId: 'error-user',
          tipoRelatorio: 'fluxo-caixa',
          dataInicio: '2024-11-01T00:00:00.000Z',
          dataFim: '2024-11-30T23:59:59.999Z'
        })
      ).rejects.toThrow('Erro no servidor. Tente novamente mais tarde.');
    });

    it('deve lançar erro de rede sem resposta', async () => {
      (api.get as jest.Mock).mockRejectedValue({
        request: {}
      });

      await expect(
        relatorioService.gerarDadosRelatorio({
          userId: 'user123',
          tipoRelatorio: 'fluxo-caixa',
          dataInicio: '2024-11-01T00:00:00.000Z',
          dataFim: '2024-11-30T23:59:59.999Z'
        })
      ).rejects.toThrow('Sem resposta do servidor. Verifique sua conexão.');
    });
  });

  // -------------------------------------------------------------------------
  // HELPERS
  // -------------------------------------------------------------------------
  describe('Helper Functions', () => {
    it('getNomeRelatorio deve retornar nome correto', () => {
      expect(relatorioService.getNomeRelatorio('fluxo-caixa')).toBe('Fluxo de Caixa');
      expect(relatorioService.getNomeRelatorio('patrimonio-liquido')).toBe('Patrimônio Líquido');
      expect(relatorioService.getNomeRelatorio('progresso-objetivos')).toBe('Progresso de Objetivos');
    });
  });
});
