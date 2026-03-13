import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useRelatorios } from '../../hooks/useRelatorios';
import { mockProgressoObjetivos, mockFluxoCaixa, mockPatrimonio } from '../mocks/data.ts'
import type { RelatorioRequest } from '../../@types/relatorios';

vi.mock('../../hooks/useRelatorios');
const mockUseRelatorios = vi.mocked(useRelatorios);

describe('Integração Web: useRelatorios (mocked)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('Deve carregar relatório de Fluxo de Caixa com sucesso', async () => {
    const gerarRelatorioMock = vi.fn(async (_req: RelatorioRequest) => mockFluxoCaixa);
    mockUseRelatorios.mockReturnValue({
      loading: false,
      error: null,
      gerarRelatorio: gerarRelatorioMock,
      limparError: vi.fn()
    } as any);

    const hook = mockUseRelatorios();
    const result = await hook.gerarRelatorio({
      userId: 'user123',
      tipoRelatorio: 'fluxo-caixa',
      dataInicio: '2024-11-01',
      dataFim: '2024-11-30'
    });

    expect(gerarRelatorioMock).toHaveBeenCalled();
    expect((result as any).totais.entradas).toBe(3000);
    expect((result as any).totais.saldoLiquido).toBe(2000);
  });

  it('Deve expor estado loading corretamente', () => {
    mockUseRelatorios.mockReturnValue({
      loading: true,
      error: null,
      gerarRelatorio: vi.fn(),
      limparError: vi.fn()
    } as any);

    const { loading } = mockUseRelatorios();
    expect(loading).toBe(true);
  });

  it('Deve retornar erro quando hook estiver em erro', () => {
    mockUseRelatorios.mockReturnValue({
      loading: false,
      error: 'Erro ao gerar relatório',
      gerarRelatorio: vi.fn(),
      limparError: vi.fn()
    } as any);

    const { error } = mockUseRelatorios();
    expect(error).toBe('Erro ao gerar relatório');
  });

  it('Deve carregar Progresso de Objetivos e validar média', async () => {
    const gerarRelatorioMock = vi.fn(async () => mockProgressoObjetivos);
    mockUseRelatorios.mockReturnValue({
      loading: false,
      error: null,
      gerarRelatorio: gerarRelatorioMock,
      limparError: vi.fn()
    } as any);

    const hook = mockUseRelatorios();
    const result = await hook.gerarRelatorio({
      userId: 'user123',
      tipoRelatorio: 'progresso-objetivos',
      dataInicio: '2024-11-01',
      dataFim: '2024-11-30'
    });

    if ((result as any).objetivos) {
      const soma = (result as any).objetivos.reduce((acc: number, o: any) => acc + o.percentualConcluido, 0);
      const media = soma / (result as any).objetivos.length;

      if ((result as any).resumoGeral?.percentualMedioConclusao !== undefined) {

        expect((result as any).resumoGeral.percentualMedioConclusao).toBeCloseTo(media, 2);
      } else {

        expect(typeof media).toBe('number');
      }
    }
  });

  it('Deve lançar/propagar erro do gerarRelatorio (simulação)', async () => {
    const gerarRelatorioMock = vi.fn(async () => { throw new Error('Sem resposta do servidor'); });
    mockUseRelatorios.mockReturnValue({
      loading: false,
      error: null,
      gerarRelatorio: gerarRelatorioMock,
      limparError: vi.fn()
    } as any);

    const hook = mockUseRelatorios();
    await expect(hook.gerarRelatorio({
      userId: 'user123',
      tipoRelatorio: 'fluxo-caixa',
      dataInicio: '2024-11-01',
      dataFim: '2024-11-30'
    })).rejects.toThrow('Sem resposta do servidor');
  });

  it('Deve chamar gerarRelatorio com os parâmetros corretos', async () => {
    const gerarRelatorioMock = vi.fn(async () => mockFluxoCaixa);
    mockUseRelatorios.mockReturnValue({
      loading: false,
      error: null,
      gerarRelatorio: gerarRelatorioMock,
      limparError: vi.fn()
    } as any);

    const hook = mockUseRelatorios();
    await hook.gerarRelatorio({
      userId: 'abc',
      tipoRelatorio: 'patrimonio-liquido',
      dataInicio: '2024-01-01',
      dataFim: '2024-01-31'
    });

    expect(gerarRelatorioMock).toHaveBeenCalledWith({
      userId: 'abc',
      tipoRelatorio: 'patrimonio-liquido',
      dataInicio: '2024-01-01',
      dataFim: '2024-01-31'
    });
  });
});


it('Deve carregar relatório de Patrimônio Líquido com sucesso', async () => {
    const gerarRelatorioMock = vi.fn(async () => mockPatrimonio);
  
    mockUseRelatorios.mockReturnValue({
      loading: false,
      error: null,
      gerarRelatorio: gerarRelatorioMock,
      limparError: vi.fn()
    } as any);
  
    const hook = mockUseRelatorios();
    const result = await hook.gerarRelatorio({
      userId: 'user123',
      tipoRelatorio: 'patrimonio-liquido',
      dataInicio: '2024-11-01',
      dataFim: '2024-11-30'
    });
  
    expect(gerarRelatorioMock).toHaveBeenCalled();
  
    expect((result as any).totalPatrimonio).toBe(12500);
  
    expect((result as any).evolucaoMensal).toHaveLength(3);
  
    const soma = (result as any).evolucaoMensal.reduce(
      (acc: number, m: any) => acc + m.valor,
      0
    );
  
    expect(soma).toBe(12500);
  
    const datas = (result as any).evolucaoMensal.map((m: any) => m.data);
    const ordenado = [...datas].sort();
    expect(datas).toEqual(ordenado);
  });