import {Users,CalendarDays,CreditCard,ArrowDownCircle,Search,Edit,Trash2,} from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import type { Grupo } from '../@types/grupo';
import { formatCurrency, formatDate, getValorNumerico } from '../utils/formatters';
import { Link } from 'react-router-dom';

const MOCK_CHART_DATA = [
  { name: 'Membro 1', value: 35, fill: '#16A34A' },
  { name: 'Membro 2', value: 40, fill: '#DC2626' },
  { name: 'Membro 3', value: 25, fill: '#071E31' },
];

interface GrupoCardProps {
  grupo: Grupo;
  onEditClick: (grupo: Grupo) => void;
  onDeleteClick: (grupo: Grupo) => void;
}

export function GrupoCard({ grupo, onEditClick, onDeleteClick }: GrupoCardProps) {
  const nome = grupo._nomeGrupo || "Grupo sem nome";
  const descricao = grupo._descricao || "Sem descrição.";
  const membrosCount = (grupo._membros || []).length;

  const valorExibido = getValorNumerico(grupo.valorRateio);

  const diaPagamento = grupo.diaPagamento || 10;
  const dataVencimento = grupo.dataVencimento ? formatDate(grupo.dataVencimento) : "10/12/2035";

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
      <header className="flex items-center gap-3 mb-4">
        <Users size={28} className="text-[#0D3B66]" />
        <h2 className="text-2xl font-bold text-gray-800">{nome}</h2>
      </header>

      <p className="text-gray-600 mb-6">{descricao}</p>

      <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm mb-6">
        <div className="flex items-center gap-2">
          <Users size={16} className="text-gray-500" />
          <span className="text-gray-500">Membros:</span>
          <strong className="text-gray-800">{membrosCount}</strong>
        </div>
        <div className="flex items-center gap-2">
          <CreditCard size={16} className="text-gray-500" />
          <span className="text-gray-500">Pagamento:</span>
          <strong className="text-gray-800">Dia {diaPagamento}</strong>
        </div>
        <div className="flex items-center gap-2">
          <ArrowDownCircle size={16} className="text-red-600" />
          <span className="text-gray-500">Despesa:</span>
          <strong className="text-red-600 font-bold">
            {formatCurrency(valorExibido)}
          </strong>
        </div>
        <div className="flex items-center gap-2">
          <CalendarDays size={16} className="text-gray-500" />
          <span className="text-gray-500">Vencimento:</span>
          <strong className="text-gray-800">
            {dataVencimento}
          </strong>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-800 mb-2">Contribuição:</h3>
        <div style={{ width: '100%', height: 200 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={MOCK_CHART_DATA}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                label={(props) => {
                  const { name, percent } = props;
                  return `${name} ${(Number(percent) ? Number(percent) * 100 : 0).toFixed(0)}%`;
                }}
              >
                {MOCK_CHART_DATA.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${value}%`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <footer className="flex justify-end items-center gap-2 mt-4 border-t pt-4">
        <Link
          to={`/grupos/${grupo._id}`}
          className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-blue-600 transition-all"
          title="Ver Detalhes"
        >
          <Search size={20} />
        </Link>
        <button
          onClick={() => onEditClick(grupo)}
          className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-all"
          title="Editar"
        >
          <Edit size={20} />
        </button>
        <button
          onClick={() => onDeleteClick(grupo)}
          className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-red-600 transition-all"
          title="Excluir"
        >
          <Trash2 size={20} />
        </button>
      </footer>
    </div>
  );
}