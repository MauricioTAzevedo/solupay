import { http, HttpResponse } from 'msw';
import {
    mockIndicadores,
    mockDespesasCategoria,
    mockEconomiaMensal,
    mockEvolucaoDespesas,
    mockContasSaldo,
    mockEmptyData,
    mockRelatorioFluxoCaixa,
    mockRelatorioProgressoObjetivos,
    mockRelatorioPatrimonioLiquido
} from './data';

const API_URL = 'http://192.168.1.166:3000';

export const handlers = [
    http.get(`${API_URL}/indicadores/:userId`, ({ request, params }) => {
        const url = new URL(request.url);
        const mes = url.searchParams.get('mes');
        const ano = url.searchParams.get('ano');
        const userId = params.userId as string;

        const userIdHeader = request.headers.get('x-user-id');
        if (!userIdHeader) {
            return HttpResponse.json(
                { message: 'Não autorizado' },
                { status: 401 }
            );
        }

        if (userId === 'error-user') {
            return HttpResponse.json(
                { message: 'Erro interno do servidor' },
                { status: 500 }
            );
        }

        if (mes === '11' && ano === '2025') {
            return HttpResponse.json(mockEmptyData.indicadores);
        }

        return HttpResponse.json(mockIndicadores);
    }),

    http.get(`${API_URL}/dashboards/economiaMensal/:userId`, ({ request }) => {
        const userIdHeader = request.headers.get('x-user-id');
        if (!userIdHeader) {
            return HttpResponse.json(
                { message: 'Não autorizado' },
                { status: 401 }
            );
        }
        return HttpResponse.json(mockEconomiaMensal);
    }),

    http.get(`${API_URL}/dashboards/despesasCategoria/:userId`, ({ request }) => {
        const userIdHeader = request.headers.get('x-user-id');
        if (!userIdHeader) {
            return HttpResponse.json(
                { message: 'Não autorizado' },
                { status: 401 }
            );
        }
        return HttpResponse.json(mockDespesasCategoria);
    }),

    http.get(`${API_URL}/dashboards/evolucaoDespesas/:userId`, ({ request }) => {
        const userIdHeader = request.headers.get('x-user-id');
        if (!userIdHeader) {
            return HttpResponse.json(
                { message: 'Não autorizado' },
                { status: 401 }
            );
        }
        return HttpResponse.json(mockEvolucaoDespesas);
    }),

    http.get(`${API_URL}/dashboards/contasSaldo/:userId`, ({ request }) => {
        const userIdHeader = request.headers.get('x-user-id');
        if (!userIdHeader) {
            return HttpResponse.json(
                { message: 'Não autorizado' },
                { status: 401 }
            );
        }
        return HttpResponse.json(mockContasSaldo);
    }),

    http.get(`${API_URL}/dashboards/consolidado/:userId`, ({ request, params }) => {
        const userIdHeader = request.headers.get('x-user-id');
        const userId = params.userId as string;

        if (!userIdHeader) {
            return HttpResponse.json(
                { message: 'Não autorizado' },
                { status: 401 }
            );
        }

        if (userId === 'error-user') {
            return HttpResponse.json(
                { message: 'Erro interno' },
                { status: 500 }
            );
        }

        return HttpResponse.json({
            economiaMensal: mockEconomiaMensal,
            despesaPorCategoria: mockDespesasCategoria,
            evolucaoDespesas: mockEvolucaoDespesas,
            contasPorSaldo: mockContasSaldo
        });
    }),

     // ===== RELATÓRIOS - FLUXO DE CAIXA =====
  http.get(`${API_URL}/relatorios/fluxo-caixa/:userId`, ({ request, params }) => {
    const userIdHeader = request.headers.get('x-user-id');
    const userId = params.userId as string;

    if (!userIdHeader) {
      return HttpResponse.json(
        { message: 'Não autorizado' },
        { status: 401 }
      );
    }

    if (userId === 'error-user') {
      return HttpResponse.json(
        { message: 'Erro interno' },
        { status: 500 }
      );
    }

    return HttpResponse.json(mockRelatorioFluxoCaixa);
  }),

  // ===== RELATÓRIOS - PROGRESSO OBJETIVOS =====
  http.get(`${API_URL}/relatorios/progresso-objetivos/:userId`, ({ request, params }) => {
    const userIdHeader = request.headers.get('x-user-id');
    const userId = params.userId as string;

    if (!userIdHeader) {
      return HttpResponse.json(
        { message: 'Não autorizado' },
        { status: 401 }
      );
    }

    if (userId === 'error-user') {
      return HttpResponse.json(
        { message: 'Erro interno' },
        { status: 500 }
      );
    }

    return HttpResponse.json(mockRelatorioProgressoObjetivos);
  }),

  // ===== RELATÓRIOS - PATRIMÔNIO LÍQUIDO =====
  http.get(`${API_URL}/relatorios/patrimonio-liquido/:userId`, ({ request, params }) => {
    const userIdHeader = request.headers.get('x-user-id');
    const userId = params.userId as string;

    if (!userIdHeader) {
      return HttpResponse.json(
        { message: 'Não autorizado' },
        { status: 401 }
      );
    }

    if (userId === 'error-user') {
      return HttpResponse.json(
        { message: 'Erro interno' },
        { status: 500 }
      );
    }

    return HttpResponse.json(mockRelatorioPatrimonioLiquido);
  })
];