import api from './api';

interface ResgatePayload {
  valorResgate: number;
  _idContaBancaria: string;
}

export const resgatarInvestimento = async (
  investmentId: string, 
  payload: ResgatePayload
) => {
  try {
    const response = await api.post(`/investimentos/${investmentId}/resgatar`, payload);
    return response.data;
  } catch (error: any) {
    console.error('Erro ao resgatar investimento:', error.response?.data);
    throw new Error(error.response?.data?.error || 'Erro ao processar resgate.');
  }
};

export const updateInvestimento = async (
  investmentId: string, 
  payload: any 
) => {
  try {
    const response = await api.put(`/investimentos/${investmentId}`, payload);
    return response.data;
  } catch (error: any) {
    console.error('Erro ao atualizar investimento:', error.response?.data);
    throw new Error(error.response?.data?.error || 'Erro ao atualizar.');
  }
};

export const deleteInvestimento = async (investmentId: string) => {
  try {
    const response = await api.delete(`/investimentos/${investmentId}`);
    return response.data;
  } catch (error: any) {
    console.error('Erro ao deletar investimento:', error.response?.data);
    throw new Error(error.response?.data?.error || 'Erro ao deletar.');
  }
};