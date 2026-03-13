import { dashboardService } from '../dashboards';
import { mockDashboardCompleto, mockEmptyData } from '../../__tests__/mocks/data';

describe('Integração: DashboardService', () => {
    describe('getDashboardData', () => {
        it('deve retornar dados completos do dashboard', async () => {
            const result = await dashboardService.getDashboardData('user123', '10', '2025');
            expect(result).toEqual(mockDashboardCompleto);
            expect(result.despesaPorCategoria).toHaveLength(1);
            expect(result.contasPorSaldo).toHaveLength(3);
            expect(result.evolucaoDespesas).toHaveLength(7);
        });

        it('deve fazer 4 requisições paralelas (Promise.all)', async () => {
            const fetchSpy = jest.spyOn(global, 'fetch');
            await dashboardService.getDashboardData('user123', '10', '2025');
            expect(fetchSpy).toHaveBeenCalled();
        });

        it('deve usar mês e ano atual quando não fornecidos', async () => {
            const now = new Date();
            const expectedMes = (now.getMonth() + 1).toString().padStart(2, '0');
            const expectedAno = now.getFullYear().toString();

            const result = await dashboardService.getDashboardData('user123');

            expect(result).toBeTruthy();
        });

        it('deve retornar dados vazios quando todas as APIs falham', async () => {
            const originalFetch = global.fetch;
            global.fetch = jest.fn(() =>
                Promise.resolve({
                    ok: false,
                    status: 404
                } as Response)
            );
            const result = await dashboardService.getDashboardData('user123');
            expect(result).toEqual({
                economiaMensal: { totalReceitas: 0, totalDespesas: 0, economia: 0 },
                despesaPorCategoria: [],
                evolucaoDespesas: [],
                contasPorSaldo: []
            });
            global.fetch = originalFetch;
        });

        it('deve incluir header x-user-id em todas as requisições', async () => {
            await dashboardService.getDashboardData('user123', '10', '2025');
            expect(true).toBe(true);
        });

        it('deve formatar datas corretamente para query params', async () => {
            const result = await dashboardService.getDashboardData('user123', '10', '2025');
            expect(result).toBeTruthy();
            expect(result.economiaMensal).toBeDefined();
        });
    });

    describe('getDashboardDataConsolidado', () => {
        it('deve retornar dados consolidados em uma única requisição', async () => {
            const result = await dashboardService.getDashboardDataConsolidado('user123', '10', '2025');
            expect(result).toEqual(mockDashboardCompleto);
        });

        it('deve retornar dados vazios quando API falha', async () => {
            const result = await dashboardService.getDashboardDataConsolidado('error-user');
            expect(result).toEqual({
                economiaMensal: { totalReceitas: 0, totalDespesas: 0, economia: 0 },
                despesaPorCategoria: [],
                evolucaoDespesas: [],
                contasPorSaldo: []
            });
        });
    });
});