// src/hooks/useIndicadores.ts
import { useState, useEffect } from 'react';
import type { IndicadoresResponse } from '../@types/indicadores';
import { indicadoresService } from '../services/indicadores';

export const useIndicadores = (userId: string, mes?: string, ano?: string) => {
  const [data, setData] = useState<IndicadoresResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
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
        setError('Erro ao carregar indicadores');
        console.error('Erro:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId, mes, ano]);

  return { 
    data, 
    loading, 
    error,
    // Valores padrão para facilitar o uso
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