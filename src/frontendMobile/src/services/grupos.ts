import api from './api';
import { CriarGrupoData, Grupo, UpdateGrupoData } from '../@types/grupo';

export const fetchGrupos = async (): Promise<Grupo[]> => {
  try {
    const response = await api.get('/grupos');
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.error || 'Erro ao buscar grupos');
  }
};

export const fetchGrupoById = async (id: string): Promise<Grupo> => {
    try {
      const response = await api.get(`/grupos/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Erro ao buscar grupo');
    }
  };

export const criarGrupo = async (data: CriarGrupoData): Promise<Grupo> => {
  try {
    const response = await api.post('/grupos', data);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.error || 'Erro ao criar grupo');
  }
};

export const atualizarGrupo = async (id: string, data: UpdateGrupoData): Promise<Grupo> => {
  try {
    const response = await api.put(`/grupos/${id}`, data);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.error || 'Erro ao atualizar grupo');
  }
};

export const deletarGrupo = async (id: string): Promise<void> => {
  try {
    await api.delete(`/grupos/${id}`);
  } catch (error: any) {
    throw new Error(error.response?.data?.error || 'Erro ao deletar grupo');
  }
};