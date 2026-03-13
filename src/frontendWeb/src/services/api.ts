import type { Investment } from '../@types/investment';
import type { Grupo } from '../@types/grupo';
import { apiRequest } from '../utils/apiRequest';

interface Conta {
  _id: string;
  banco: string;
  saldo: number;
}

export async function fetchInvestments(): Promise<Investment[]> {
  const investmentsData: Investment[] = await apiRequest('/investimentos');

  if (!Array.isArray(investmentsData)) {
    console.error("Erro: A API não retornou um array de investimentos.", investmentsData);
    throw new Error('Formato de dados inesperado do servidor.');
  }

  return investmentsData.map(inv => {
    let valorAtualCalculado;

    if (inv._tipoOperacao === 'Resgate') {
      valorAtualCalculado = inv._valor;
    } else {
      const taxaRendimento = (inv._rendimento && typeof inv._rendimento === 'number') ? inv._rendimento / 100 : 0;
      valorAtualCalculado = inv._valor * (1 + taxaRendimento);
    }

    return {
      ...inv,
      valorAtual: valorAtualCalculado,
    };
  });
}

export async function fetchContas(): Promise<Conta[]> {
  const contasData: Conta[] = await apiRequest('/contas');
  return contasData;
}

interface ResgatePayload {
  valorResgate: number;
  _idContaBancaria: string;
}
interface ResgateResponse {
  sucesso: boolean;
  mensagem: string;
}

export async function resgatarInvestimento(originalInvestmentId: string, payload: ResgatePayload): Promise<ResgateResponse> {
  const data: ResgateResponse = await apiRequest(`/investimentos/${originalInvestmentId}/resgatar`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data;
}

export async function fetchGrupos(): Promise<Grupo[]> {
  const gruposData: Grupo[] = await apiRequest('/grupos');
  return gruposData;
}

export async function fetchGrupoById(id: string): Promise<Grupo> {
  const grupoData: Grupo = await apiRequest(`/grupos/${id}`);
  return grupoData;
}

interface CriarGrupoPayload {
  _nomeGrupo: string;
  _descricao: string;
  _membros: string[];
  _permissoes: {
    admin: string;
  };
  valorRateio?: number;
}

export async function criarGrupo(payload: CriarGrupoPayload): Promise<Grupo> {
  const novoGrupo: Grupo = await apiRequest('/grupos', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return novoGrupo;
}

export interface UpdateGrupoPayload {
  _nomeGrupo?: string;
  _descricao?: string;
  valorRateio?: number;
  diaPagamento?: number;
  dataVencimento?: string | null;
}

export async function atualizarGrupo(id: string, payload: UpdateGrupoPayload): Promise<Grupo> {
  const grupoAtualizado: Grupo = await apiRequest(`/grupos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return grupoAtualizado;
}

export async function deletarGrupo(id: string): Promise<{ message: string }> {
  const response: { message: string } = await apiRequest(`/grupos/${id}`, {
    method: 'DELETE',
  });
  return response;
}