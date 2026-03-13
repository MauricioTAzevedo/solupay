import '@testing-library/jest-dom'
import { beforeAll, afterEach, afterAll } from 'vitest'
import { server } from './mocks/server'

// Inicializa o MSW antes de todos os testes
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))

// Limpa após cada teste
afterEach(() => server.resetHandlers())

// Fecha após todos os testes
afterAll(() => server.close())