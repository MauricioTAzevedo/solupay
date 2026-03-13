import type { Dashboards } from "../@types/dashboards";

const API_GATEWAY_URL = 'http://localhost:3000';

const getDateRangeFromMonthYear = (mes: string, ano: string) => {
  const month = parseInt(mes);
  const year = parseInt(ano);
  
  const startDate = new Date(year, month - 1, 1); 
  const endDate = new Date(year, month, 0); 
  
  const formatDate = (date: Date) => date.toISOString().split('T')[0]; 
  
  return {
    startDate: formatDate(startDate),
    endDate: formatDate(endDate)
  };
};

const getEvolutionDateRange = (mes: string, ano: string) => {
  const currentMonth = parseInt(mes);
  const currentYear = parseInt(ano);
  
  const endDate = new Date(currentYear, currentMonth, 0);
  const startDate = new Date(currentYear, currentMonth - 6, 1);
  
  const formatDate = (date: Date) => date.toISOString().split('T')[0];
  
  return {
    startDate: formatDate(startDate),
    endDate: formatDate(endDate)
  };
};

const apiFetch = async (url: string, options: RequestInit = {}) => {
  try {
    const response = await fetch(`${API_GATEWAY_URL}${url}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (response.status === 404) {
      console.log(`Endpoint não encontrado (404): ${url}, retornando dados vazios`);
      return null;
    }

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    console.error(`Erro na requisição para ${url}:`, error);
    return null;
  }
};

export const dashboardService = {
  async getDashboardData(userId: string, mes?: string, ano?: string): Promise<Dashboards> {
    if (!mes || !ano) {
      const now = new Date();
      mes = (now.getMonth() + 1).toString().padStart(2, '0');
      ano = now.getFullYear().toString();
    }

    const { startDate, endDate } = getDateRangeFromMonthYear(mes, ano);
    const evolutionRange = getEvolutionDateRange(mes, ano);

    console.log(`📊 Buscando dados dashboard para userId: ${userId}`);

    const baseUrl = `/dashboards`;
    
    const [economiaMensal, despesaPorCategoria, evolucaoDespesas, contasPorSaldo] = await Promise.all([
      // ADICIONE headers com x-user-id em todas as chamadas
      apiFetch(`${baseUrl}/economiaMensal/${userId}?startDate=${startDate}&endDate=${endDate}`, {
        headers: { 'x-user-id': userId }
      }),
      
      apiFetch(`${baseUrl}/despesasCategoria/${userId}?startDate=${startDate}&endDate=${endDate}`, {
        headers: { 'x-user-id': userId }
      }),
      
      apiFetch(`${baseUrl}/evolucaoDespesas/${userId}?startDate=${evolutionRange.startDate}&endDate=${evolutionRange.endDate}`, {
        headers: { 'x-user-id': userId }
      }),
      
      apiFetch(`${baseUrl}/contasSaldo/${userId}`, {
        headers: { 'x-user-id': userId }
      })
    ]);

    console.log('📈 Dados recebidos do service:', {
      economiaMensal: !!economiaMensal,
      despesaPorCategoria: despesaPorCategoria?.length || 0,
      evolucaoDespesas: evolucaoDespesas?.length || 0,
      contasPorSaldo: contasPorSaldo?.length || 0
    });

    return {
      economiaMensal: economiaMensal || {
        totalReceitas: 0,
        totalDespesas: 0,
        economia: 0
      },
      despesaPorCategoria: despesaPorCategoria || [],
      evolucaoDespesas: evolucaoDespesas || [],
      contasPorSaldo: contasPorSaldo || []
    };
  },

  async getDashboardDataConsolidado(userId: string, mes?: string, ano?: string): Promise<Dashboards> {
    if (!mes || !ano) {
      const now = new Date();
      mes = (now.getMonth() + 1).toString().padStart(2, '0');
      ano = now.getFullYear().toString();
    }

    const { startDate, endDate } = getDateRangeFromMonthYear(mes, ano);
    
    // ADICIONE header x-user-id também no consolidado
    const data = await apiFetch(`/dashboards/consolidado/${userId}?startDate=${startDate}&endDate=${endDate}`, {
      headers: { 'x-user-id': userId }
    });
    
    return data || {
      economiaMensal: { totalReceitas: 0, totalDespesas: 0, economia: 0 },
      despesaPorCategoria: [],
      evolucaoDespesas: [],
      contasPorSaldo: []
    };
  }
};