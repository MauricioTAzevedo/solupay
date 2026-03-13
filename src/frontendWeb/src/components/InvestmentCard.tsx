import { Search, ArrowDownCircle } from 'lucide-react';
import type { Investment } from '../@types/investment';
import InvestmentIcon from '../assets/Investment.svg?react';
import { formatCurrency, formatDate } from '../utils/formatters';
import { Link } from 'react-router-dom';

interface InvestmentCardProps {
  investment: Investment;
  onOpenResgate: (investment: Investment) => void;
}

export function InvestmentCard({ investment, onOpenResgate }: InvestmentCardProps) {
  const rendimentoCalculado = investment.valorAtual - investment._valor;

  const dataVencimento = investment._dataVencimento === "__AGRUPADO__"
    ? "Vários Vencimentos"
    : formatDate(investment._dataVencimento);

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 flex flex-col justify-between hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div>
        <header className="flex items-center gap-4 mb-5">
          <InvestmentIcon className="h-8 w-8 text-[#0D3B66]" />
          <h3 className="font-bold text-xl text-gray-800 tracking-tight">{investment._tipoInvestimento}</h3>
        </header>
        <main className="space-y-3 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-gray-500">Valor Investido:</span>
            <span className="font-semibold text-gray-700">{formatCurrency(investment._valor)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-500">Rendimento:</span>
            <span className="font-semibold text-green-600">+{formatCurrency(rendimentoCalculado)}</span>
          </div>
          <div className="flex justify-between items-center border-t pt-3 mt-3">
            <span className="text-gray-600 font-bold">Valor Atual:</span>
            <span className="font-bold text-xl text-green-700">{formatCurrency(investment.valorAtual)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-500">Vencimento:</span>
            <span className="font-semibold text-gray-700">{dataVencimento}</span>
          </div>
        </main>
      </div>
      <footer className="flex justify-end items-center gap-2 mt-6 border-t pt-4">
        <Link
          to={`/investimentos/${encodeURIComponent(investment._tipoInvestimento)}`}
          className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-blue-600 transition-all"
          title="Ver Detalhes"
        >
          <Search size={20} />
        </Link>
        <button
          onClick={() => onOpenResgate(investment)}
          className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-red-600 transition-all"
          title="Resgatar"
        >
          <ArrowDownCircle size={20} />
        </button>
      </footer>
    </div>
  );
}