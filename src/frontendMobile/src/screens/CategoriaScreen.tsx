import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import {
  Edit3,
  Trash2,
  SquarePlus,
  X,
  Search,
  Wifi,
  Smartphone,
  DollarSign,
  Utensils,
  Car,
  Gamepad2,
  Wrench,
  Home,
  Heart,
  BookOpen,
  Shirt,
  HeartHandshake,
  Receipt,
  Circle,
  BadgeAlert,
  BadgeDollarSign,
} from "lucide-react-native";
import { LucideIcon } from "lucide-react-native";
import { categoriaService, type Categoria } from "../services/categoriaService";

// Interface para o tipo de configuração
interface ConfigTipo {
  icone: LucideIcon;
  cor: string;
}

// Mapeamento de ícones e cores para cada tipo
const configTipos: Record<string, ConfigTipo> = {
  Despesas: { icone: BadgeAlert, cor: "#BF0000" },
  Receitas: { icone: BadgeDollarSign, cor: "#53BF00" },
  Internet: { icone: Wifi, cor: "#3B82F6" },
  Recarga: { icone: Smartphone, cor: "#8B5CF6" },
  Salário: { icone: DollarSign, cor: "#10B981" },
  Alimentação: { icone: Utensils, cor: "#EF4444" },
  Transporte: { icone: Car, cor: "#F59E0B" },
  Lazer: { icone: Gamepad2, cor: "#EC4899" },
  Serviços: { icone: Wrench, cor: "#6B7280" },
  Moradia: { icone: Home, cor: "#84CC16" },
  Saúde: { icone: Heart, cor: "#DC2626" },
  Educação: { icone: BookOpen, cor: "#7C3AED" },
  Vestuário: { icone: Shirt, cor: "#F97316" },
  Doação: { icone: HeartHandshake, cor: "#E11D48" },
  Impostos: { icone: Receipt, cor: "#475569" },
  Outros: { icone: Circle, cor: "#9CA3AF" },
};

// Interface adaptada para o backend
type CategoriaUI = {
  id: string;
  nome: string;
  tipo: string;
};

