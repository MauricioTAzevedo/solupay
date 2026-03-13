export interface Categoria {
  _id?: string;
  nomeCategoria: string;
  tipoCategoria: string;
  usuarioId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoriaFormData {
  nomeCategoria: string;
  tipoCategoria: string;
}