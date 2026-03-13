interface PopulatedConta {
  _id: string;
  banco: string;
  numeroConta: string;
}

interface PopulatedObjetivo {
  _id: string;
  tituloObj: string;
  valorAlvo: number;
  valorAtual: number;
}

export interface Investment {
  _id: string;
  _idUsuario: string;
  _idContaBancaria: PopulatedConta; 
  _idObjetivo?: PopulatedObjetivo; 
  _tipoInvestimento: string;
  _valor: number; 
  _dataInicio: string; 
  _dataVencimento: string; 
  _rendimento: number; 
  _status: 'Ativo' | 'Encerrado';
  _tipoOperacao: 'Aplicacao' | 'Resgate';
  valorAtual: number;
  _originalId?: string;
}