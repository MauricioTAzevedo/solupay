import { useState } from 'react';
import { User } from 'lucide-react';
import { InvestmentCard } from '../components/InvestmentCard';
import InvestmentsIcon from '../assets/Investment.svg';
import { useInvestments } from '../hooks/useInvestments';
import { useAuthUser } from '../hooks/useAuthUser';
import { ResgateModal } from '../components/ResgateModal';
import { resgatarInvestimento } from '../services/api';
import type { Investment } from '../@types/investment';

export function InvestimentosPage() {
  const { userName, loading: authLoading } = useAuthUser();
  const { investments, isLoading, error, mutate } = useInvestments();
  const totalValue = investments.reduce((sum, inv) => sum + inv.valorAtual, 0);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedInvestment, setSelectedInvestment] = useState<Investment | null>(null);

  const handleOpenResgate = (investment: Investment) => {
    setSelectedInvestment(investment);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedInvestment(null);
  };

  const handleSubmitResgate = async (valor: number, contaId: string) => {
    if (!selectedInvestment || !selectedInvestment._originalId) {
      throw new Error("Investimento não selecionado ou ID original faltando.");
    }
    
    await resgatarInvestimento(selectedInvestment._originalId, {
      valorResgate: valor,
      _idContaBancaria: contaId,
    });

    handleCloseModal();
    mutate();
    alert('Resgate realizado com sucesso!');
  };

  const pageIsLoading = isLoading || authLoading;

  if (pageIsLoading) {
    return (
      <div className="p-4 sm:p-8 h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#051634] mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando investimentos...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 sm:p-8 h-full flex items-center justify-center">
        <div className="text-center bg-red-50 p-6 rounded-lg border border-red-200 max-w-md">
          <div className="text-red-500 text-lg font-semibold">Erro</div>
          <p className="text-red-700 mt-2">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 bg-[#051634] text-white px-4 py-2 rounded-lg hover:bg-opacity-90 transition-opacity"
          >
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <ResgateModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        onSubmit={handleSubmitResgate}
        investment={selectedInvestment ? {
          _tipoInvestimento: selectedInvestment._tipoInvestimento,
          valorAtual: selectedInvestment.valorAtual
        } : null}
      />

      <div className="p-4 sm:p-8 h-full">
        <div className="max-w-7xl mx-auto h-full flex flex-col">
          
          <header className="flex justify-between items-center mb-8 mt-8">
            <div className="flex items-center bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center gap-3">
                <img 
                  src={InvestmentsIcon} 
                  alt="Investimentos" 
                  className="h-8 w-8 text-gray-700" 
                />
                <div className="flex flex-col leading-tight">
                  <span className="text-gray-600 font-medium text-base">
                    Investimentos
                  </span>
                  <span className="font-bold text-gray-800 text-lg">
                    {new Intl.NumberFormat('pt-BR', { 
                      style: 'currency', 
                      currency: 'BRL' 
                    }).format(totalValue)}
                  </span>
                </div>
              </div>
            </div>
            
            <button className="flex items-center gap-3 bg-[#051634] text-white py-2.5 px-5 rounded-full shadow-md hover:bg-opacity-90 transition-opacity">
              <User size={22} />
              <span className="font-semibold whitespace-nowrap">
                {userName || 'Usuário'}
              </span>
            </button>
          </header>

          <div className="flex-1 flex items-center justify-center">
            {investments.length > 0 ? (
              <div className="w-full">
                <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-200 scrollbar-thumb-rounded-full">
                  {investments.map(investment => (
                    <div 
                      key={investment._id} 
                      className="flex-shrink-0 w-full sm:w-[48%] xl:w-[32%]"
                    >
                      <InvestmentCard 
                        investment={investment} 
                        onOpenResgate={handleOpenResgate} 
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="w-full text-center py-16 px-6 bg-white rounded-lg border border-gray-200">
                <h3 className="text-xl font-semibold text-gray-800">
                  Você ainda não tem investimentos
                </h3>
                <p className="text-gray-500 mt-2 max-w-md mx-auto">
                  Quando você começar a investir, seus ativos aparecerão aqui.
                </p>
                <button className="mt-6 bg-[#051634] text-white px-6 py-3 rounded-lg hover:bg-opacity-90 transition-opacity font-medium">
                  Começar a Investir
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}