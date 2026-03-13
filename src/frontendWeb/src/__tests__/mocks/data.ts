import type { DadosRelatorio } from '../../@types/relatorios';

export const mockIndicadores = {
    usuario: "68fabb9335415e4eeccd8e77",
    periodo: {
      ano: 2025,
      mes: 10,
      startDate: "2025-10-01T00:00:00.000Z",
      endDate: "2025-10-31T23:59:59.999Z"
    },
    indicadores: {
      totalReceitas: 710,
      totalDespesas: 100,
      objetivosCadastrados: 0,
      totalInvestido: 0,
      totalGeral: 610
    }
  }
  
  export const mockDespesasCategoria = [
    {
      categoria: "Outros",
      total: 100,
      // Campos adicionais que o componente espera
      name: "Outros",
      value: 100,
      color: "#4ade80"
    }
  ]
  
  export const mockEconomiaMensal = {
    economia: {
      totalReceitas: 710,
      totalDespesas: 100,
      economia: 610
    }
  }
  
  export const mockEvolucaoDespesas = [
    { mes: "abr.", total: 0, name: "abr.", value: 0 },
    { mes: "mai.", total: 0, name: "mai.", value: 0 },
    { mes: "jun.", total: 0, name: "jun.", value: 0 },
    { mes: "jul.", total: 0, name: "jul.", value: 0 },
    { mes: "ago.", total: 0, name: "ago.", value: 0 },
    { mes: "set.", total: 100, name: "set.", value: 100 },
    { mes: "out.", total: 0, name: "out.", value: 0 }
  ]
  
  export const mockContasSaldo = [
    { 
      nomeConta: "BRADESCO", 
      saldo: 500,
      // Campos adicionais que o componente espera
      name: "BRADESCO",
      banco: "BRADESCO",
      cor: "#3b82f6"
    },
    { 
      nomeConta: "INTER", 
      saldo: 100,
      name: "INTER", 
      banco: "INTER",
      cor: "#22c55e"
    },
    { 
      nomeConta: "NUBANK", 
      saldo: 10,
      name: "NUBANK",
      banco: "NUBANK", 
      cor: "#8b5cf6"
    }
  ]
  
  // Dados vazios para cenários de erro/sem dados
  export const mockEmptyData = {
    indicadores: {
      usuario: "68fabb9335415e4eeccd8e77",
      periodo: { ano: 2025, mes: 11, startDate: "2025-11-01T00:00:00.000Z", endDate: "2025-11-30T23:59:59.999Z" },
      indicadores: { totalReceitas: 0, totalDespesas: 0, objetivosCadastrados: 0, totalInvestido: 0, totalGeral: 0 }
    },
    despesasCategoria: [],
    economiaMensal: { economia: { totalReceitas: 0, totalDespesas: 0, economia: 0 } },
    evolucaoDespesas: [],
    contasSaldo: []
  }

export const mockFluxoCaixa: DadosRelatorio = {
  usuario: 'user123',
  periodo: { startDate: '2024-11-01', endDate: '2024-11-30' },
  // propriedades específicas de Fluxo de Caixa
  totais: { entradas: 3000, saidas: 1000, movimentado: 4000, saldoLiquido: 2000 },
  componentes: { receitas: 3000, despesas: 1000, transacoes: { entradas: 50, saidas: 20 }, investimentos: 0 },
  porContaBancaria: { BRADESCO: { entradas: 2000, saidas: 500 } },
  status: 'Positivo'
} as unknown as DadosRelatorio;

export const mockProgressoObjetivos: DadosRelatorio = {
  usuario: 'user123',
  periodo: { startDate: '2024-11-01', endDate: '2024-11-30' },
  resumoGeral: { quantidadeObjetivos: 3, totalMetas: 3, totalAcumulado: 1500, percentualMedioConclusao: 50.56 },
  objetivos: [
    { idObjetivo: 'o1', titulo: 'A', meta: 1000, acumulado: 400, percentualConcluido: 40, dataInicio: '', dataTermino: null, mesesRestantes: 2, aporteMensalMedio: 0, aporteSugeridoMensal: 0, status: 'ativo', historicoContribuicoes: [] },
    { idObjetivo: 'o2', titulo: 'B', meta: 1000, acumulado: 600, percentualConcluido: 60, dataInicio: '', dataTermino: null, mesesRestantes: 2, aporteMensalMedio: 0, aporteSugeridoMensal: 0, status: 'ativo', historicoContribuicoes: [] },
    { idObjetivo: 'o3', titulo: 'C', meta: 1000, acumulado: 0, percentualConcluido: 51.67, dataInicio: '', dataTermino: null, mesesRestantes: 2, aporteMensalMedio: 0, aporteSugeridoMensal: 0, status: 'ativo', historicoContribuicoes: [] },
  ]
} as unknown as DadosRelatorio;

export const mockPatrimonio: DadosRelatorio = {
  usuario: 'user123',
  periodo: { startDate: '2024-11-01', endDate: '2024-11-30' },
  patrimonioTotal: 10000,
  distribuicao: { contas: 4000, investimentos: 5000, objetivosAlcancados: 1000, despesasPendentes: 0 },
  percentual: { liquidez: '40%', investimentos: '50%', objetivos: '10%', despesas: '0%' },
  totalPatrimonio: 12500,
  evolucaoMensal: [
    { mes: "2024-01", valor: 5000 },
    { mes: "2024-02", valor: 3000 },
    { mes: "2024-03", valor: 4500 }
  ]
} as unknown as DadosRelatorio;