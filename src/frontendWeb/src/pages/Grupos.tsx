import { useState } from 'react';
import { User, Users, Plus, Loader2 } from 'lucide-react';
import type { Grupo } from '../@types/grupo';
import { useAuthUser } from '../hooks/useAuthUser';
import { useGrupos } from '../hooks/useGrupos';
import { GrupoCard } from '../components/GrupoCard';
import { CriarGrupoModal } from '../components/CriarGrupoModal';
import { criarGrupo, atualizarGrupo, deletarGrupo } from '../services/api';
import { EditarGrupoModal, type UpdateGrupoData } from '../components/EditarGrupoModal';
import { DeletarGrupoModal } from '../components/DeletarGrupoModal';

interface CriarGrupoData {
  _nomeGrupo: string;
  _descricao: string;
  _membros: string[];
  _permissoes: {
    admin: string;
  };
  valorRateio: number;
}

export default function Grupos() {
  const { userName, loading: userLoading } = useAuthUser();
  const { grupos, isLoading, error, mutate } = useGrupos();

  const [criarModalOpen, setCriarModalOpen] = useState(false);
  
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedGrupo, setSelectedGrupo] = useState<Grupo | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  const handleOpenCriarModal = () => {
    setCriarModalOpen(true);
  };
  const handleCloseCriarModal = () => {
    setCriarModalOpen(false);
  };
  const handleSubmitCriarGrupo = async (grupoData: CriarGrupoData) => {
    try {
      await criarGrupo(grupoData);
      handleCloseCriarModal();
      mutate();
      alert('Grupo criado com sucesso!');
    } catch (err) {
      console.error("Erro ao submeter criação de grupo:", err);
      throw err;
    }
  };

  const handleOpenEditModal = (grupo: Grupo) => {
    setSelectedGrupo(grupo);
    setIsEditModalOpen(true);
  };
  const handleCloseEditModal = () => {
    setSelectedGrupo(null);
    setIsEditModalOpen(false);
  };
  const handleSubmitEditGrupo = async (id: string, data: UpdateGrupoData) => {
    try {
      await atualizarGrupo(id, data);
      handleCloseEditModal();
      mutate();
      alert('Grupo atualizado com sucesso!');
    } catch (err) {
      console.error("Erro ao submeter edição de grupo:", err);
      throw err;
    }
  };

  const handleOpenDeleteModal = (grupo: Grupo) => {
    setSelectedGrupo(grupo);
    setIsDeleteModalOpen(true);
  };

  const handleCloseDeleteModal = () => {
    setSelectedGrupo(null);
    setIsDeleteModalOpen(false);
  };

  const handleSubmitDeleteGrupo = async (id: string) => {
    try {
      await deletarGrupo(id);
      handleCloseDeleteModal();
      mutate();
      alert('Grupo deletado com sucesso!');
    } catch (err) {
      console.error("Erro ao deletar grupo:", err);
      throw err;
    }
  };

  const pageIsLoading = userLoading || isLoading;

  return (
    <>
      <CriarGrupoModal
        isOpen={criarModalOpen}
        onClose={handleCloseCriarModal}
        onSubmit={handleSubmitCriarGrupo}
      />

      <EditarGrupoModal
        isOpen={isEditModalOpen}
        onClose={handleCloseEditModal}
        onSubmit={handleSubmitEditGrupo}
        grupo={selectedGrupo}
      />

      <DeletarGrupoModal
        isOpen={isDeleteModalOpen}
        onClose={handleCloseDeleteModal}
        onConfirm={handleSubmitDeleteGrupo}
        grupo={selectedGrupo}
      />

      <div className="p-4 sm:p-8 h-full">
        <div className="max-w-7xl mx-auto h-full flex flex-col">

          <header className="flex justify-between items-center mb-8 mt-8">
            <div className="flex items-center bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center gap-3">
                <Users size={28} className="text-[#0D3B66]" />
                <div className="flex flex-col leading-tight">
                  <span className="text-gray-600 font-medium text-base">
                    Grupos
                  </span>
                  <span className="font-bold text-gray-800 text-3xl">
                    {pageIsLoading ? '...' : grupos.length}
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

          <main className="flex-1 relative">
            {pageIsLoading && (
              <div className="text-center py-10">
                <Loader2 className="animate-spin h-8 w-8 text-[#051634] mx-auto" />
                <p className="mt-2 text-gray-500">Carregando...</p>
              </div>
            )}

            {error && !pageIsLoading && (
              <div className="text-center py-10 bg-red-50 text-red-700 p-4 rounded-lg">
                <strong>Erro ao carregar grupos:</strong> {error}
              </div>
            )}

            {!pageIsLoading && !error && (
              <div className="max-w-2xl mx-auto space-y-6 pb-20">
                {grupos.length > 0 ? (
                  grupos.map((grupo) => (
                    <GrupoCard
                      key={grupo._id}
                      grupo={grupo}
                      onEditClick={handleOpenEditModal}
                      onDeleteClick={handleOpenDeleteModal}
                    />
                  ))
                ) : (
                  <div className="w-full text-center py-16 px-6 bg-white rounded-lg border border-gray-200">
                    <h3 className="text-xl font-semibold text-gray-800">
                      Você ainda não participa de grupos
                    </h3>
                    <p className="text-gray-500 mt-2 max-w-md mx-auto">
                      Crie um grupo ou peça para ser adicionado a um existente.
                    </p>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={handleOpenCriarModal}
              title="Criar Novo Grupo"
              className="fixed bottom-8 right-8 z-40 bg-[#051634] text-white p-4 rounded-full shadow-lg hover:bg-opacity-90 transition-all"
            >
              <Plus size={28} />
            </button>
          </main>

        </div>
      </div>
    </>
  );
}