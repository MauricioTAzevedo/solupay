export interface Grupo {
  _id: string;
  _nomeGrupo: string;
  _descricao: string;
  _membros: string[]; 
  _permissoes: {
    admin: string;
  };
  valorRateio: number | { $numberDecimal: string };
  diaPagamento?: number;
  dataVencimento?: string;
  _dataCriacao?: string;
}

export interface CriarGrupoData {
  _nomeGrupo: string;
  _descricao: string;
  _membros: string[];
  valorRateio: number;
  _permissoes: {
    admin: string;
  };
  diaPagamento?: number;
  dataVencimento?: string;
}

export interface UpdateGrupoData {
  _nomeGrupo?: string;
  _descricao?: string;
  valorRateio?: number;
  diaPagamento?: number;
  dataVencimento?: string;
}