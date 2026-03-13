import { useState } from 'react';
import { X, Banknote, Loader2 } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { useContas } from '../hooks/useContas';

interface ResgateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (valor: number, contaId: string) => Promise<void>;
  investment: {
    _tipoInvestimento: string;
    valorAtual: number;
  } | null;
}

export function ResgateModal({ isOpen, onClose, onSubmit, investment }: ResgateModalProps) {
  const [valor, setValor] = useState('');
  const [contaId, setContaId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { contas, isLoading: loadingContas } = useContas();

  const handleValorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let v = e.target.value.replace(/\D/g, '');
    if (v === '') {
      setValor('');
      return;
    }
    v = (parseInt(v, 10) / 100).toFixed(2);
    setValor(v);
  };

  const getValorFormatado = () => {
    if (valor === '') return '0,00';
    return parseFloat(valor).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const valorNumerico = parseFloat(valor);

    if (!valorNumerico || valorNumerico <= 0) {
      setError('O valor deve ser maior que zero.');
      setLoading(false);
      return;
    }
    if (valorNumerico > (investment?.valorAtual || 0)) {
      setError('O valor do resgate não pode ser maior que o valor atual.');
      setLoading(false);
      return;
    }
    if (!contaId) {
      setError('Selecione uma conta para depositar o valor.');
      setLoading(false);
      return;
    }

    try {
      await onSubmit(valorNumerico, contaId);
      setValor('');
      setContaId('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !investment) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 m-4"
      >
        <form onSubmit={handleSubmit}>
          <div className="flex justify-between items-center pb-4 border-b">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <Banknote className="text-gray-500" />
              {investment._tipoInvestimento}
            </h3>
            <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X size={24} />
            </button>
          </div>

          <div className="py-6 space-y-4">
            <div className="flex justify-between items-baseline">
              <span className="text-gray-600">Valor Atual:</span>
              <span className="text-2xl font-bold text-green-600">
                {formatCurrency(investment.valorAtual)}
              </span>
            </div>

            <div>
              <label htmlFor="valor" className="block text-sm font-medium text-gray-700 mb-1">
                Valor do Resgate:
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">R$</span>
                <input
                  type="text"
                  id="valor"
                  value={getValorFormatado()}
                  onChange={handleValorChange}
                  className="w-full border border-gray-300 rounded-md p-3 pl-10 text-right text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0,00"
                />
              </div>
            </div>

            <div>
              <label htmlFor="conta" className="block text-sm font-medium text-gray-700 mb-1">
                Depositar na conta:
              </label>
              <select
                id="conta"
                value={contaId}
                onChange={(e) => setContaId(e.target.value)}
                className="w-full border border-gray-300 rounded-md p-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={loadingContas}
              >
                <option value="">
                  {loadingContas ? 'Carregando contas...' : 'Selecione uma conta'}
                </option>
                {contas.map((conta) => (
                  <option key={conta._id} value={conta._id}>
                    {conta.banco} - Saldo: {formatCurrency(conta.saldo)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md mb-4">
              {error}
            </div>
          )}

          <div className="pt-4 border-t text-center">
            <p className="text-sm text-gray-600 mb-4">Tem certeza que deseja resgatar esse valor?</p>
            <div className="flex justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-6 py-3 rounded-md bg-white border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 rounded-md bg-red-600 text-white font-semibold hover:bg-red-700 flex items-center justify-center min-w-[120px]"
              >
                {loading ? <Loader2 className="animate-spin" /> : 'Resgatar'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}