const CategoriasScreen = () => {
  // Estados para as categorias
  const [categorias, setCategorias] = useState<CategoriaUI[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [carregando, setCarregando] = useState(false);

  // Estado para pesquisa
  const [termoPesquisa, setTermoPesquisa] = useState("");

  // Estados para modais
  const [modalAdicionarVisivel, setModalAdicionarVisivel] = useState(false);
  const [modalEditarVisivel, setModalEditarVisivel] = useState(false);
  const [modalDeletarVisivel, setModalDeletarVisivel] = useState(false);

  // Estados para formulários
  const [novaCategoria, setNovaCategoria] = useState({
    nome: "",
    tipo: "Internet",
  });
  const [categoriaEditando, setCategoriaEditando] =
    useState<CategoriaUI | null>(null);
  const [categoriaDeletando, setCategoriaDeletando] =
    useState<CategoriaUI | null>(null);

  // Tipos pré-definidos
  const tiposCategoria = [
    "Despesas",
    "Receitas",
    "Internet",
    "Recarga",
    "Salário",
    "Alimentação",
    "Transporte",
    "Lazer",
    "Serviços",
    "Moradia",
    "Saúde",
    "Educação",
    "Vestuário",
    "Doação",
    "Impostos",
    "Outros",
  ];

  useEffect(() => {
    carregarCategorias();
  }, []);

  const carregarCategorias = async () => {
    try {
      setLoading(true);
      const categoriasBackend = await categoriaService.listarCategorias();

      // Adaptar para o formato que sua tela espera
      const categoriasAdaptadas = categoriasBackend.map((cat) => ({
        id: cat._id,
        nome: cat.nomeCategoria,
        tipo: cat.tipoCategoria,
      }));

      setCategorias(categoriasAdaptadas);
    } catch (error: any) {
      console.error("Erro ao carregar categorias:", error);
      const errorMessage =
        error.response?.data?.error || "Erro ao carregar categorias";
      Alert.alert("Erro", errorMessage);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // 🔄 PULL TO REFRESH
  const onRefresh = () => {
    setRefreshing(true);
    carregarCategorias();
  };

  // Filtrar categorias baseado na pesquisa
  const categoriasFiltradas = categorias.filter((categoria) =>
    categoria.nome.toLowerCase().includes(termoPesquisa.toLowerCase())
  );

  // 🆕 ADICIONAR CATEGORIA REAL
  const adicionarCategoria = async () => {
    if (novaCategoria.nome.trim() === "") {
      Alert.alert("Erro", "Por favor, insira um nome para a categoria");
      return;
    }

    try {
      setCarregando(true);

      const dadosBackend = {
        nomeCategoria: novaCategoria.nome,
        tipoCategoria: novaCategoria.tipo,
      };

      const categoriaCriada = await categoriaService.criarCategoria(
        dadosBackend
      );

      // Adicionar à lista local
      const novaCategoriaAdaptada = {
        id: categoriaCriada._id,
        nome: categoriaCriada.nomeCategoria,
        tipo: categoriaCriada.tipoCategoria,
      };

      setCategorias((prev) => [...prev, novaCategoriaAdaptada]);
      setNovaCategoria({ nome: "", tipo: "Internet" });
      setModalAdicionarVisivel(false);

      Alert.alert("Sucesso", "Categoria criada com sucesso!");
    } catch (error: any) {
      console.error("Erro ao criar categoria:", error);
      const errorMessage =
        error.response?.data?.error || "Erro ao criar categoria";
      Alert.alert("Erro", errorMessage);
    } finally {
      setCarregando(false);
    }
  };

  // ✏️ EDITAR CATEGORIA REAL
  const editarCategoria = async () => {
    if (!categoriaEditando || categoriaEditando.nome.trim() === "") {
      Alert.alert("Erro", "Por favor, insira um nome válido");
      return;
    }

    try {
      setCarregando(true);

      const dadosBackend = {
        nomeCategoria: categoriaEditando.nome,
        tipoCategoria: categoriaEditando.tipo,
      };

      const categoriaAtualizada = await categoriaService.editarCategoria(
        categoriaEditando.id,
        dadosBackend
      );

      // Atualizar lista local
      setCategorias((prev) =>
        prev.map((cat) =>
          cat.id === categoriaEditando.id
            ? {
                id: categoriaAtualizada._id,
                nome: categoriaAtualizada.nomeCategoria,
                tipo: categoriaAtualizada.tipoCategoria,
              }
            : cat
        )
      );

      setModalEditarVisivel(false);
      setCategoriaEditando(null);
      Alert.alert("Sucesso", "Categoria atualizada com sucesso!");
    } catch (error: any) {
      console.error("Erro ao editar categoria:", error);
      const errorMessage =
        error.response?.data?.error || "Erro ao editar categoria";
      Alert.alert("Erro", errorMessage);
    } finally {
      setCarregando(false);
    }
  };

  // 🗑️ DELETAR CATEGORIA REAL
  const deletarCategoria = async () => {
    if (!categoriaDeletando) return;

    try {
      setCarregando(true);
      await categoriaService.excluirCategoria(categoriaDeletando.id);

      // Remover da lista local
      setCategorias((prev) =>
        prev.filter((cat) => cat.id !== categoriaDeletando.id)
      );
      setModalDeletarVisivel(false);
      setCategoriaDeletando(null);

      Alert.alert("Sucesso", "Categoria excluída com sucesso!");
    } catch (error: any) {
      console.error("Erro ao excluir categoria:", error);
      const errorMessage =
        error.response?.data?.error || "Erro ao excluir categoria";
      Alert.alert("Erro", errorMessage);
    } finally {
      setCarregando(false);
    }
  };

  // Abrir modal de edição
  const abrirModalEdicao = (categoria: CategoriaUI) => {
    setCategoriaEditando(categoria);
    setModalEditarVisivel(true);
  };

  // Abrir modal de deleção
  const abrirModalDelecao = (categoria: CategoriaUI) => {
    setCategoriaDeletando(categoria);
    setModalDeletarVisivel(true);
  };

  // 🎯 RENDER COM LOADING
  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#051634" />
          <Text style={styles.loadingText}>Carregando categorias...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Cabeçalho */}
      <View style={styles.cabecalho}>
        <Text style={styles.titulo}>Categorias</Text>

        {/* Campo de Pesquisa */}
        <View style={styles.containerPesquisa}>
          <Search size={20} color="#051634" style={styles.iconePesquisa} />
          <TextInput
            style={styles.inputPesquisa}
            value={termoPesquisa}
            onChangeText={setTermoPesquisa}
            placeholder="Pesquisar categorias..."
            placeholderTextColor="#666"
          />
          {termoPesquisa.length > 0 && (
            <TouchableOpacity
              onPress={() => setTermoPesquisa("")}
              style={styles.botaoLimparPesquisa}
            >
              <X size={16} color="#051634" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Lista de Categorias */}
      <ScrollView
        style={styles.lista}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#051634"]}
            tintColor="#051634"
          />
        }
      >
        {categoriasFiltradas.length === 0 ? (
          <View style={styles.semResultados}>
            <Text style={styles.textoSemResultados}>
              {termoPesquisa
                ? "Nenhuma categoria encontrada"
                : "Nenhuma categoria cadastrada"}
            </Text>
            {!termoPesquisa && (
              <TouchableOpacity
                style={styles.botaoAdicionarPrimeira}
                onPress={() => setModalAdicionarVisivel(true)}
              >
                <Text style={styles.botaoAdicionarPrimeiraTexto}>
                  Criar Primeira Categoria
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          categoriasFiltradas.map((categoria, index) => {
            const config = configTipos[categoria.tipo] || configTipos["Outros"];
            const IconeComponent = config.icone;

            return (
              <View key={categoria.id} style={styles.itemContainer}>
                {/* Item da Categoria */}
                <View style={styles.itemCategoria}>
                  {/* Ícone e Nome da Categoria */}
                  <View style={styles.containerIconeNome}>
                    <View
                      style={[
                        styles.iconeTipo,
                        { backgroundColor: config.cor },
                      ]}
                    >
                      <IconeComponent size={16} color="#FFFFFF" />
                    </View>
                    <Text style={styles.nomeCategoria}>{categoria.nome}</Text>
                  </View>

                  {/* Ícones de Ação */}
                  <View style={styles.iconesAcao}>
                    <TouchableOpacity
                      style={styles.iconeBotao}
                      onPress={() => abrirModalEdicao(categoria)}
                    >
                      <Edit3 size={20} color="#051634" />
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.iconeBotao}
                      onPress={() => abrirModalDelecao(categoria)}
                    >
                      <Trash2 size={20} color="#051634" />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Linha Divisória (exceto último item) */}
                {index < categoriasFiltradas.length - 1 && (
                  <View style={styles.linhaDivisoria} />
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Botão Adicionar Categoria */}
      {categorias.length > 0 && (
        <View style={styles.rodape}>
          <TouchableOpacity
            style={[
              styles.botaoAdicionar,
              carregando && styles.botaoDesabilitado,
            ]}
            onPress={() => setModalAdicionarVisivel(true)}
            disabled={carregando}
          >
            {carregando ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <SquarePlus size={32} color="#FFFFFF" />
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Modal Adicionar Categoria */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalAdicionarVisivel}
        onRequestClose={() => !carregando && setModalAdicionarVisivel(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalConteudo}>
            <View style={styles.modalCabecalho}>
              <Text style={styles.modalTitulo}>Adicionar Categoria</Text>
              <TouchableOpacity
                onPress={() => !carregando && setModalAdicionarVisivel(false)}
                style={styles.botaoFechar}
                disabled={carregando}
              >
                <X size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Nome:</Text>
            <TextInput
              style={styles.input}
              value={novaCategoria.nome}
              onChangeText={(text) =>
                setNovaCategoria((prev) => ({ ...prev, nome: text }))
              }
              placeholder="Digite o nome da categoria"
              editable={!carregando}
            />

            <Text style={styles.modalLabel}>Tipo de Categoria:</Text>
            <ScrollView
              style={styles.listaTipos}
              showsVerticalScrollIndicator={false}
            >
              {tiposCategoria.map((tipo) => {
                const config = configTipos[tipo] || configTipos["Outros"];
                const IconeComponent = config.icone;
                const isSelecionado = novaCategoria.tipo === tipo;

                return (
                  <TouchableOpacity
                    key={tipo}
                    style={[
                      styles.opcaoTipo,
                      isSelecionado && styles.opcaoTipoSelecionada,
                    ]}
                    onPress={() =>
                      !carregando &&
                      setNovaCategoria((prev) => ({ ...prev, tipo }))
                    }
                    disabled={carregando}
                  >
                    <View style={styles.containerOpcaoTipo}>
                      <View
                        style={[
                          styles.iconeOpcao,
                          { backgroundColor: config.cor },
                        ]}
                      >
                        <IconeComponent size={14} color="#FFFFFF" />
                      </View>
                      <Text
                        style={[
                          styles.textoTipo,
                          isSelecionado && styles.textoTipoSelecionado,
                        ]}
                      >
                        {tipo}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.modalBotoes}>
              <TouchableOpacity
                style={[
                  styles.modalBotao,
                  styles.botaoCancelar,
                  carregando && styles.botaoDesabilitado,
                ]}
                onPress={() => setModalAdicionarVisivel(false)}
                disabled={carregando}
              >
                <Text style={styles.botaoCancelarTexto}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalBotao,
                  styles.botaoConfirmar,
                  carregando && styles.botaoDesabilitado,
                ]}
                onPress={adicionarCategoria}
                disabled={carregando}
              >
                {carregando ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.botaoConfirmarTexto}>Adicionar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Editar Categoria */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalEditarVisivel}
        onRequestClose={() => !carregando && setModalEditarVisivel(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalConteudo}>
            <View style={styles.modalCabecalho}>
              <Text style={styles.modalTitulo}>Editar Categoria</Text>
              <TouchableOpacity
                onPress={() => !carregando && setModalEditarVisivel(false)}
                style={styles.botaoFechar}
                disabled={carregando}
              >
                <X size={24} color="#051634" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Nome:</Text>
            <TextInput
              style={styles.input}
              value={categoriaEditando?.nome || ""}
              onChangeText={(text) =>
                setCategoriaEditando((prev) =>
                  prev ? { ...prev, nome: text } : null
                )
              }
              placeholder="Digite o nome da categoria"
              editable={!carregando}
            />

            <Text style={styles.modalLabel}>Tipo de Categoria:</Text>
            <ScrollView
              style={styles.listaTipos}
              showsVerticalScrollIndicator={false}
            >
              {tiposCategoria.map((tipo) => {
                const config = configTipos[tipo] || configTipos["Outros"];
                const IconeComponent = config.icone;
                const isSelecionado = categoriaEditando?.tipo === tipo;

                return (
                  <TouchableOpacity
                    key={tipo}
                    style={[
                      styles.opcaoTipo,
                      isSelecionado && styles.opcaoTipoSelecionada,
                    ]}
                    onPress={() =>
                      !carregando &&
                      setCategoriaEditando((prev) =>
                        prev ? { ...prev, tipo } : null
                      )
                    }
                    disabled={carregando}
                  >
                    <View style={styles.containerOpcaoTipo}>
                      <View
                        style={[
                          styles.iconeOpcao,
                          { backgroundColor: config.cor },
                        ]}
                      >
                        <IconeComponent size={14} color="#FFFFFF" />
                      </View>
                      <Text
                        style={[
                          styles.textoTipo,
                          isSelecionado && styles.textoTipoSelecionado,
                        ]}
                      >
                        {tipo}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.modalBotoes}>
              <TouchableOpacity
                style={[
                  styles.modalBotao,
                  styles.botaoCancelar,
                  carregando && styles.botaoDesabilitado,
                ]}
                onPress={() => setModalEditarVisivel(false)}
                disabled={carregando}
              >
                <Text style={styles.botaoCancelarTexto}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalBotao,
                  styles.botaoConfirmar,
                  carregando && styles.botaoDesabilitado,
                ]}
                onPress={editarCategoria}
                disabled={carregando}
              >
                {carregando ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.botaoConfirmarTexto}>Salvar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Deletar Categoria */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalDeletarVisivel}
        onRequestClose={() => !carregando && setModalDeletarVisivel(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalConteudo}>
            {/* Nome da Categoria em Destaque */}
            <Text style={styles.nomeCategoriaModal}>
              {categoriaDeletando?.nome}
            </Text>

            {/* Mensagem de confirmação */}
            <Text style={styles.modalMensagem}>
              Tem certeza que deseja deletar a categoria?
            </Text>

            {/* Botões lado a lado */}
            <View style={styles.modalBotoesDeletar}>
              <TouchableOpacity
                style={[
                  styles.modalBotaoDeletar,
                  styles.botaoCancelarDeletar,
                  carregando && styles.botaoDesabilitado,
                ]}
                onPress={() => setModalDeletarVisivel(false)}
                disabled={carregando}
              >
                <Text style={styles.botaoCancelarTextoDeletar}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalBotaoDeletar,
                  styles.botaoDeletarConfirmar,
                  carregando && styles.botaoDesabilitado,
                ]}
                onPress={deletarCategoria}
                disabled={carregando}
              >
                {carregando ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.botaoDeletarTextoConfirmar}>Deletar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingTop: StatusBar.currentHeight,
  },
  cabecalho: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
    marginBottom: 36,
  },
  titulo: {
    fontSize: 24,
    fontWeight: "600",
    color: "#051634",
    textAlign: "left",
    marginBottom: 40,
  },
  containerPesquisa: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.5)",
    marginHorizontal: 16,
  },
  iconePesquisa: {
    marginLeft: 8,
  },
  inputPesquisa: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: "#000000",
  },
  botaoLimparPesquisa: {
    padding: 4,
  },
  lista: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  semResultados: {
    padding: 40,
    alignItems: "center",
  },
  textoSemResultados: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 16,
  },
  botaoAdicionarPrimeira: {
    backgroundColor: "#051634",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  botaoAdicionarPrimeiraTexto: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  itemContainer: {
    backgroundColor: "#FFFFFF",
  },
  itemCategoria: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    // Elevação para Android
    elevation: 3,
  },
  containerIconeNome: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconeTipo: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  nomeCategoria: {
    fontSize: 18,
    color: "#000000",
    fontWeight: "400",
  },
  linhaDivisoria: {
    height: 1,
    backgroundColor: "#F0F0F0",
    marginLeft: 20,
    marginRight: 20,
  },
  iconesAcao: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconeBotao: {
    padding: 8,
    marginLeft: 8,
  },
  rodape: {
    padding: 20,
    paddingBottom: 25,
    backgroundColor: "#FFFFFF",
    alignItems: "flex-end",
  },
  botaoAdicionar: {
    backgroundColor: "#051634",
    width: 60,
    height: 60,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    
  },
  botaoAdicionarTexto: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(217, 217, 217, 0.99)",
    padding: 20,
  },
  modalConteudo: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 20,
    width: "100%",
    maxWidth: 400,
    maxHeight: "80%",
    borderWidth: 1,
    borderColor: "#051634",
  },
  modalCabecalho: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitulo: {
    fontSize: 20,
    fontWeight: "600",
    color: "#000000",
  },
  modalMensagem: {
    fontSize: 16,
    color: "#000000",
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 22,
  },
  botaoFechar: {
    padding: 4,
  },
  modalLabel: {
    fontSize: 16,
    fontWeight: "500",
    color: "#000000",
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#CCCCCC",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#FFFFFF",
    marginBottom: 16,
  },
  listaTipos: {
    maxHeight: 200,
    marginBottom: 16,
  },
  opcaoTipo: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 4,
    backgroundColor: "#F8F9FA",
  },
  opcaoTipoSelecionada: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#051634",
  },
  containerOpcaoTipo: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconeOpcao: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  textoTipo: {
    fontSize: 16,
    color: "#000000",
  },
  textoTipoSelecionado: {
    color: "#051634",
    fontWeight: "500",
  },
  modalBotoes: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  modalBotao: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 5,
  },
  botaoCancelar: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: "#051634",
  },
  botaoCancelarTexto: {
    color: "#051634",
    fontSize: 16,
    fontWeight: "600",
  },
  botaoConfirmar: {
    backgroundColor: "#051634",
  },
  botaoConfirmarTexto: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  botaoDeletarModal: {
    backgroundColor: "#BF0000",
  },
  botaoDeletarTexto: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  nomeCategoriaModal: {
    fontSize: 20,
    fontWeight: "600",
    color: "#000000",
    textAlign: "center",
    marginBottom: 16,
  },
  modalBotoesDeletar: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 24,
    gap: 12,
  },
  modalBotaoDeletar: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  botaoCancelarDeletar: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: "#051634",
  },
  botaoCancelarTextoDeletar: {
    color: "#051634",
    fontSize: 16,
    fontWeight: "600",
  },
  botaoDeletarConfirmar: {
    backgroundColor: "#DC2626",
  },
  botaoDeletarTextoConfirmar: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#666",
  },
  botaoDesabilitado: {
    opacity: 0.6,
  },
});

export default CategoriasScreen;