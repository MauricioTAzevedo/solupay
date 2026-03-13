import api from './api';

export type CategoriaData = {
  nomeCategoria: string;
  tipoCategoria: string;
};

export type Categoria = {
  _id: string;
  nomeCategoria: string;
  tipoCategoria: string;
  usuarioId: string;
  createdAt?: string;
  updatedAt?: string;
};

export const categoriaService = {
  // LISTAR categorias
  async listarCategorias(): Promise<Categoria[]> {
    const response = await api.get('/categorias');
    return response.data.categorias;
  },

  // CRIAR categoria
  async criarCategoria(dados: CategoriaData): Promise<Categoria> {
    const response = await api.post('/categorias', dados);
    return response.data.categoria;
  },

  // EDITAR categoria
  async editarCategoria(id: string, dados: Partial<CategoriaData>): Promise<Categoria> {
    const response = await api.put(`/categorias/${id}`, dados);
    return response.data.categoria;
  },

  // DELETAR categoria
  async excluirCategoria(id: string): Promise<void> {
    await api.delete(`/categorias/${id}`);
  },
};