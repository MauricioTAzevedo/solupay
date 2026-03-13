import React, { useState } from 'react';
import { DocumentChartBarIcon } from '@heroicons/react/24/outline';
import type { TipoRelatorio } from '../@types/relatorios';
import { useRelatorios } from '../hooks/useRelatorios';
import { gerarPDF } from '../utils/pdfGenerator';
import { useAuthUser } from '../hooks/useAuthUser'; 

interface ModalRelatoriosProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
}

export const ModalRelatorios: React.FC<ModalRelatoriosProps> = ({
  isOpen,
  onClose,
  userId,
}) => {
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [relatorioSelecionado, setRelatorioSelecionado] = useState<TipoRelatorio | ''>('');

  const { loading, error, gerarRelatorio, limparError } = useRelatorios();
  const { userName } = useAuthUser(); 

  const handleGerarRelatorio = async () => {
    if (!dataInicio || !dataFim || !relatorioSelecionado) {
      alert('Por favor, preencha todas as informações: período e tipo de relatório');
      return;
    }

    if (new Date(dataInicio) > new Date(dataFim)) {
      alert('A data de início não pode ser maior que a data de fim');
      return;
    }

    try {
      const dados = await gerarRelatorio({
        dataInicio,
        dataFim,
        tipoRelatorio: relatorioSelecionado as TipoRelatorio,
        userId,
      });

      await gerarPDF(dados, relatorioSelecionado as TipoRelatorio, dataInicio, dataFim, userName || 'Usuário');

      alert('Relatório gerado com sucesso!');
      handleClose();

    } catch (err) {
      // Error já é tratado no hook
    }
  };

  const handleClose = () => {
    if (!loading) {
      limparError();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4" onClick={handleClose}>
      <div className="w-full max-w-[400px] rounded-xl border border-slate-200 bg-white p-4 shadow-xl" onClick={(e) => e.stopPropagation()}>

        {/* Cabeçalho com Ícone */}
        <div className="flex items-center gap-2 mb-4">
          <div className="grid h-10 w-10 place-items-center rounded-[8px] border" style={{ background: '#0C1A2A', color: '#FFFFFF' }}>
            <DocumentChartBarIcon className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Gerar Relatório</h2>
          </div>
        </div>

        <div className='mb-4'>
          <p className="text-sm text-gray-600 mt-1">Selecione o período e tipo de relatório</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Período */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Período
          </label>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <input
                type="date"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                disabled={loading}
              />
              <span className="text-xs text-gray-500 mt-1 block">Data Início</span>
            </div>
            <div>
              <input
                type="date"
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                disabled={loading}
              />
              <span className="text-xs text-gray-500 mt-1 block">Data Fim</span>
            </div>
          </div>
        </div>

        {/* Tipo de Relatório */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tipo de Relatório
          </label>
          <select
            value={relatorioSelecionado}
            onChange={(e) => setRelatorioSelecionado(e.target.value as TipoRelatorio)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
            disabled={loading}
          >
            <option value="">Selecione um relatório</option>
            <option value="fluxo-caixa">Fluxo de Caixa</option>
            <option value="patrimonio-liquido">Patrimônio Líquido</option>
            <option value="progresso-objetivos">Progresso de Objetivos</option>
          </select>
        </div>

        {/* Botões de Ação */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            onClick={handleClose}
            disabled={loading}
            className="h-10 rounded-md border bg-white text-[15px] font-medium hover:bg-slate-50 disabled:opacity-50"
            style={{ borderColor: '#0C1A2A', color: '#0C1A2A' }}
          >
            Cancelar
          </button>
          <button
            onClick={handleGerarRelatorio}
            disabled={loading}
            className="h-10 rounded-md border text-[15px] font-medium text-white hover:brightness-110 disabled:opacity-50 flex items-center justify-center"
            style={{ backgroundColor: '#0C1A2A', borderColor: '#0C1A2A' }}
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Gerando...
              </>
            ) : (
              'Gerar Relatório'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};