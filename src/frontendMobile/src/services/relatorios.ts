import api from "./api";
import type {
  TipoRelatorio,
  DadosRelatorio,
  RelatorioRequest,
  DadosFluxoCaixa,
  DadosProgressoObjetivos,
  DadosPatrimonioLiquido,
} from "../@types/relatorios";

class RelatorioService {

  async gerarDadosRelatorio(request: RelatorioRequest): Promise<DadosRelatorio> {
    try {
      const { userId, dataInicio, dataFim, tipoRelatorio } = request;

      const startDate = this.formatarDataParaAPI(dataInicio);
      const endDate = this.formatarDataParaAPI(dataFim);

      console.log('📊 Gerando relatório:', {
        tipoRelatorio,
        userId,
        startDate,
        endDate,
      });

      const response = await api.get(
        `/relatorios/${tipoRelatorio}/${userId}`,
        {
          params: {
            startDate,
            endDate,
          },
        }
      );

      console.log('✅ Relatório gerado com sucesso');
      return response.data;

    } catch (error: any) {
      console.error('❌ Erro ao gerar relatório:', error);
      
      if (error.response) {
        const status = error.response.status;
        const message = error.response.data?.message || error.response.statusText;
        
        if (status === 401 || status === 403) {
          throw new Error('Sessão expirada. Faça login novamente.');
        } else if (status === 404) {
          throw new Error('Endpoint de relatório não encontrado.');
        } else if (status === 500) {
          throw new Error('Erro no servidor. Tente novamente mais tarde.');
        } else {
          throw new Error(`Erro ao gerar relatório: ${message}`);
        }
      } else if (error.request) {
        throw new Error('Sem resposta do servidor. Verifique sua conexão.');
      } else {
        throw new Error(error.message || 'Erro desconhecido ao gerar relatório');
      }
    }
  }

  private formatarDataParaAPI(dataISO: string): string {
    const data = new Date(dataISO);
    
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    
    return `${ano}-${mes}-${dia}`;
  }

  getNomeRelatorio(tipo: TipoRelatorio): string {
    return {
      "fluxo-caixa": "Fluxo de Caixa",
      "patrimonio-liquido": "Patrimônio Líquido",
      "progresso-objetivos": "Progresso de Objetivos",
    }[tipo];
  }

  isFluxoCaixa(dados: DadosRelatorio): dados is DadosFluxoCaixa {
    return "totais" in dados && "componentes" in dados && "porContaBancaria" in dados;
  }

  isProgressoObjetivos(dados: DadosRelatorio): dados is DadosProgressoObjetivos {
    return "resumoGeral" in dados && "objetivos" in dados;
  }

  isPatrimonioLiquido(dados: DadosRelatorio): dados is DadosPatrimonioLiquido {
    return (
      "patrimonioTotal" in dados &&
      "distribuicao" in dados &&
      "evolucaoMeses" in dados
    );
  }
}

export const relatorioService = new RelatorioService();