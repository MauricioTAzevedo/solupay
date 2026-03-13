import { http, HttpResponse } from 'msw'
import { 
  mockIndicadores, 
  mockDespesasCategoria, 
  mockEconomiaMensal, 
  mockEvolucaoDespesas, 
  mockContasSaldo,
  mockEmptyData 
} from './data'

const API_URL = 'http://localhost:3000'

export const handlers = [
  // Indicadores - sucesso
  http.get(`${API_URL}/indicadores/:userId`, ({ request }) => {
    const url = new URL(request.url)
    const mes = url.searchParams.get('mes')
    const ano = url.searchParams.get('ano')
    
    // Verifica autenticação
    if (!request.headers.get('x-user-id')) {
      return new HttpResponse(null, { status: 401 })
    }

    // Retorna dados vazios para meses sem dados
    if (mes === '11' && ano === '2025') {
      return HttpResponse.json(mockEmptyData.indicadores)
    }

    return HttpResponse.json(mockIndicadores)
  }),

  // Dashboard endpoints
  http.get(`${API_URL}/dashboards/economiaMensal/:userId`, ({ request }) => {
    if (!request.headers.get('x-user-id')) {
      return new HttpResponse(null, { status: 401 })
    }
    return HttpResponse.json(mockEconomiaMensal)
  }),

  http.get(`${API_URL}/dashboards/despesasCategoria/:userId`, ({ request }) => {
    if (!request.headers.get('x-user-id')) {
      return new HttpResponse(null, { status: 401 })
    }
    return HttpResponse.json(mockDespesasCategoria)
  }),

  http.get(`${API_URL}/dashboards/evolucaoDespesas/:userId`, ({ request }) => {
    if (!request.headers.get('x-user-id')) {
      return new HttpResponse(null, { status: 401 })
    }
    return HttpResponse.json(mockEvolucaoDespesas)
  }),

  http.get(`${API_URL}/dashboards/contasSaldo/:userId`, ({ request }) => {
    if (!request.headers.get('x-user-id')) {
      return new HttpResponse(null, { status: 401 })
    }
    return HttpResponse.json(mockContasSaldo)
  }),

  // Endpoint com erro para testar falhas
  http.get(`${API_URL}/indicadores/error-user`, () => {
    return new HttpResponse(null, { status: 500 })
  }),

  // Endpoint não autorizado
  http.get(`${API_URL}/indicadores/unauthorized-user`, () => {
    return new HttpResponse(null, { status: 401 })
  }),
]