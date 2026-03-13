import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {Users,Calendar,Info,CheckCircle,ArrowDownCircle,CalendarDays,ArrowUpCircle,Edit,Trash2,Loader2,Plus,} from 'lucide-react';
import { fetchGrupoById } from '../services/api';
import type { Grupo } from '../@types/grupo';
import { formatCurrency, formatDate, getValorNumerico } from '../utils/formatters';

const mockMembrosContribuicoes = [
  { id: 1, nome: 'Membro 1', valor: 350, status: 'pago' },
  { id: 2, nome: 'Membro 2', valor: 250, status: 'pago' },
  { id: 3, nome: 'Membro 1', valor: 400, status: 'pago' },
];

const totalAcumulado = mockMembrosContribuicoes.reduce((acc, membro) => acc + membro.valor, 0);

export default function GrupoDetalhesPage() {
  const { id } = useParams<{ id: string }>();
  const [grupo, setGrupo] = useState<Grupo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError("ID do grupo não fornecido.");
      setLoading(false);
      return;
    }

    const carregarGrupo = async () => {
      try {
        setLoading(true);
        const data = await fetchGrupoById(id);
        setGrupo(data);
        setError(null);
      } catch (err) {
        console.error("Erro ao buscar grupo:", err);
        setError(err instanceof Error ? err.message : "Erro ao carregar dados do grupo.");
      } finally {
        setLoading(false);
      }
    };

    carregarGrupo();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full p-8">
        <Loader2 className="h-12 w-12 animate-spin text-[#0D3B66]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center text-red-600 bg-red-50 rounded-lg">
        <p><strong>Erro:</strong> {error}</p>
        <Link to="/grupos" className="text-blue-600 hover:underline mt-4 inline-block">
          Voltar para a lista de grupos
        </Link>
      </div>
    );
  }

  if (!grupo) {
    return (
      <div className="p-8 text-center text-gray-700">
        <p>Grupo não encontrado.</p>
        <Link to="/grupos" className="text-blue-600 hover:underline mt-4 inline-block">
          Voltar para a lista de grupos
        </Link>
      </div>
    );
  }

  const nomeGrupo = grupo._nomeGrupo || "Grupo sem nome";
  const descricao = grupo._descricao || "Sem descrição.";
  const dataCriacao = grupo._dataCriacao ? formatDate(grupo._dataCriacao) : "10/12/2035";
  const membrosCount = grupo._membros?.length || 0;
  const despesaValor = getValorNumerico(grupo.valorRateio) || 20000;
  const diaPagamento = grupo.diaPagamento || 10;
  const dataVencimento = grupo.dataVencimento ? formatDate(grupo.dataVencimento) : "10/12/2035";

  return (
    <div className="p-4 sm:p-8 h-full bg-gray-50/50">
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <Users size={28} className="text-[#0D3B66]" />
            <h1 className="text-2xl font-bold text-gray-800">{nomeGrupo}</h1>
          </div>

          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-200 text-right">
            <span className="text-sm text-gray-500 block">Total Acumulado:</span>
            <span className="text-2xl font-bold text-gray-800">
              {formatCurrency(totalAcumulado)}
            </span>
          </div>
        </header>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Info size={18} className="text-gray-500" />
                <span className="text-sm text-gray-500">Descrição:</span>
                <p className="text-sm text-gray-800 font-medium">{descricao}</p>
              </div>
              <div className="flex items-center gap-3">
                <Calendar size={18} className="text-gray-500" />
                <span className="text-sm text-gray-500">Data de Criação:</span>
                <p className="text-sm text-gray-800 font-medium">{dataCriacao}</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle size={18} className="text-gray-500" />
                <span className="text-sm text-gray-500">Status:</span>
                <p className="text-sm text-gray-800 font-medium">Ativa</p>
              </div>
              <div className="flex items-center gap-3">
                <Users size={18} className="text-gray-500" />
                <span className="text-sm text-gray-500">Membros:</span>
                <p className="text-sm text-gray-800 font-medium">{membrosCount}</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <ArrowDownCircle size={18} className="text-red-600" />
                <span className="text-sm text-gray-500">Despesa:</span>
                <p className="text-sm text-red-600 font-bold">{formatCurrency(despesaValor)}</p>
              </div>
              <div className="flex items-center gap-3">
                <CalendarDays size={18} className="text-gray-500" />
                <span className="text-sm text-gray-500">Data de Pagamento:</span>
                <p className="text-sm text-gray-800 font-medium">Dia {diaPagamento}</p>
              </div>
              <div className="flex items-center gap-3">
                <CalendarDays size={18} className="text-gray-500" />
                <span className="text-sm text-gray-500">Data de Vencimento:</span>
                <p className="text-sm text-gray-800 font-medium">{dataVencimento}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {mockMembrosContribuicoes.map((membro) => {
            const isPago = membro.status === 'pago';
            const Icon = isPago ? ArrowUpCircle : ArrowDownCircle;
            const color = isPago ? 'text-green-600' : 'text-red-600';

            return (
              <div
                key={membro.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg bg-white shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <span className={`p-2 rounded-full bg-gray-100 ${color}`}>
                    <Icon size={22} />
                  </span>
                  <div>
                    <span className={`font-semibold ${color}`}>{membro.nome}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`font-bold text-lg ${color}`}>
                    {formatCurrency(membro.valor)}
                  </span>
                  <button className="p-2 text-gray-500 hover:text-blue-600" title="Editar">
                    <Edit size={18} />
                  </button>
                  <button className="p-2 text-gray-500 hover:text-red-600" title="Excluir">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <button className="fixed bottom-8 right-8 z-40 bg-[#051634] text-white p-4 rounded-full shadow-lg hover:bg-opacity-90 transition-all" title="Adicionar Contribuição">
          <Plus size={28} />
        </button>
      </div>
    </div>
  );
}