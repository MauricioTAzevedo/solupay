interface MembroPopulado {
  _id: string;
  nome: string;
  email: string;
}

export interface Grupo {
  _id: string;
  _nomeGrupo: string;
  _descricao: string;
  _membros: MembroPopulado[];
  despesaTotal?: number;
  diaPagamento?: number;
  dataVencimento?: string;
  valorRateio: number | { $numberDecimal: string };
  _dataCriacao?: string;
}