import { useState, useEffect } from 'react';
import { X, Plus, Loader2 } from 'lucide-react';
import { getCurrentUser } from '../services/auth';

interface CriarGrupoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { _nomeGrupo: string; _descricao: string; _membros: string[]; _permissoes: { admin: string }; valorRateio: number }) => Promise<void>;
}

export function CriarGrupoModal({ isOpen, onClose, onSubmit }: CriarGrupoModalProps) {
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [membrosInput, setMembrosInput] = useState('');
  const [valorRateio, setValorRateio] = useState(''); 
  const [diaPagamento, setDiaPagamento] = useState<number | ''>(10);
  const [dataVencimento, setDataVencimento] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setTitulo('');
      setDescricao('');
      setMembrosInput('');
      setValorRateio('');
      setDiaPagamento(10);
      setDataVencimento('');
      setError(null);
      setLoading(false);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!titulo.trim()) {
      setError('O título do grupo é obrigatório.');
      return;
    }

    const currentUser = getCurrentUser();
    if (!currentUser || !currentUser._id) {
        setError('Não foi possível identificar o usuário criador.');
        return;
    }
    const adminId = currentUser._id;

    const membrosArray = membrosInput.split(',')
                           .map(m => m.trim())
                           .filter(m => m !== '');

    if (!membrosArray.includes(adminId) && !membrosArray.includes(currentUser.email)) {
        membrosArray.push(adminId);
    }

    if (membrosArray.length < 1) {
      setError('Adicione pelo menos um membro (além de você).');
    }
    const valorLimpo = valorRateio.replace(/[^\d]/g, ''); 
    const valorNumerico = parseInt(valorLimpo, 10) || 0;


    setLoading(true);
    try {
      await onSubmit({
        _nomeGrupo: titulo,
        _descricao: descricao,
        _membros: membrosArray,
        _permissoes: { admin: adminId },
        valorRateio: valorNumerico, 
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar grupo.');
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
              <Plus size={20} />
            </span>
            <h2 className="text-xl font-bold text-[#071E31]">Criar Grupo</h2>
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
              <label htmlFor="titulo" className="block text-sm font-medium text-gray-700 mb-1">
                Título:
              </label>
              <input
                type="text"
                id="titulo"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0b2a45]"
                placeholder="Ex: Grupo do Consórcio"
                required
              />
            </div>

            <div>
              <label htmlFor="descricao" className="block text-sm font-medium text-gray-700 mb-1">
                Descrição:
              </label>
              <textarea
                id="descricao"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                rows={3}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0b2a45]"
                placeholder="Digite aqui uma breve descrição do grupo"
              />
            </div>

            <div>
              <label htmlFor="membros" className="block text-sm font-medium text-gray-700 mb-1">
                Membros (separados por vírgula):
              </label>
              <input
                type="text"
                id="membros"
                value={membrosInput}
                onChange={(e) => setMembrosInput(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0b2a45]"
                placeholder="email1@example.com, email2@example.com"
              />
              {membrosInput.includes('@') && (
                <div className="mt-1 p-2 border border-gray-200 rounded-md bg-gray-50 text-sm text-gray-600">
                  <span className="inline-block h-3 w-3 rounded-full bg-[#071E31] mr-2"></span>
                  {membrosInput.split(',').pop()?.trim()}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="valorRateio" className="block text-sm font-medium text-gray-700 mb-1">
                Valor Rateio (Opcional):
              </label>
              <input
                type="text"
                id="valorRateio"
                value={valorRateio}
                onChange={(e) => setValorRateio(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0b2a45]"
                placeholder="Digite aqui o valor total a ser rateado"
              />
            </div>

            <div>
              <label htmlFor="diaPagamento" className="block text-sm font-medium text-gray-700 mb-1">
                Data Pagamento (Dia do mês):
              </label>
              <select
                id="diaPagamento"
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
              <label htmlFor="dataVencimento" className="block text-sm font-medium text-gray-700 mb-1">
                Data Vencimento (Opcional):
              </label>
              <input
                type="date"
                id="dataVencimento"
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
              {loading ? <Loader2 className="animate-spin" /> : 'Adicionar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}