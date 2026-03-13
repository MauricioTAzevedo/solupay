import React, { useState } from "react";
import {
  User,
  Search,
  Earth,
  SquarePen,
  Trash,
  Smartphone,
  DollarSign,
  SquarePlus,
  Home,
  Heart,
  BookOpen,
  Shirt,
  HandHeart,
  Building,
  Wrench,
} from "lucide-react";
import { useCategorias, type Categoria } from "../hooks/useCategoria";
import { useAuthUser } from "../hooks/useAuthUser"; // ✅ Seu hook existente
import ModalCategoria from "../components/CriarCategoria";
import ModalEditarCategoria from "../components/EditarCategoria";

// Mapeamento de ícones para categorias
const iconesCategorias: { [key: string]: React.ReactNode } = {
  // Tipos Principais
  Despesa: <DollarSign className="text-red-600 h-8 w-8" />,
  Receita: <DollarSign className="text-green-600 h-8 w-8" />,
  Investimento: <DollarSign className="text-blue-600 h-8 w-8" />,

  // Despesas Específicas
  Internet: <Earth className="text-blue-600 h-8 w-8" />,
  Recarga: <Smartphone className="text-green-600 h-8 w-8" />,
  Salario: <DollarSign className="text-yellow-600 h-8 w-8" />,
  Alimentação: <DollarSign className="text-red-600 h-8 w-8" />,
  Transporte: <Earth className="text-purple-600 h-8 w-8" />,
  Lazer: <Smartphone className="text-pink-600 h-8 w-8" />,
  Serviços: <Wrench className="text-orange-600 h-8 w-8" />,
  Moradia: <Home className="text-brown-600 h-8 w-8" />,
  Saúde: <Heart className="text-red-500 h-8 w-8" />,
  Educação: <BookOpen className="text-blue-500 h-8 w-8" />,
  Vestuário: <Shirt className="text-purple-500 h-8 w-8" />,
  Doação: <HandHeart className="text-green-500 h-8 w-8" />,
  Impostos: <Building className="text-gray-600 h-8 w-8" />,
  Outros: <Earth className="text-gray-500 h-8 w-8" />,
};

