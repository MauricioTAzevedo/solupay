import type { IndicadoresResponse } from '../@types/indicadores';

const API_BASE_URL = 'http://localhost:3000';

const apiFetch = async (url: string, options: RequestInit = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${url}`, {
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

export const indicadoresService = {
  async getIndicadores(userId: string, mes?: string, ano?: string): Promise<IndicadoresResponse | null> {
    const params = new URLSearchParams();
    if (mes) params.append('mes', mes);
    if (ano) params.append('ano', ano);

    const url = `/indicadores/${userId}${params.toString() ? `?${params.toString()}` : ''}`;
    
    // ADICIONE o header x-user-id conforme seu middleware espera
    const data = await apiFetch(url, {
      headers: {
        'x-user-id': userId // ← ESTA É A CHAVE DA SOLUÇÃO
      }
    });
    
    console.log('📊 Indicadores service - URL:', url);
    console.log('🔑 Headers enviados:', { 'x-user-id': userId });
    console.log('📈 Dados recebidos:', data);
    
    return data;
  }
};