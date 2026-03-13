import { useState, useEffect } from 'react';
import { X, Edit, Loader2 } from 'lucide-react';
import type { Grupo } from '../@types/grupo';
import { getValorNumerico } from '../utils/formatters';

export interface UpdateGrupoData {
  _nomeGrupo?: string;
  _descricao?: string;
  valorRateio?: number;
  diaPagamento?: number;
  dataVencimento?: string | null;
}

interface EditarGrupoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (id: string, data: UpdateGrupoData) => Promise<void>;
  grupo: Grupo | null;
}

export function EditarGrupoModal({ isOpen, onClose, onSubmit, grupo }: EditarGrupoModalProps) {
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [valorRateio, setValorRateio] = useState('');
  const [diaPagamento, setDiaPagamento] = useState<number | ''>(10);
  const [dataVencimento, setDataVencimento] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && grupo) {
      setTitulo(grupo._nomeGrupo || '');
      setDescricao(grupo._descricao || '');
      
      const valorNum = getValorNumerico(grupo.valorRateio);
      setValorRateio(valorNum.toString()); 

      setDiaPagamento(grupo.diaPagamento || 10);
      
      if (grupo.dataVencimento) {
        try {
          const date = new Date(grupo.dataVencimento);
          setDataVencimento(date.toISOString().split('T')[0]);
        } catch (e) {
          console.error("Data de vencimento inválida:", grupo.dataVencimento, e);
          setDataVencimento('');
        }
      } else {
        setDataVencimento('');
      }

      setError(null);
      setLoading(false);
    } else if (!isOpen) {
      setTitulo('');
      setDescricao('');
      setValorRateio('');
      setDiaPagamento(10);
      setDataVencimento('');
      setError(null);
      setLoading(false);
    }
  }, [isOpen, grupo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!grupo) {
      setError('Nenhum grupo selecionado para editar.');
      return;
    }

    if (!titulo.trim()) {
      setError('O título do grupo é obrigatório.');
      return;
    }

    const valorLimpo = valorRateio.replace(',', '.');
    const valorNumerico = parseFloat(valorLimpo) || 0;

    const updateData: UpdateGrupoData = {
      _nomeGrupo: titulo,
      _descricao: descricao,
      valorRateio: valorNumerico,
      diaPagamento: Number(diaPagamento) || 10,
      dataVencimento: dataVencimento || null,
    };

    setLoading(true);
    try {
      await onSubmit(grupo._id, updateData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao editar grupo.');
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-lg shadow-xl w-full max-w-lg p-6 m-4"
      >
        <form onSubmit={handleSubmit}>
          <div className="flex items-center gap-3 mb-6 pb-4 border-b">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-[#071E31] text-white">
              <Edit size={20} />
            </span>
            <h2 className="text-xl font-bold text-[#071E31]">Editar Grupo</h2>
            <button
              type="button"
              onClick={onClose}
              className="ml-auto text-gray-400 hover:text-gray-600"
              aria-label="Fechar modal"
            >
              <X size={24} />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="edit-titulo" className="block text-sm font-medium text-gray-700 mb-1">
                Título:
              </label>
              <input
                type="text"
                id="edit-titulo"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0b2a45]"
                placeholder="Ex: Objetivo A"
                required
              />
            </div>

            <div>
              <label htmlFor="edit-descricao" className="block text-sm font-medium text-gray-700 mb-1">
                Descrição:
              </label>
              <textarea
                id="edit-descricao"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                rows={3}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0b2a45]"
                placeholder="Digite aqui"
              />
            </div>

            <div>
              <label htmlFor="edit-valorRateio" className="block text-sm font-medium text-gray-700 mb-1">
                Valor Rateio:
              </label>
              <input
                type="text"
                inputMode="decimal"
                id="edit-valorRateio"
                value={valorRateio}
                onChange={(e) => setValorRateio(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0b2a45]"
                placeholder="Digite aqui"
              />
            </div>

            <div>
              <label htmlFor="edit-diaPagamento" className="block text-sm font-medium text-gray-700 mb-1">
                Data Pagamento:
              </label>
              <select
                id="edit-diaPagamento"
                value={diaPagamento}
                onChange={(e) => setDiaPagamento(Number(e.target.value) || '')}
                className="w-full border border-gray-300 rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-[#0b2a45]"
              >
                {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
                  <option key={day} value={day}>Dia {day}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="edit-dataVencimento" className="block text-sm font-medium text-gray-700 mb-1">
                Data Vencimento:
              </label>
              <input
                type="date"
                id="edit-dataVencimento"
                value={dataVencimento}
                onChange={(e) => setDataVencimento(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0b2a45]"
              />
            </div>
          </div>

          {error && (
            <div className="mt-4 text-sm text-red-600 bg-red-50 p-3 rounded-md">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-6 py-2.5 rounded-md bg-white border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-md bg-[#071E31] text-white font-semibold hover:bg-[#0b2a45] flex items-center justify-center min-w-[110px] disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" /> : 'Editar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}