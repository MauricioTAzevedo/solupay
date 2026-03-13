import { useState, useEffect } from 'react';
import type { Dashboards, EvolucaoDespesa, CategoriaDespesa, ContaSaldo } from '../@types/dashboards';
import { dashboardService } from '../services/dashboards';

const CORES_CATEGORIAS = ['#4ade80', '#60a5fa', '#f87171', '#fbbf24', '#a78bfa', '#f472b6'];
const CORES_CONTAS = ['#3b82f6', '#22c55e', '#8b5cf6', '#ef4444', '#f59e0b'];

const converterDecimalParaNumero = (valor: any): number => {
  if (!valor) return 0;
  
  if (typeof valor === 'object' && '$numberDecimal' in valor) {
    return parseFloat(valor.$numberDecimal);
  }
  
  if (typeof valor === 'number') {
    return valor;
  }
  
  if (typeof valor === 'string') {
    return parseFloat(valor) || 0;
  }
  
  return 0;
};

export const useDashboardData = (userId: string, mes?: string, ano?: string) => {
  const [data, setData] = useState<Dashboards | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const transformarDados = (apiData: Dashboards): Dashboards => {
    console.log('Dados brutos da API:', apiData);

    const evolucaoDespesasTransformado: EvolucaoDespesa[] = apiData.evolucaoDespesas.map(item => ({
      ...item,
      name: item.mes || 'Sem nome', 
      value: converterDecimalParaNumero(item.total) 
    }));

    const despesaPorCategoriaTransformado: CategoriaDespesa[] = apiData.despesaPorCategoria.map((item, index) => {
      const nomeCategoria = item.categoria || 'Sem categoria';
      const valorTotal = converterDecimalParaNumero(item.total);
      const cor = CORES_CATEGORIAS[index % CORES_CATEGORIAS.length] || '#cccccc';
      
      console.log(`Categoria transformada: ${nomeCategoria} - Valor: ${valorTotal}`);
      
      return {
        ...item,
        name: nomeCategoria, 
        value: valorTotal,              
        color: cor 
      };
    });

    const contasPorSaldoTransformado: ContaSaldo[] = apiData.contasPorSaldo.map((item, index) => {
      const saldoConvertido = converterDecimalParaNumero(item.saldo);
      const nomeConta = item.nomeConta || item.banco || 'Conta sem nome';
      const cor = CORES_CONTAS[index % CORES_CONTAS.length] || '#cccccc';
      
      console.log(`Conta transformada: ${nomeConta} - Saldo: ${saldoConvertido} (tipo: ${typeof saldoConvertido})`);
      
      return {
        ...item,
        name: nomeConta,
        saldo: saldoConvertido, 
        cor: cor 
      };
    });

    console.log('Dados após transformação:', {
      evolucaoDespesas: evolucaoDespesasTransformado,
      despesaPorCategoria: despesaPorCategoriaTransformado,
      contasPorSaldo: contasPorSaldoTransformado
    });

    return {
      ...apiData,
      evolucaoDespesas: evolucaoDespesasTransformado,
      despesaPorCategoria: despesaPorCategoriaTransformado,
      contasPorSaldo: contasPorSaldoTransformado
    };
  };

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
        const dashboardData = await dashboardService.getDashboardData(userId, mes, ano);
        console.log('Dados recebidos do service:', dashboardData);
        const dadosTransformados = transformarDados(dashboardData);
        setData(dadosTransformados);
      } catch (err) {
        setError('Erro ao carregar dados do dashboard');
        console.error('Erro:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId, mes, ano]);

  return { data, loading, error };
};