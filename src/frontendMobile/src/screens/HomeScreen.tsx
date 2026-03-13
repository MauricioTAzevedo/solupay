import React, { useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    Dimensions,
    StyleSheet
} from 'react-native';

import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

import {
    CalendarDaysIcon,
    ArrowLeftCircleIcon,
    ArrowRightCircleIcon,
    ArrowUpIcon,
    ArrowDownIcon,
    ScaleIcon,
    PresentationChartLineIcon,
    UserIcon
} from 'react-native-heroicons/outline';

import { useDashboardData } from '../services/hooks/useDashboards';
import { useIndicadores } from '../services/hooks/useIndicadores';
import { useAuthUser } from '../services/hooks/useAuthUser';

import Loading from '../components/Loading';
import Indicadores from '../components/Indicadores';
import GraficoPizza from '../components/GraficoPizza';
import GraficoBarra from '../components/GraficoBarras';
import GraficoArea from '../components/GraficoArea';

const { width: screenWidth } = Dimensions.get('window');

export default function HomeScreen() {
    const hoje = new Date();
    const [mesAtual, setMesAtual] = useState(String(hoje.getMonth() + 1).padStart(2, '0'));
    const [anoAtual, setAnoAtual] = useState(String(hoje.getFullYear()));
    const [refreshing, setRefreshing] = useState(false);

    const { loading: userLoading, userId, userName } = useAuthUser();
    const { data: dashboardData, loading: dashboardLoading, error: dashboardError, refetch: refetchDashboard } = useDashboardData(userId || '', mesAtual, anoAtual);
    const { loading: indicadoresLoading, error: indicadoresError, indicadores, refetch: refetchIndicadores } = useIndicadores(userId || '', mesAtual, anoAtual);

    const formatarValor = (valor?: number) => {
        if (valor == null || isNaN(valor)) return '0,00';
        return valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const navegarMes = (direcao: 'anterior' | 'proximo') => {
        const mesNum = parseInt(mesAtual);
        const anoNum = parseInt(anoAtual);

        if (direcao === 'proximo') {
            const novoMes = mesNum === 12 ? 1 : mesNum + 1;
            const novoAno = mesNum === 12 ? anoNum + 1 : anoNum;
            setMesAtual(novoMes.toString().padStart(2, '0'));
            setAnoAtual(novoAno.toString());
        } else {
            const novoMes = mesNum === 1 ? 12 : mesNum - 1;
            const novoAno = mesNum === 1 ? anoNum - 1 : anoNum;
            setMesAtual(novoMes.toString().padStart(2, '0'));
            setAnoAtual(novoAno.toString());
        }
    };

    const getNomeMes = (mes: string) => {
        const meses = [
            'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
            'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
        ];
        return meses[parseInt(mes) - 1] || 'Mês Inválido';
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await Promise.all([refetchDashboard(), refetchIndicadores()]);
        setRefreshing(false);
    };

    const hasDashboardData = dashboardData && (
        dashboardData.despesaPorCategoria?.length > 0 ||
        dashboardData.contasPorSaldo?.length > 0 ||
        dashboardData.evolucaoDespesas?.length > 0
    );

    if (userLoading || dashboardLoading || indicadoresLoading) {
        return (
            <View style={styles.loadingContainer}>
                <Loading />
            </View>
        );
    }

    if (!userId) {
        return (
            <View style={styles.centerView}>
                <View style={styles.warningBox}>
                    <Text style={styles.warningTitle}>Atenção: </Text>
                    <Text style={styles.warningText}>
                        Usuário não identificado. Faça login para ver os dados.
                    </Text>
                </View>
            </View>
        );
    }

    if (dashboardError || indicadoresError) {
        const errorMessage = dashboardError || indicadoresError;
        return (
            <View style={styles.centerView}>
                <View style={styles.errorBox}>
                    <Text style={styles.errorTitle}>Erro: </Text>
                    <Text style={styles.errorText}>{errorMessage}</Text>
                </View>

                <TouchableOpacity onPress={onRefresh} style={styles.retryButton}>
                    <Text style={styles.retryButtonText}>Tentar Novamente</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
        >
            <SafeAreaView>
                <View style={styles.inner}>
                    {/* Header */}
                    <View style={styles.headerRow}>

                        {/* Calendário */}
                        <View style={styles.calendarBox}>
                            <CalendarDaysIcon size={24} color="#4B5563" />

                            <TouchableOpacity onPress={() => navegarMes('anterior')} style={styles.navBtn}>
                                <ArrowLeftCircleIcon size={24} color="#4B5563" />
                            </TouchableOpacity>

                            <View style={styles.center}>
                                <Text style={styles.monthText}>{getNomeMes(mesAtual)}</Text>
                                <Text style={styles.monthText}>{anoAtual}</Text>
                            </View>

                            <TouchableOpacity onPress={() => navegarMes('proximo')} style={styles.navBtn}>
                                <ArrowRightCircleIcon size={24} color="#4B5563" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Visão Geral */}
                    <View style={styles.visaoGeralContainer}>
                        <Text style={styles.visaoGeralTitulo}>Visão Geral</Text>

                        <View style={styles.indicadorLinha}>
                            <ArrowUpIcon size={20} color="#16a34a" />
                            <Text style={styles.indicadorTitulo}>Receitas</Text>
                            <Text style={[styles.indicadorValor, { color: "#16a34a" }]}>
                                R$ {formatarValor(indicadores.totalReceitas)}
                            </Text>
                        </View>

                        <View style={styles.indicadorLinha}>
                            <ArrowDownIcon size={20} color="#dc2626" />
                            <Text style={styles.indicadorTitulo}>Despesas</Text>
                            <Text style={[styles.indicadorValor, { color: "#dc2626" }]}>
                                R$ {formatarValor(indicadores.totalDespesas)}
                            </Text>
                        </View>

                        <View style={styles.indicadorLinha}>
                            <ScaleIcon size={20} color="#0f172a" />
                            <Text style={styles.indicadorTitulo}>Balanço</Text>
                            <Text style={[styles.indicadorValor, { color: "#0f172a" }]}>
                                R$ {formatarValor(indicadores.totalGeral)}
                            </Text>
                        </View>

                        <View style={styles.indicadorLinha}>
                            <PresentationChartLineIcon size={20} color="#0f172a" />
                            <Text style={styles.indicadorTitulo}>Investimentos</Text>
                            <Text style={[styles.indicadorValor, { color: "#0f172a" }]}>
                                R$ {formatarValor(indicadores.totalInvestido)}
                            </Text>
                        </View>
                    </View>


                    {/* Gráficos */}
                    {hasDashboardData && (
                        <View style={{ gap: 24 }}>

                            {/* Gráfico Pizza */}
                            <View style={styles.graficoSection}>
                                <Text style={styles.graficoTitle}>Despesa por Categoria</Text>
                                <GraficoPizza
                                    data={dashboardData.despesaPorCategoria}
                                    width={screenWidth - 64}
                                    height={300}
                                    showLegend={true}
                           
                                />
                            </View>

                            {/* Gráfico Barra */}
                            <View style={styles.graficoSection}>
                                <Text style={styles.graficoTitle}>Saldos por Conta</Text>
                                <GraficoBarra
                                    data={dashboardData.contasPorSaldo}
                                    width={screenWidth - 64}
                                    height={300}
                                    xAxisLabel="Contas"
                                    yAxisLabel="Saldo"
                                    ordenarPorSaldo={true}
                                />
                            </View>

                            {/* Gráfico Área */}
                            <View style={styles.graficoSection}>
                                <Text style={styles.graficoTitle}>Evolução de Despesas</Text>
                                <GraficoArea
                                    data={dashboardData.evolucaoDespesas}
                                    height={300}
                                    areaColor="#ef4444"
                                    xAxisLabel="Meses"
                                    yAxisLabel="Valor (R$)"
                                    gradient={true}
                                />
                            </View>

                        </View>
                    )}


                    {!hasDashboardData && (
                        <View style={styles.noDataBox}>
                            <Text style={styles.noDataTitle}>Nenhum dado encontrado</Text>
                            <Text style={styles.noDataText}>
                                Não há dados disponíveis para o período selecionado.
                            </Text>
                        </View>
                    )}
                </View>
            </SafeAreaView>
        </ScrollView>
    );
}

/* ------------------------- */
/*       STYLE SHEET         */
/* ------------------------- */

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f9fafb" },
    inner: { padding: 16 },

    loadingContainer: {
        flex: 1,
        backgroundColor: "#f9fafb",
        justifyContent: "center",
        alignItems: "center",
    },

    centerView: {
        flex: 1,
        backgroundColor: "#f9fafb",
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
    },

    warningBox: {
        backgroundColor: "#fef9c3",
        borderWidth: 1,
        borderColor: "#fcd34d",
        borderRadius: 8,
        padding: 16,
    },
    warningTitle: { color: "#854d0e", fontWeight: "bold", marginBottom: 4 },
    warningText: { color: "#a16207" },

    errorBox: {
        backgroundColor: "#fee2e2",
        borderWidth: 1,
        borderColor: "#f87171",
        borderRadius: 8,
        padding: 16,
        marginBottom: 12,
    },
    errorTitle: { color: "#b91c1c", fontWeight: "bold", marginBottom: 4 },
    errorText: { color: "#dc2626" },

    retryButton: {
        backgroundColor: "#3b82f6",
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
    },
    retryButtonText: {
        color: "white",
        fontWeight: "bold",
    },

    headerRow: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 24,
    },

    calendarBox: {
        backgroundColor: "white",
        flexDirection: "row",
        alignItems: "center",
        padding: 10,
        borderRadius: 8,
        width: 220,
        elevation: 1,
    },
    navBtn: { padding: 8, marginHorizontal: 4 },
    center: { flex: 1, alignItems: "center" },
    monthText: { color: "#111827", fontSize: 14, fontWeight: "600" },

    visaoGeralContainer: {
        backgroundColor: "#FFFFFF",
        padding: 16,
        borderRadius: 12,
        marginBottom: 24,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 4,
        elevation: 2,
    },

    visaoGeralTitulo: {
        fontSize: 18,
        fontWeight: "700",
        color: "#0C1A2A",
        marginBottom: 16,
    },

    indicadorLinha: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 10,
    },

    indicadorTitulo: {
        flex: 1,
        marginLeft: 12,
        fontSize: 16,
        color: "#374151",
        fontWeight: "600",
    },

    indicadorValor: {
        fontSize: 16,
        fontWeight: "700",
    },

    graficoSection: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        gap: 12,
    },
    graficoTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#0C1A2A",
    },    

    noDataBox: {
        backgroundColor: "#eff6ff",
        borderWidth: 1,
        borderColor: "#bfdbfe",
        padding: 24,
        borderRadius: 8,
        alignItems: "center",
    },
    noDataTitle: {
        color: "#1e40af",
        fontSize: 18,
        fontWeight: "600",
        marginBottom: 8,
    },
    noDataText: { color: "#1d4ed8", textAlign: "center" },
});
