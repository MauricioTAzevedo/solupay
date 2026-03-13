import { useState, useEffect } from 'react';
import type { Investment } from '../@types/investment';
import { fetchInvestments } from '../services/api';

export function useInvestmentGroup(tipoInvestimento: string | undefined) {
  const [group, setGroup] = useState<Investment | null>(null);
  const [transactions, setTransactions] = useState<Investment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tipoInvestimento) {
      setIsLoading(false);
      return;
    }

    const loadGroupData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const decodedTipo = decodeURIComponent(tipoInvestimento);
        const allInvestments = await fetchInvestments();
        
        const matchingInvestments = allInvestments.filter(
          (inv) => inv._tipoInvestimento === decodedTipo ||
                   inv._tipoInvestimento === `Resgate - ${decodedTipo}`
        );

        if (matchingInvestments.length === 0) {
          throw new Error('Grupo de investimento não encontrado.');
        }

        const sortedTransactions = matchingInvestments.sort(
          (a, b) => new Date(a._dataInicio).getTime() - new Date(b._dataInicio).getTime()
        );

        setTransactions(sortedTransactions);

        const firstApplication = sortedTransactions.find(inv => inv._tipoOperacao === 'Aplicacao');
        const representativeInvestment = firstApplication || sortedTransactions[0];

        if (!representativeInvestment) {
           throw new Error('Nenhuma transação encontrada para este grupo.');
        }

        let totalValorPrincipal = 0; 
        let totalValorAtual = 0; 
        let firstVencimento = firstApplication ? firstApplication._dataVencimento : "";
        let hasMultipleVencimentos = false;

        for (const inv of sortedTransactions) {
          if (inv._tipoOperacao === 'Resgate') {
            totalValorAtual -= inv.valorAtual;
          
          } else {
            totalValorAtual += inv.valorAtual;
            totalValorPrincipal += inv._valor;
            
            if (firstVencimento === "") {
               firstVencimento = inv._dataVencimento;
            } else if (inv._dataVencimento !== firstVencimento) {
              hasMultipleVencimentos = true;
            }
          }
        }
        
        const summary: Investment = {
          ...representativeInvestment,
          _valor: totalValorPrincipal, 
          valorAtual: totalValorAtual, 
          _dataVencimento: hasMultipleVencimentos ? "__AGRUPADO__" : firstVencimento,
        };

        setGroup(summary);

      } catch (err) {
        setError(err instanceof Error ? err.message : 'Ocorreu um erro desconhecido.');
      } finally {
        setIsLoading(false);
      }
    };

    loadGroupData();
  }, [tipoInvestimento]);

  return { group, transactions, isLoading, error };
}