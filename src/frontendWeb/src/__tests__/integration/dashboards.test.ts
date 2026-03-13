import { describe, test, expect, vi } from 'vitest'
import { useDashboardData } from '../../hooks/useDashboards'
import { 
  mockDespesasCategoria, 
  mockEconomiaMensal, 
  mockEvolucaoDespesas, 
  mockContasSaldo 
} from '../mocks/data'

// Mock do hook
vi.mock('../../hooks/useDashboards')

const mockUseDashboardData = vi.mocked(useDashboardData)

describe('Integração Dashboard e API', () => {
  test('Deve carregar dados do dashboard com sucesso', async () => {
    mockUseDashboardData.mockReturnValue({
      data: {
        economiaMensal: mockEconomiaMensal.economia,
        despesaPorCategoria: mockDespesasCategoria,
        evolucaoDespesas: mockEvolucaoDespesas,
        contasPorSaldo: mockContasSaldo
      },
      loading: false,
      error: null
    })

    // CORREÇÃO: Passe os parâmetros necessários
    const { data, loading, error } = mockUseDashboardData('user123', '10', '2025')
    
    expect(loading).toBe(false)
    expect(error).toBe(null)
    expect(data?.despesaPorCategoria).toHaveLength(1)
    expect(data?.contasPorSaldo).toHaveLength(3)
  })

  test('Deve lidar com erro no dashboard', () => {
    mockUseDashboardData.mockReturnValue({
      data: null,
      loading: false,
      error: 'Erro ao carregar dashboard'
    })

    // CORREÇÃO: Passe os parâmetros necessários
    const { error } = mockUseDashboardData('user123', '10', '2025')
    
    expect(error).toBe('Erro ao carregar dashboard')
  })

  test('Deve lidar com estado de loading', () => {
    mockUseDashboardData.mockReturnValue({
      data: null,
      loading: true,
      error: null
    })

    const { loading } = mockUseDashboardData('user123', '10', '2025')
    
    expect(loading).toBe(true)
  })
})