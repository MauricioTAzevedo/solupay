import { useState, useEffect, useCallback } from 'react';
import api from '../api';
import { IInvestimento } from '../../@types/investment';

export interface IInvestmentGroup {
  _tipoInvestimento: string;
  valorAtual: number;
  banco: string; 
  status: string; 
  _dataInicio: string; 
  _dataVencimento: string;
  objetivo: string; 
  rendimento: string; 
}

export type ITransaction = IInvestimento;

export const useInvestmentGroup = (tipo: string | undefined) => {
  const [group, setGroup] = useState<IInvestmentGroup | null>(null);
  const [transactions, setTransactions] = useState<ITransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!tipo) {
      setError('Tipo de investimento não fornecido.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get<IInvestimento[]>('/investimentos');
      const allInvestments = response.data;

      const groupTransactions = allInvestments.filter(
        inv => inv._tipoInvestimento === tipo
      );
      setTransactions(groupTransactions);

      if (groupTransactions.length === 0) {
        throw new Error('Nenhum investimento encontrado para este tipo.');
      }

      const valorAtual = groupTransactions.reduce((acc, trans) => {
        if (trans._tipoOperacao === 'Aplicacao') {
          return acc + trans._valor;
        }
        if (trans._tipoOperacao === 'Resgate') {
          return acc - trans._valor;
        }
        return acc;
      }, 0);

      const firstApplication = groupTransactions.find(t => t._tipoOperacao === 'Aplicacao');
      
      const metadata: IInvestmentGroup = {
        _tipoInvestimento: tipo,
        valorAtual: valorAtual,
        banco: 'Banco Inter', 
        status: firstApplication?._status || 'Ativa', 
        _dataInicio: firstApplication?._dataInicio || new Date().toISOString(),
        _dataVencimento: firstApplication?._dataVencimento || new Date().toISOString(),
        objetivo: 'Viagem',
        rendimento: firstApplication?._rendimento 
          ? `${firstApplication._rendimento.toLocaleString('pt-BR')}% ${tipo.toLowerCase().includes('pré') ? 'a.a.' : 'do CDI'}`
          : 'Rendimento não informado',     
 };

      setGroup(metadata);

    } catch (e: any) {
      setError(e.message || 'Não foi possível carregar os detalhes.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [tipo]);

  const refetch = useCallback(() => {
    fetchData();
  }, [tipo]);

  return { group, transactions, isLoading, error, refetch };
};