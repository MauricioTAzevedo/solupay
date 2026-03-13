import { useState } from 'react';
import type { DadosRelatorio, RelatorioRequest } from '../@types/relatorios';
import { relatorioService } from '../services/relatorios';

export const useRelatorios = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const gerarRelatorio = async (request: RelatorioRequest): Promise<DadosRelatorio> => {
        setLoading(true);
        setError(null);

        try {
            const dados = await relatorioService.gerarDadosRelatorio(request);
            return dados;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido';
            setError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        } 
    };

    const limparError = () => setError(null);

    return {
        loading,
        error,
        gerarRelatorio,
        limparError,
    };
};