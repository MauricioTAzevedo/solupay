import { useState, useEffect, useCallback } from 'react';
import type { IndicadoresResponse } from '../../@types/indicadores';
import { indicadoresService } from '../indicadores';

export const useIndicadores = (userId: string, mes?: string, ano?: string) => {
  const [data, setData] = useState<IndicadoresResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!userId) {
      setError('User ID é obrigatório');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const indicadoresData = await indicadoresService.getIndicadores(userId, mes, ano);
      setData(indicadoresData);

    } catch (err) {
      console.error('Erro ao buscar indicadores:', err);
      setError('Erro ao carregar indicadores');
    } finally {
      setLoading(false);
    }
  }, [userId, mes, ano]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = async () => {
    await fetchData();
  };

  return {
    data,
    loading,
    error,
    refetch,
    indicadores: data?.indicadores || {
      totalReceitas: 0,
      totalDespesas: 0,
      objetivosCadastrados: 0,
      totalInvestido: 0,
      totalGeral: 0
    },
    periodo: data?.periodo
  };
};
