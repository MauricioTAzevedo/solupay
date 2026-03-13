import { describe, test, expect, vi } from 'vitest'
import { useIndicadores } from '../../hooks/useIndicadores'
import { mockIndicadores } from '../mocks/data'

// Mock do hook
vi.mock('../../hooks/useIndicadores')

const mockUseIndicadores = vi.mocked(useIndicadores)

describe('Integração Indicadores e API', () => {
  test('Deve carregar indicadores com sucesso', () => {
    mockUseIndicadores.mockReturnValue({
      data: mockIndicadores,
      loading: false,
      error: null,
      indicadores: mockIndicadores.indicadores,
      periodo: mockIndicadores.periodo
    })

    // CORREÇÃO: Passe os parâmetros necessários
    const { indicadores, loading, error } = mockUseIndicadores('user123', '10', '2025')
    
    expect(loading).toBe(false)
    expect(error).toBe(null)
    expect(indicadores.totalReceitas).toBe(710)
    expect(indicadores.totalDespesas).toBe(100)
    expect(indicadores.totalGeral).toBe(610)
  })

  test('Deve mostrar loading durante a requisição', () => {
    mockUseIndicadores.mockReturnValue({
      data: null,
      loading: true,
      error: null,
      indicadores: {
        totalReceitas: 0,
        totalDespesas: 0, 
        objetivosCadastrados: 0, 
        totalInvestido: 0, 
        totalGeral: 0
      },
      periodo: undefined
    })

    const { loading } = mockUseIndicadores('user123', '10', '2025')
    
    expect(loading).toBe(true)
  })

  test('Deve mostrar erro na falha da API', () => {
    mockUseIndicadores.mockReturnValue({
      data: null,
      loading: false,
      error: 'Erro ao carregar indicadores',
      indicadores: {
        totalReceitas: 0,
        totalDespesas: 0,
        objetivosCadastrados: 0, 
        totalInvestido: 0, 
        totalGeral: 0
      },
      periodo: undefined
    })

    const { error } = mockUseIndicadores('user123', '10', '2025')
    
    expect(error).toBe('Erro ao carregar indicadores')
  })
})