const Categoria: React.FC = () => {
  // ✅ Seu hook de autenticação existente
  const { userName, userId, isAuthenticated } = useAuthUser();

  // ✅ Hook de categorias com ID do usuário real
  const {
    categorias,
    loading,
    error,
    criarCategoria,
    excluirCategoria,
    editarCategoria,
  } = useCategorias(userId || undefined);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalEditarOpen, setIsModalEditarOpen] = useState(false);
  const [categoriaEditando, setCategoriaEditando] = useState<Categoria | null>(
    null
  );
  const [searchTerm, setSearchTerm] = useState("");

  // Filtrar categorias baseado na pesquisa
  const categoriasFiltradas = categorias.filter((categoria) =>
    categoria.nomeCategoria.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCriarCategoria = async (categoriaData: {
    nomeCategoria: string;
    tipoCategoria: string;
  }) => {
    try {
      await criarCategoria(categoriaData);
      setIsModalOpen(false);
    } catch (err) {
      console.error("Erro ao criar categoria:", err);
    }
  };

  // FUNÇÃO PARA EXCLUIR CATEGORIA
  const handleExcluirCategoria = async (categoria: Categoria) => {
    if (!categoria._id) {
      console.error("❌ ID da categoria não encontrado");
      return;
    }

    const confirmar = window.confirm(
      `Tem certeza que deseja excluir a categoria "${categoria.nomeCategoria}"?`
    );

    if (!confirmar) return;

    try {
      console.log(
        "🗑️ Iniciando exclusão da categoria:",
        categoria.nomeCategoria
      );
      await excluirCategoria(categoria._id);
      console.log("✅ Categoria excluída com sucesso");
    } catch (err) {
      console.error("❌ Erro ao excluir categoria:", err);
      alert("Erro ao excluir categoria. Tente novamente.");
    }
  };

  // FUNÇÃO PARA ABRIR EDIÇÃO
  const handleAbrirEdicao = (categoria: Categoria) => {
    setCategoriaEditando(categoria);
    setIsModalEditarOpen(true);
  };

  // FUNÇÃO PARA EDITAR CATEGORIA
  const handleEditarCategoria = async (
    id: string,
    categoriaData: Partial<Categoria>
  ) => {
    try {
      await editarCategoria(id, categoriaData);
      setIsModalEditarOpen(false);
      setCategoriaEditando(null);
      console.log("✅ Categoria editada com sucesso");
    } catch (err) {
      console.error("❌ Erro ao editar categoria:", err);
      alert("Erro ao editar categoria. Tente novamente.");
    }
  };

  // FUNÇÃO PARA FECHAR EDIÇÃO
  const handleFecharEdicao = () => {
    setIsModalEditarOpen(false);
    setCategoriaEditando(null);
  };

  const getIcone = (nomeCategoria: string, tipoCategoria: string) => {
    if (iconesCategorias[tipoCategoria]) {
      return iconesCategorias[tipoCategoria];
    }

    if (iconesCategorias[nomeCategoria]) {
      return iconesCategorias[nomeCategoria];
    }

    if (tipoCategoria === "Despesa") {
      return <DollarSign className="text-red-600 h-8 w-8" />;
    } else if (tipoCategoria === "Receita") {
      return <DollarSign className="text-green-600 h-8 w-8" />;
    } else if (tipoCategoria === "Investimento") {
      return <DollarSign className="text-blue-600 h-8 w-8" />;
    }

    // Fallback padrão
    return <Earth className="text-gray-600 h-8 w-8" />;
  };

  // ✅ Se não estiver autenticado, mostra mensagem
  if (!isAuthenticated) {
    return (
      <div className="p-6">
        <div className="text-center py-16">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Acesso Restrito
          </h2>
          <p className="text-gray-600 mb-6">
            Você precisa estar logado para acessar esta página.
          </p>
          <a
            href="/login"
            className="bg-[#051634] text-white px-6 py-3 rounded-lg hover:bg-[#0a2a5a] transition-colors"
          >
            Fazer Login
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* campo da header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800 pl-6 ">Categorias</h1>
        <div className="flex items-center gap-4 px-6">
          <button className="bg-[#051634] hover:bg-[#0a2a5a] text-white font-medium py-3  px-7 rounded-full transition-colors flex items-center gap-2">
            <User className="w-6 h-6" />
            <span>{userName || "Usuário"}</span>
          </button>
        </div>
      </div>

      <main className="p-6">
        {/* campo de pesquisa */}
        <div className="rounded-lg border border-gray-100 focus:outline-none shadow-xl">
          <div className="flex h-7 w-full m-4 items-center justify-between p-6">
            <div className="text-[#051634] text-xl">
              <span>Pesquise aqui a categoria que você deseja encontrar</span>
            </div>
            <div className="flex justify-end pt-6 pr-3">
              <div className="mb-6 relative">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-lg py-3 px-4 m-2 shadow-sm bg-gray-100 rounded-lg border border-gray-200
                    focus:outline-none focus:border-gray-500 focus:bg-white transition-colors duration-200"
                  placeholder="Buscar categoria..."
                />
                <Search className="absolute right-6 top-1/2 transform -translate-y-1/2 h-6 w-6 text-[#051634]" />
              </div>
            </div>
          </div>
        </div>

        {/* Mensagens de estado */}
        {loading && (
          <div className="p-4 text-center text-gray-600">
            Carregando categorias...
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-center">
            Erro: {error}
          </div>
        )}

        {/* ✅ Mensagem se não houver categorias */}
        {categoriasFiltradas.length === 0 && !loading && (
          <div className="text-center py-16">
            <SquarePlus className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              Nenhuma categoria encontrada
            </h3>
            <p className="text-gray-500 mb-6">
              {searchTerm
                ? "Tente ajustar sua pesquisa."
                : "Comece criando sua primeira categoria!"}
            </p>
            {!searchTerm && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-[#051634] hover:bg-[#0a2a5a] text-white font-medium py-3 px-6 rounded-lg transition-colors"
              >
                Criar Primeira Categoria
              </button>
            )}
          </div>
        )}

        {/* campo de listagem */}
        <div className="space-y-5 mt-6">
          {categoriasFiltradas.map((categoria) => (
            <div
              key={categoria._id || `categoria-${Date.now()}`}
              className="p-6"
            >
              <div className="rounded-lg border border-gray-100 focus:outline-none shadow-xl flex justify-between items-center p-5 text-2xl text-[#051634]">
                <div className="flex items-center">
                  {getIcone(categoria.nomeCategoria, categoria.tipoCategoria)}
                  <div className="px-4">
                    <div className="font-semibold">
                      {categoria.nomeCategoria}
                    </div>
                    <div className="text-sm text-gray-500">
                      {categoria.tipoCategoria}
                    </div>
                  </div>
                </div>
                <div className="flex gap-4">
                  {/* BOTÃO EDITAR - FUNCIONAL */}
                  <SquarePen
                    onClick={() => handleAbrirEdicao(categoria)}
                    className="h-7 w-7 cursor-pointer text-gray-600 hover:text-green-600 transition-colors duration-200"
                  />

                  {/* BOTÃO EXCLUIR - FUNCIONAL */}
                  <Trash
                    onClick={() => handleExcluirCategoria(categoria)}
                    className="h-7 w-7 cursor-pointer text-gray-600 hover:text-red-600 transition-colors duration-200"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Botão para abrir modal de criação */}
      <div className="flex justify-end pe-14 -m-4">
        <button
          onClick={() => setIsModalOpen(true)}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <SquarePlus className="h-12 w-12 text-[#051634] hover:text-blue-600 transition-colors duration-200" />
        </button>
      </div>

      {/* Modal de Criação */}
      <ModalCategoria
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCategoriaCriada={handleCriarCategoria}
        loading={loading}
      />

      {/* Modal de Edição */}
      <ModalEditarCategoria
        isOpen={isModalEditarOpen}
        onClose={handleFecharEdicao}
        onCategoriaEditada={handleEditarCategoria}
        categoria={categoriaEditando}
        loading={loading}
      />
    </div>
  );
};

export default Categoria;
