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
            data: dados
        });

    },

    adicionarValor: async (objetivoId: string, valor: number): Promise<Objetivo> => {
        return await apiRequest(`/objetivos/${objetivoId}`, {
            method: 'PATCH',
            data: { valorAtual: valor }
        });

    },

    deleteObjetivo: async (objetivoId: string): Promise<void> => {
        await apiRequest(`/objetivos/${objetivoId}`, {
            method: 'DELETE'
        });
    }
};