import type { TipoRelatorio, DadosRelatorio, RelatorioRequest, DadosFluxoCaixa, DadosProgressoObjetivos, DadosPatrimonioLiquido } from '../@types/relatorios';

class RelatorioService {
  private baseURL = 'http://localhost:3000/relatorios';

  private getToken(): string {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Token de autenticação não encontrado');
    }
    return token;
  }

  async gerarDadosRelatorio(request: RelatorioRequest): Promise<DadosRelatorio> {
    const token = this.getToken();
    const { userId, dataInicio, dataFim, tipoRelatorio } = request;

    const url = `${this.baseURL}/${tipoRelatorio}/${userId}?startDate=${dataInicio}&endDate=${dataFim}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Erro ao gerar relatório: ${response.statusText}`);
    }

    return await response.json();
  }

  getNomeRelatorio(tipo: TipoRelatorio): string {
    const nomes = {
      'fluxo-caixa': 'Fluxo de Caixa',
      'patrimonio-liquido': 'Patrimônio Líquido',
      'progresso-objetivos': 'Progresso de Objetivos'
    };
    return nomes[tipo];
  }

  isFluxoCaixa(dados: DadosRelatorio): dados is DadosFluxoCaixa {
    return 'totais' in dados && 'componentes' in dados && 'porContaBancaria' in dados;
  }

  isProgressoObjetivos(dados: DadosRelatorio): dados is DadosProgressoObjetivos {
    return 'resumoGeral' in dados && 'objetivos' in dados;
  }

  isPatrimonioLiquido(dados: DadosRelatorio): dados is DadosPatrimonioLiquido {
    return 'patrimonioTotal' in dados && 'distribuicao' in dados && 'evolucaoMeses' in dados;
  }
}

export const relatorioService = new RelatorioService();