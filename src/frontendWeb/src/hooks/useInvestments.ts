import { useState, useEffect } from 'react';
import type { Investment } from '../@types/investment';
import { fetchInvestments } from '../services/api';

export function useInvestments() {
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const individualInvestments = await fetchInvestments();
      const investmentGroups = new Map<string, Investment>();

      for (const inv of individualInvestments) {
        
        let key = inv._tipoInvestimento;
        if (key.startsWith('Resgate - ')) {
          key = key.replace('Resgate - ', '');
        }
        
        if (!investmentGroups.has(key)) {
          investmentGroups.set(key, {
            ...inv,
            _id: key,
            _originalId: inv._id,
            _tipoInvestimento: key, 
          });

          const group = investmentGroups.get(key)!;

          if (inv._tipoOperacao === 'Resgate') {
            group._valor = 0;
            group.valorAtual = -inv.valorAtual; 
            group._dataVencimento = ""; 
          }

        } else {
          const group = investmentGroups.get(key)!;
          
          if (inv._tipoOperacao === 'Resgate') {
            group.valorAtual -= inv.valorAtual;
          
          } else {
            group._valor += inv._valor;
            group.valorAtual += inv.valorAtual;
            
            if (group._dataVencimento === "") {
              group._dataVencimento = inv._dataVencimento;
            } else if (group._dataVencimento !== inv._dataVencimento && group._dataVencimento !== "__AGRUPADO__") {
              group._dataVencimento = "__AGRUPADO__";
            }
          }
          
          if (inv._status === 'Ativo') {
            group._status = 'Ativo';
          }
        }
      }

      setInvestments(Array.from(investmentGroups.values())); 

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocorreu um erro desconhecido.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return { investments, isLoading, error, mutate: loadData };
}