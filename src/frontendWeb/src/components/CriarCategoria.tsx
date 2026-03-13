import React, { useState } from 'react';
import { X } from 'lucide-react';

interface ModalCategoriaProps {
  isOpen: boolean;
  onClose: () => void;
  onCategoriaCriada: (categoria: { nomeCategoria: string; tipoCategoria: string }) => void;
  loading?: boolean;
}

const ModalCategoria: React.FC<ModalCategoriaProps> = ({
  isOpen,
  onClose,
  onCategoriaCriada,
  loading = false,
}) => {
  const [nomeCategoria, setNomeCategoria] = useState('');
  const [tipoCategoria, setTipoCategoria] = useState('');

  // Lista completa de tipos de categoria
  const tiposCategoria = [
    { value: 'Despesa', label: '💰 Despesa' },
    { value: 'Receita', label: '💵 Receita' },
    { value: 'Investimento', label: '📈 Investimento' },
    { value: 'Alimentação', label: '🍕 Alimentação' },
    { value: 'Transporte', label: '🚗 Transporte' },
    { value: 'Moradia', label: '🏠 Moradia' },
    { value: 'Saúde', label: '🏥 Saúde' },
    { value: 'Educação', label: '📚 Educação' },
    { value: 'Lazer', label: '🎮 Lazer' },
    { value: 'Vestuário', label: '👕 Vestuário' },
    { value: 'Serviços', label: '🔧 Serviços' },
    { value: 'Doação', label: '🤝 Doação' },
    { value: 'Impostos', label: '🏛️ Impostos' },
    { value: 'Outros', label: '📦 Outros' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!nomeCategoria.trim() || !tipoCategoria.trim()) {
      alert('Por favor, preencha todos os campos');
      return;
    }

    console.log('📤 Enviando categoria:', { nomeCategoria, tipoCategoria });

    onCategoriaCriada({
      nomeCategoria: nomeCategoria.trim(),
      tipoCategoria: tipoCategoria.trim(),
    });

    // Limpa o formulário
    setNomeCategoria('');
    setTipoCategoria('');
  };

  const handleClose = () => {
    setNomeCategoria('');
    setTipoCategoria('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 backdrop-blur-sm  bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center bg-[#051634] p-6 border-b">
          <h2 className="text-xl font-semibold text-white">Adicionar Categoria</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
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
              {tiposCategoria.map((tipo) => (
                <option key={tipo.value} value={tipo.value}>
                  {tipo.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              Escolha o tipo que melhor se encaixa na sua categoria
            </p>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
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
              className="px-4 py-2 bg-[#051634] text-white rounded-lg hover:bg-[#0a2a5a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Criando...' : 'Criar Categoria'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalCategoria;