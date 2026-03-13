export interface IInvestimento {
    _id: string;
    _idUsuario: string;
    _idContaBancaria: string;
    _idObjetivo?: string;
    _tipoInvestimento: string;
    _rendimento: number; 
    _valor: number; 
    _dataInicio: string; 
    _dataVencimento?: string; 
    _status: 'Ativo' | 'Encerrado';
    _tipoOperacao: 'Aplicacao' | 'Resgate';
  }