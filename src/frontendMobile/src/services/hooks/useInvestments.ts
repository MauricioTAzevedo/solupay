import { useState, useEffect, useCallback } from 'react';
import api from '../api'; 
import { IInvestimento as Investimento } from '../../@types/investment';

type InvestmentApiResponse = Investimento[];

export interface Investment {
  _id: string;
  _originalId: string; 
  _tipoInvestimento: string;
  valorAplicado: number;
  valorAtual: number;
  dataVencimento: string;
  rendimento: number; 
}

export const useInvestments = () => {
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get<InvestmentApiResponse>('/investimentos');
      
      const processedData = response.data
        .filter(inv => inv._tipoOperacao === 'Aplicacao' && inv._status === 'Ativo')
        .map((inv): Investment => {
          const valorAplicado = inv._valor;
          
          const taxaRendimento = inv._rendimento ? Number(inv._rendimento) : 0;

          const valorAtual = valorAplicado + (valorAplicado * (taxaRendimento / 100));

          return {
            _id: inv._id,
            _originalId: inv._id,
            _tipoInvestimento: inv._tipoInvestimento,
            valorAplicado: valorAplicado,
            valorAtual: valorAtual,
            dataVencimento: inv._dataVencimento || '', 
            rendimento: taxaRendimento, 
          };
        });
        
      setInvestments(processedData);

    } catch (e: any) {
      setError('Não foi possível carregar os investimentos.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const refetch = useCallback(() => {
    fetchData();
  }, []);

  return { investments, isLoading, error, refetch };
};
