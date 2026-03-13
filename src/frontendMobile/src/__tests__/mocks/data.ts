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
};

export const mockDespesasCategoria = [
    {
        categoria: "Outros",
        total: 100,
        name: "Outros",
        value: 100,
        color: "#4ade80"
    }
];

export const mockEconomiaMensal = {
    totalReceitas: 710,
    totalDespesas: 100,
    economia: 610
};

export const mockEvolucaoDespesas = [
    { mes: "abr.", total: 0, name: "abr.", value: 0 },
    { mes: "mai.", total: 0, name: "mai.", value: 0 },
    { mes: "jun.", total: 0, name: "jun.", value: 0 },
    { mes: "jul.", total: 0, name: "jul.", value: 0 },
    { mes: "ago.", total: 0, name: "ago.", value: 0 },
    { mes: "set.", total: 100, name: "set.", value: 100 },
    { mes: "out.", total: 0, name: "out.", value: 0 }
];

export const mockContasSaldo = [
    {
        nomeConta: "BRADESCO",
        saldo: 500,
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
];

export const mockDashboardCompleto = {
    economiaMensal: mockEconomiaMensal,
    despesaPorCategoria: mockDespesasCategoria,
    evolucaoDespesas: mockEvolucaoDespesas,
    contasPorSaldo: mockContasSaldo
};

export const mockEmptyData = {
    indicadores: {
        usuario: "68fabb9335415e4eeccd8e77",
        periodo: {
            ano: 2025,
            mes: 11,
            startDate: "2025-11-01T00:00:00.000Z",
            endDate: "2025-11-30T23:59:59.999Z"
        },
        indicadores: {
            totalReceitas: 0,
            totalDespesas: 0,
            objetivosCadastrados: 0,
            totalInvestido: 0,
            totalGeral: 0
        }
    },
    dashboard: {
        economiaMensal: { totalReceitas: 0, totalDespesas: 0, economia: 0 },
        despesaPorCategoria: [],
        evolucaoDespesas: [],
        contasPorSaldo: []
    }
};

export const mockRelatorioFluxoCaixa = {
    usuario: 'user123',
    periodo: {
      startDate: '2024-11-01',
      endDate: '2024-11-30'
    },
    totais: {
      entradas: 5000.00,
      saidas: 3000.00,
      movimentado: 8000.00,
      saldoLiquido: 2000.00
    },
    componentes: {
      receitas: 4500.00,
      despesas: 2800.00,
      transacoes: {
        entradas: 500.00,
        saidas: 200.00
      },
      investimentos: 1000.00
    },
    porContaBancaria: {
      'Banco Inter': {
        entradas: 3000.00,
        saidas: 1500.00
      },
      'Nubank': {
        entradas: 2000.00,
        saidas: 1500.00
      }
    },
    status: 'Positivo'
  };
  
  export const mockRelatorioProgressoObjetivos = {
    usuario: 'user123',
    periodo: {
      startDate: '2024-11-01',
      endDate: '2024-11-30'
    },
    resumoGeral: {
      quantidadeObjetivos: 3,
      totalMetas: 15000.00,
      totalAcumulado: 8500.00,
      percentualMedioConclusao: 50.556666
    },
    objetivos: [
      {
        idObjetivo: 'obj1',
        titulo: 'Viagem para Europa',
        meta: 10000.00,
        acumulado: 6000.00,
        percentualConcluido: 60.0,
        dataInicio: '2024-01-01T00:00:00.000Z',
        dataTermino: '2025-12-31T00:00:00.000Z',
        mesesRestantes: 13,
        aporteMensalMedio: 545.45,
        aporteSugeridoMensal: 307.69,
        status: 'Em andamento',
        historicoContribuicoes: [
          {
            data: '2024-11-15',
            valor: 500.00,
            tipo: 'Aporte'
          }
        ]
      },
      {
        idObjetivo: 'obj2',
        titulo: 'Fundo de Emergência',
        meta: 3000.00,
        acumulado: 2000.00,
        percentualConcluido: 66.67,
        dataInicio: '2024-01-01T00:00:00.000Z',
        dataTermino: null,
        mesesRestantes: 0,
        aporteMensalMedio: 181.82,
        aporteSugeridoMensal: 0,
        status: 'Em andamento',
        historicoContribuicoes: []
      },
      {
        idObjetivo: 'obj3',
        titulo: 'Notebook Novo',
        meta: 2000.00,
        acumulado: 500.00,
        percentualConcluido: 25.0,
        dataInicio: '2024-10-01T00:00:00.000Z',
        dataTermino: '2025-03-31T00:00:00.000Z',
        mesesRestantes: 4,
        aporteMensalMedio: 250.00,
        aporteSugeridoMensal: 375.00,
        status: 'Em andamento',
        historicoContribuicoes: []
      }
    ],
    status: 'Em progresso'
  };
  
  export const mockRelatorioPatrimonioLiquido = {
    usuario: 'user123',
    periodo: {
      startDate: '2024-11-01',
      endDate: '2024-11-30'
    },
    patrimonioTotal: 25000.00,
    distribuicao: {
      contas: 8000.00,
      investimentos: 12000.00,
      objetivosAlcancados: 5000.00,
      despesasPendentes: 0.00
    },
    percentual: {
      liquidez: '32.00%',
      investimentos: '48.00%',
      objetivos: '20.00%',
      despesas: '0.00%'
    },
    evolucaoMeses: [
      { mes: 'Mai/24', contas: 5000, investimentos: 8000, objetivos: 3000, despesas: 0, patrimonio: 16000 },
      { mes: 'Jun/24', contas: 5500, investimentos: 9000, objetivos: 3500, despesas: 0, patrimonio: 18000 },
      { mes: 'Jul/24', contas: 6000, investimentos: 10000, objetivos: 4000, despesas: 0, patrimonio: 20000 },
      { mes: 'Ago/24', contas: 6500, investimentos: 10500, objetivos: 4200, despesas: 0, patrimonio: 21200 },
      { mes: 'Set/24', contas: 7000, investimentos: 11000, objetivos: 4500, despesas: 0, patrimonio: 22500 },
      { mes: 'Out/24', contas: 7500, investimentos: 11500, objetivos: 4800, despesas: 0, patrimonio: 23800 },
      { mes: 'Nov/24', contas: 8000, investimentos: 12000, objetivos: 5000, despesas: 0, patrimonio: 25000 }
    ]
  };
  