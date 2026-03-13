  import {CalendarDays,Circle,Target,TrendingUp,Edit,Trash2,ArrowUpCircle, ArrowDownCircle, Banknote, } from 'lucide-react';
  import { useParams, useNavigate } from 'react-router-dom';
  import { useInvestmentGroup } from '../hooks/useInvestmentGroup';
  import { formatCurrency, formatDate } from '../utils/formatters';
  import type { Investment } from '../@types/investment';
  import InvestmentIcon from '../assets/Investment.svg?react';
  
  function TransactionItem({ item }: { item: Investment }) {
    const isResgate = item._tipoOperacao === 'Resgate';
    const color = isResgate ? 'text-red-600' : 'text-green-600';
    const title = isResgate ? 'Resgate' : 'Investimento';
    
    const Icon = isResgate ? ArrowDownCircle : ArrowUpCircle;
  
    return (
      <div className="flex items-center justify-between p-4 bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center gap-4">
          <Icon size={32} className={color} />
          <div>
            <div className={`font-semibold ${color}`}>{title}</div>
            <div className="text-sm text-gray-500">
              {formatDate(item._dataInicio)}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className={`font-bold text-lg ${color}`}>
            {isResgate ? '-' : '+'}
            {formatCurrency(item._valor)}
          </span>
          <button className="p-2 text-gray-500 hover:text-blue-600 hover:bg-gray-100 rounded-full">
            <Edit size={18} />
          </button>
          <button className="p-2 text-gray-500 hover:text-red-600 hover:bg-gray-100 rounded-full">
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    );
  }
  
  export function InvestimentoDetailPage() {
    const { tipo } = useParams<{ tipo: string }>();
    const navigate = useNavigate();
    const { group, transactions, isLoading, error } = useInvestmentGroup(tipo);
  
    if (isLoading) {
      return (
        <div className="p-8 h-full flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#051634]"></div>
        </div>
      );
    }
  
    if (error || !group) {
      return (
        <div className="p-8 h-full flex items-center justify-center text-center">
          <div>
            <h2 className="text-xl font-semibold text-red-600">Erro</h2>
            <p className="text-gray-600 mt-2">{error || 'Investimento não encontrado.'}</p>
            <button
              onClick={() => navigate('/investimentos')}
              className="mt-4 bg-[#051634] text-white px-4 py-2 rounded-lg"
            >
              Voltar para Investimentos
            </button>
          </div>
        </div>
      );
    }
    
    const rendimentoPercentual = (group._rendimento || 0).toLocaleString('pt-BR');
    const rendimentoTexto = `${rendimentoPercentual}% ${group._tipoInvestimento.toLowerCase().includes('pré') ? 'a.a.' : 'do CDI'}`;
    
    const dataVencimento = group._dataVencimento === "__AGRUPADO__"
      ? "Vários Vencimentos"
      : formatDate(group._dataVencimento);
  
    return (
      <div className="p-4 sm:p-8 max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8 mt-6">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <InvestmentIcon className="h-8 w-8 text-[#0D3B66]" />
            {group._tipoInvestimento}
          </h1>
          <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200 flex items-center gap-3">
            <InvestmentIcon className="h-6 w-6 text-[#0D3B66]" />
            <div>
              <span className="text-sm text-gray-600">Valor Atual</span>
              <div className="font-bold text-xl text-green-700">
                {formatCurrency(group.valorAtual)}
              </div>
            </div>
          </div>
        </div>
  
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Banknote size={20} className="text-gray-500" />
                <div>
                  <span className="text-gray-500">Banco:</span>
                  <strong className="block text-gray-800">{group._idContaBancaria.banco}</strong>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Circle size={20} className="text-gray-500" />
                <div>
                  <span className="text-gray-500">Status:</span>
                  <strong className="block text-gray-800 capitalize">{group._status}</strong>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <CalendarDays size={20} className="text-gray-500" />
                <div>
                  <span className="text-gray-500">Data de Cadastro:</span>
                  <strong className="block text-gray-800">{formatDate(group._dataInicio)}</strong>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <CalendarDays size={20} className="text-gray-500" />
                <div>
                  <span className="text-gray-500">Data de Vencimento:</span>
                  <strong className="block text-gray-800">{dataVencimento}</strong>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              {group._idObjetivo && (
                <div className="flex items-center gap-3">
                  <Target size={20} className="text-gray-500" />
                  <div>
                    <span className="text-gray-500">Objetivo:</span>
                    <strong className="block text-gray-800">{group._idObjetivo.tituloObj}</strong>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-3">
                <TrendingUp size={20} className="text-gray-500" />
                <div>
                  <span className="text-gray-500">Rendimento:</span>
                  <strong className="block text-gray-800">{rendimentoTexto}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
  
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Aportes e Resgates
          </h2>
          <div className="space-y-4">
            {transactions.map((item) => (
              <TransactionItem key={item._id} item={item} />
            ))}
            {transactions.length === 0 && (
              <p className="text-gray-500 text-center py-4">
                Nenhuma transação encontrada para este grupo.
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }
  
  export default InvestimentoDetailPage;