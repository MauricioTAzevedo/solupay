export type TipoRelatorio = 'fluxo-caixa' | 'patrimonio-liquido' | 'progresso-objetivos';

export interface PeriodoRelatorio {
  startDate: string;
  endDate: string;
}

export interface DadosFluxoCaixa {
  usuario: string;
  periodo: PeriodoRelatorio;
  totais: {
    entradas: number;
    saidas: number;
    movimentado: number;
    saldoLiquido: number;
  };
  componentes: {
    receitas: number;
    despesas: number;
    transacoes: {
      entradas: number;
      saidas: number;
    };
    investimentos: number;
  };
  porContaBancaria: Record<string, {
    entradas: number;
    saidas: number;
  }>;
  status: string;
}

export interface ObjetivoRelatorio {
  idObjetivo: string;
  titulo: string;
  meta: number;
  acumulado: number;
  percentualConcluido: number;
  dataInicio: string;
  dataTermino: string | null;
  mesesRestantes: number;
  aporteMensalMedio: number;
  aporteSugeridoMensal: number;
  status: string;
  historicoContribuicoes: Array<{
    data: string;
    valor: number;
    tipo: string;
  }>;
}

export interface DadosProgressoObjetivos {
  usuario: string;
  periodo: PeriodoRelatorio;
  resumoGeral: {
    quantidadeObjetivos: number;
    totalMetas: number;
    totalAcumulado: number;
    percentualMedioConclusao: number;
  };
  objetivos: ObjetivoRelatorio[];
  status: string;
}

export interface MesPatrimonio {
  mes: string;
  contas: number;
  investimentos: number;
  objetivos: number;
  despesas: number;
  patrimonio: number;
}

export interface DadosPatrimonioLiquido {
  usuario: string;
  periodo: PeriodoRelatorio;
  patrimonioTotal: number;
  distribuicao: {
    contas: number;
    investimentos: number;
    objetivosAlcancados: number;
    despesasPendentes: number;
  };
  percentual: {
    liquidez: string;
    investimentos: string;
    objetivos: string;
    despesas: string;
  };
  evolucaoMeses: MesPatrimonio[];
}

export type DadosRelatorio = DadosFluxoCaixa | DadosProgressoObjetivos | DadosPatrimonioLiquido;

export interface RelatorioRequest {
  dataInicio: string;
  dataFim: string;
  tipoRelatorio: TipoRelatorio;
  userId: string;
}