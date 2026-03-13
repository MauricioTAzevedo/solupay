import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { Categoria } from '../hooks/useCategoria';

interface ModalEditarCategoriaProps {
  isOpen: boolean;
  onClose: () => void;
  onCategoriaEditada: (id: string, categoriaData: Partial<Categoria>) => void;
  categoria: Categoria | null;
  loading?: boolean;
}

const ModalEditarCategoria: React.FC<ModalEditarCategoriaProps> = ({
  isOpen,
  onClose,
  onCategoriaEditada,
  categoria,
  loading = false,
}) => {
  const [nomeCategoria, setNomeCategoria] = useState('');
  const [tipoCategoria, setTipoCategoria] = useState('');

  // Preenche o formulário quando a categoria muda
  useEffect(() => {
    if (categoria) {
      setNomeCategoria(categoria.nomeCategoria);
      setTipoCategoria(categoria.tipoCategoria);
    }
  }, [categoria]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!nomeCategoria.trim() || !tipoCategoria.trim() || !categoria?._id) {
      alert('Por favor, preencha todos os campos');
      return;
    }

    console.log('📤 Enviando edição:', { 
      id: categoria._id, 
      nomeCategoria, 
      tipoCategoria 
    });

    onCategoriaEditada(categoria._id, {
      nomeCategoria: nomeCategoria.trim(),
      tipoCategoria: tipoCategoria.trim(),
    });
  };

  const handleClose = () => {
    onClose();
  };

  if (!isOpen || !categoria) return null;

  return (
    <div className="fixed inset-0 backdrop-blur-sm bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b bg-[#051634]">
          <h2 className="text-xl font-semibold text-white">Editar Categoria</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nome da Categoria *
            </label>
            <input
              type="text"
              value={nomeCategoria}
              onChange={(e) => setNomeCategoria(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ex: Internet, Alimentação, Transporte..."
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tipo da Categoria *
            </label>
            <select
              value={tipoCategoria}
              onChange={(e) => setTipoCategoria(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
              disabled={loading}
            >
              <option value="">Selecione um tipo</option>
              <option value="Despesa">Despesa</option>
              <option value="Receita">Receita</option>
              <option value="Investimento">Investimento</option>
              <option value="Alimentação">Alimentação</option>
              <option value="Transporte">Transporte</option>
              <option value="Moradia">Moradia</option>
              <option value="Saúde">Saúde</option>
              <option value="Educação">Educação</option>
              <option value="Lazer">Lazer</option>
              <option value="Serviços">Serviços</option>
              <option value="Vestuário">Vestuário</option>
              <option value="Doação">Doação</option>
              <option value="Impostos">Impostos</option>
              <option value="Outros">Outros</option>
            </select>
          </div>

          {/* Info da categoria sendo editada */}
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              Editando: <strong>{categoria.nomeCategoria}</strong>
            </p>
            <p className="text-sm text-gray-600">
              Tipo atual: <strong>{categoria.tipoCategoria}</strong>
            </p>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !nomeCategoria.trim() || !tipoCategoria}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalEditarCategoria;