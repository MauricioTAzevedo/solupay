import { useState, useEffect } from 'react';
import { Users, Trash, Loader2 } from 'lucide-react';
import type { Grupo } from '../@types/grupo';

interface DeletarGrupoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (id: string) => Promise<void>;
  grupo: Grupo | null;
}

export function DeletarGrupoModal({ isOpen, onClose, onConfirm, grupo }: DeletarGrupoModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!grupo) return;

    setLoading(true);
    setError(null);
    try {
      await onConfirm(grupo._id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao deletar grupo.');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) {
      setLoading(false);
      setError(null);
    }
  }, [isOpen]);

  if (!isOpen || !grupo) return null;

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
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#071E31] text-white">
                <Users size={24} />
              </span>
              <h2 className="text-xl font-bold text-[#071E31]">
                {grupo._nomeGrupo || "Deletar Grupo"}
              </h2>
            </div>
            <span className="p-2 rounded-full border border-gray-300 text-gray-500">
              <Trash size={20} />
            </span>
          </div>

          <div className="my-8 text-center">
            <p className="text-lg text-gray-700">
              Tem certeza que deseja deletar o grupo?
            </p>
          </div>

          {error && (
            <div className="mb-4 text-sm text-red-600 bg-red-50 p-3 rounded-md text-center">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 mt-6">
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
              className="px-6 py-2.5 rounded-md bg-red-600 text-white font-semibold hover:bg-red-700 flex items-center justify-center min-w-[110px] disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" /> : 'Deletar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}