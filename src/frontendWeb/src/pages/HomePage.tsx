import { useState } from 'react';

import {
  CalendarDaysIcon,
  ArrowLeftCircleIcon,
  ArrowRightCircleIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ScaleIcon,
  PresentationChartLineIcon,
  UserIcon
} from '@heroicons/react/24/outline';

import Indicadores from '../components/Indicadores';
import GraficoPizza from '../components/GraficoPizza';
import GraficoArea from '../components/GraficoArea';
import GraficoBarra from '../components/GraficoBarras';

import { useDashboardData } from '../hooks/useDashboards';
import { useIndicadores } from '../hooks/useIndicadores';
import { useAuthUser } from '../hooks/useAuthUser';


const LoadingSpinner = () => (
  <div className="flex justify-center items-center h-64">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    <span className="ml-3 text-lg">Carregando dados...</span>
  </div>
);

export default function HomePage() {
  const hoje = new Date();
  const [mesAtual, setMesAtual] = useState(String(hoje.getMonth() + 1).padStart(2, '0'));
  const [anoAtual, setAnoAtual] = useState(String(hoje.getFullYear()));

  const { loading: userLoading, userId, userName } = useAuthUser();
  const { data: dashboardData, loading: dashboardLoading, error: dashboardError } =
    useDashboardData(userId || '', mesAtual, anoAtual);
  const { loading: indicadoresLoading, error: indicadoresError, indicadores } =
    useIndicadores(userId || '', mesAtual, anoAtual);

  const formatarValor = (valor: number) => {
    return valor.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const navegarMes = (direcao: 'anterior' | 'proximo') => {
    const mesNum = parseInt(mesAtual);
    const anoNum = parseInt(anoAtual);

    if (direcao === 'proximo') {
      const novoMes = mesNum === 12 ? 1 : mesNum + 1;
      const novoAno = mesNum === 12 ? anoNum + 1 : anoNum;
      setMesAtual(novoMes.toString().padStart(2, '0'));
      setAnoAtual(novoAno.toString());
    } else {
      const novoMes = mesNum === 1 ? 12 : mesNum - 1;
      const novoAno = mesNum === 1 ? anoNum - 1 : anoNum;
      setMesAtual(novoMes.toString().padStart(2, '0'));
      setAnoAtual(novoAno.toString());
    }
  };

  const getNomeMes = (mes: string) => {
    const meses = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    return meses[parseInt(mes) - 1] || 'Mês Inválido';
  };

  const hasDashboardData =
    dashboardData &&
    (dashboardData.despesaPorCategoria.length > 0 ||
      dashboardData.contasPorSaldo.length > 0 ||
      dashboardData.evolucaoDespesas.length > 0);

  if (userLoading || dashboardLoading || indicadoresLoading) {
    return (
      <div className="m-5">
        <LoadingSpinner />
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="m-5">
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
          <strong>Atenção: </strong> Usuário não identificado. Faça login para ver os dados.
        </div>
      </div>
    );
  }

  if (dashboardError || indicadoresError) {
    const errorMessage = dashboardError || indicadoresError;
    return (
      <div className="m-5">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <strong>Erro: </strong> {errorMessage}
        </div>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          Tentar Novamente
        </button>
      </div>
    );
  }

  return (
    <div className="m-4 sm:m-5">

      {/* Header responsivo */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-center">

        {/* Calendário */}
        <div className="bg-white rounded-lg shadow-md p-3 grid grid-cols-4 w-full h-20 gap-2">
          <div className="justify-self-center place-self-center">
            <CalendarDaysIcon className="h-8 w-8 text-gray-600" />
          </div>

          <button
            className="justify-self-center place-self-center cursor-pointer hover:bg-gray-100 rounded-full p-1 transition-colors"
            onClick={() => navegarMes('anterior')}
            disabled={dashboardLoading || indicadoresLoading}
          >
            <ArrowLeftCircleIcon className="h-8 w-8 text-gray-600 hover:text-gray-800" />
          </button>

          <div className="justify-self-center place-self-center text-slate-900 font-semibold">
            <h2 className="text-[clamp(14px,2vw,18px)] text-center">
              {getNomeMes(mesAtual)}
            </h2>
            <h2 className="text-[clamp(14px,2vw,18px)] text-center">{anoAtual}</h2>
          </div>

          <button
            className="justify-self-center place-self-center cursor-pointer hover:bg-gray-100 rounded-full p-1 transition-colors"
            onClick={() => navegarMes('proximo')}
            disabled={dashboardLoading || indicadoresLoading}
          >
            <ArrowRightCircleIcon className="h-8 w-8 text-gray-600 hover:text-gray-800" />
          </button>
        </div>

        {/* Usuário */}
        <div className="flex justify-end">
          <div className="flex items-center gap-2 rounded-full bg-[#0C1A2A] px-4 py-2 text-[clamp(12px,1.6vw,14px)] font-semibold text-white">
            <UserIcon className="text-white w-5" />
            <span className="truncate max-w-[150px] sm:max-w-[200px]">{userName}</span>
          </div>
        </div>
      </div>

      {/* Indicadores responsivos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 mt-6 gap-4">
        <Indicadores
          icon={<ArrowUpIcon className="w-6 h-6 text-green-600" />}
          title="Receitas"
          value={formatarValor(indicadores.totalReceitas)}
          valuePrefix="R$"
          titleClassName="text-green-600"
          valueClassName="text-green-600"
        />

        <Indicadores
          icon={<ArrowDownIcon className="w-6 h-6 text-red-600" />}
          title="Despesas"
          value={formatarValor(indicadores.totalDespesas)}
          valuePrefix="R$"
          titleClassName="text-red-600"
          valueClassName="text-red-600"
        />

        <Indicadores
          icon={<ScaleIcon className="w-6 h-6 text-slate-900" />}
          title="Balanço"
          value={formatarValor(indicadores.totalGeral)}
          valuePrefix="R$"
          titleClassName="text-slate-900"
          valueClassName="text-slate-900"
        />

        <Indicadores
          icon={<PresentationChartLineIcon className="w-6 h-6 text-slate-900" />}
          title="Investimentos"
          value={formatarValor(indicadores.totalInvestido)}
          valuePrefix="R$"
          titleClassName="text-slate-900"
          valueClassName="text-slate-900"
        />
      </div>

      {/* Gráficos responsivos */}
      {hasDashboardData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 mt-6 gap-6">

          {/* Pizza */}
          <div className="w-full">
            <GraficoPizza
              data={dashboardData.despesaPorCategoria}
              title="Despesa por Categoria"
              height={380}
            />
          </div>

          {/* Barras */}
          <div className="w-full">
            <GraficoBarra
              data={dashboardData.contasPorSaldo}
              title="Saldos por Conta"
              height={360}
              xAxisLabel="Contas"
              yAxisLabel="Saldo"
              ordenarPorSaldo={true}
            />
          </div>

          {/* Área - sempre largura total */}
          <div className="col-span-1 lg:col-span-2">
            <GraficoArea
              data={dashboardData.evolucaoDespesas}
              title="Evolução de Despesas"
              height={380}
              areaColor="#ef4444"
              xAxisLabel="Meses"
              yAxisLabel="Valor (R$)"
              gradient={true}
            />
          </div>

        </div>
      )}
    </div>
  );
}
