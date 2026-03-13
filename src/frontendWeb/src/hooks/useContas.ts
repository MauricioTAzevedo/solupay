import { useState, useEffect } from 'react';
import { fetchContas } from '../services/api';

interface Conta {
  _id: string;
  banco: string;
  saldo: number;
}

export function useContas() {
  const [contas, setContas] = useState<Conta[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadContas = async () => {
      try {
        setIsLoading(true);
        const data = await fetchContas();
        setContas(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro ao buscar contas');
      } finally {
        setIsLoading(false);
      }
    };
    loadContas();
  }, []);

  return { contas, isLoading, error };
}