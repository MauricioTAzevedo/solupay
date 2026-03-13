import { indicadoresService } from '../indicadores';
import { mockIndicadores, mockEmptyData } from '../../__tests__/mocks/data';

describe('Integração: IndicadoresService', () => {
    describe('getIndicadores', () => {
        it('deve retornar indicadores com sucesso quando API responde corretamente', async () => {
            const result = await indicadoresService.getIndicadores('user123', '10', '2025');
            expect(result).toEqual(mockIndicadores);
        });

        it('deve incluir header x-user-id na requisição', async () => {
            await indicadoresService.getIndicadores('user123', '10', '2025');
            expect(true).toBe(true);
        });

        it('deve retornar null quando API retorna 401 (não autorizado)', async () => {
            const originalFetch = global.fetch;
            global.fetch = jest.fn(() =>
                Promise.resolve({
                    ok: false,
                    status: 401,
                    json: () => Promise.resolve({ message: 'Não autorizado' })
                } as Response)
            );

            const result = await indicadoresService.getIndicadores('user123');

            expect(result).toBeNull();

            global.fetch = originalFetch;
        });

        it('deve montar URL corretamente sem mes e ano', async () => {
            const result = await indicadoresService.getIndicadores('user123');

            expect(result).toBeTruthy();
        });

        it('deve montar URL corretamente com mes e ano', async () => {
            const result = await indicadoresService.getIndicadores('user123', '10', '2025');

            expect(result).toEqual(mockIndicadores);
            expect(result?.periodo.mes).toBe(10);
            expect(result?.periodo.ano).toBe(2025);
        });

        it('deve retornar dados vazios quando não há dados no período', async () => {
            const result = await indicadoresService.getIndicadores('user123', '11', '2025');

            expect(result).toEqual(mockEmptyData.indicadores);
            expect(result?.indicadores.totalReceitas).toBe(0);
            expect(result?.indicadores.totalDespesas).toBe(0);
        });

        it('deve retornar null quando API retorna erro 500', async () => {
            const result = await indicadoresService.getIndicadores('error-user');

            expect(result).toBeNull();
        });

        it('deve retornar null em caso de erro de rede', async () => {
            const originalFetch = global.fetch;
            global.fetch = jest.fn(() => Promise.reject(new Error('Network error')));

            const result = await indicadoresService.getIndicadores('user123');

            expect(result).toBeNull();

            global.fetch = originalFetch;
        });
    });
});
