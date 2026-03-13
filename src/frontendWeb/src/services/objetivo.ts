// services/objetivo.ts
import { apiRequest } from '../utils/apiRequest';

export interface Objetivo {
    _id: string;
    tituloObj: string;
    valorAtual: number;
    valorAlvo: number;
    dataTerminoObj?: string;
    objAlcancado: boolean;
    criadoEm: string;
}

export interface CriarObjetivoDto {
    tituloObj: string;
    valorAtual: number;
    valorAlvo: number;
    dataTerminoObj?: string;
    objAlcancado: boolean;
}

export const objetivoApi = {
    getObjetivos: async (): Promise<Objetivo[]> => {
        return await apiRequest('/objetivos');
    },

    createObjetivo: async (dados: CriarObjetivoDto): Promise<Objetivo> => {
        return await apiRequest('/objetivos', {
            method: 'POST',
            body: JSON.stringify(dados)
        });
    },

    adicionarValor: async (objetivoId: string, valor: number): Promise<Objetivo> => {
        return await apiRequest(`/objetivos/${objetivoId}`, {
            method: 'PATCH',
            body: JSON.stringify({ valorAtual: valor })
        });
    },

    deleteObjetivo: async (objetivoId: string): Promise<void> => {
        await apiRequest(`/objetivos/${objetivoId}`, {
            method: 'DELETE'
        });
    }
};