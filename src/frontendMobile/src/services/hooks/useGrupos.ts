import { useState, useEffect, useCallback } from 'react';
import type { Grupo } from '../../@types/grupo';
import { fetchGrupos } from '../grupos';

export function useGrupos() {
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchGrupos();
      setGrupos(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocorreu um erro desconhecido.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return { grupos, isLoading, error, mutate: loadData };
}