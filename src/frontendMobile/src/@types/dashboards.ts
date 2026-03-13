// src/@types/dashboards.ts
export interface CategoriaDespesa {
  categoria: string;
  total: number;
  name: string; // OBRIGATÓRIO
  value: number; // OBRIGATÓRIO
  color: string; // OBRIGATÓRIO
}

export interface EvolucaoDespesa {
  mes: string;
  total: number;
  name: string; // OBRIGATÓRIO
  value: number; // OBRIGATÓRIO
}

export interface ContaSaldo {
  _id?: string;
  _idUsuario?: string;
  tipoConta?: number;
  banco: string;
  nomeConta?: string;
  saldo: number;
  status?: string;
  name: string; // OBRIGATÓRIO
  cor: string; // OBRIGATÓRIO
}

export interface EconomiaMensal {
  totalReceitas: number;
  totalDespesas: number;
  economia: number;
}

export interface Dashboards {
  economiaMensal: EconomiaMensal;
  despesaPorCategoria: CategoriaDespesa[];
  evolucaoDespesas: EvolucaoDespesa[];
  contasPorSaldo: ContaSaldo[];
}