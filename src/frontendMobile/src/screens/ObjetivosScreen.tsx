import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Modal,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from 'react-native-safe-area-context';
import { objetivoApi, type Objetivo } from '../services/objetivo';

const COLORS = {
    navy: "#0B1C33",
    red: "#C51616",
    green: "#42B46B",
    border: "#E7ECF3",
    text: "#0C1A2A",
    subtext: "#5B6472",
    background: "#fff",
};

const Objetivos: React.FC = () => {
    const [objetivos, setObjetivos] = useState<Objetivo[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [novoObjetivo, setNovoObjetivo] = useState({
        tituloObj: '',
        valorAlvo: '',
        dataTerminoObj: '',
        valorAtual: '0',
    });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        carregarObjetivos();
    }, []);

    const carregarObjetivos = async () => {
        try {
            setLoading(true);
            const dados = await objetivoApi.getObjetivos();
            setObjetivos(dados);
        } catch (err) {
            console.error('Erro ao carregar objetivos:', err);
            setObjetivos([]);
        } finally {
            setLoading(false);
        }
    };

    const handleCriarObjetivo = async () => {
        if (!novoObjetivo.tituloObj.trim() || !novoObjetivo.valorAlvo) {
            Alert.alert('Erro', 'Preencha pelo menos título e valor alvo');
            return;
        }

        let dataFormatadaBackend = '';
        if (novoObjetivo.dataTerminoObj) {
            const dataRegex = /^\d{2}\/\d{2}\/\d{4}$/;
            if (!dataRegex.test(novoObjetivo.dataTerminoObj)) {
                Alert.alert('Erro', 'Data deve estar no formato DD/MM/AAAA');
                return;
            }
            const [dia, mes, ano] = novoObjetivo.dataTerminoObj.split('/');
            dataFormatadaBackend = `${ano}-${mes}-${dia}`;
        }

        try {
            setSaving(true);
            await objetivoApi.createObjetivo({
                tituloObj: novoObjetivo.tituloObj,
                valorAlvo: parseFloat(novoObjetivo.valorAlvo.replace(',', '.')),
                valorAtual: parseFloat(novoObjetivo.valorAtual.replace(',', '.') || '0'),
                dataTerminoObj: dataFormatadaBackend || undefined,
                objAlcancado: false,
            });

            setNovoObjetivo({ tituloObj: '', valorAlvo: '', dataTerminoObj: '', valorAtual: '0' });
            setShowForm(false);
            carregarObjetivos();
            Alert.alert('Sucesso', 'Objetivo criado com sucesso!');
        } catch (err) {
            Alert.alert('Erro', 'Erro ao criar objetivo');
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    const calcularProgresso = (valorAtual: number, valorAlvo: number) =>
        Math.min(Math.round((valorAtual / valorAlvo) * 100), 100);

    const formatarMoeda = (valor: number) =>
        valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

    const formatarData = (dataString?: string) => {
        if (!dataString) return 'Sem data definida';
        const data = new Date(dataString);
        return data.toLocaleDateString('pt-BR');
    };

    if (loading) {
        return (
            <SafeAreaView style={[styles.container, styles.center]}>
                <ActivityIndicator size="large" color={COLORS.navy} />
                <Text style={styles.loadingText}>Carregando objetivos...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            {/* Header */}
            <View style={styles.headerRow}>
                <Text style={styles.title}>Objetivos</Text>
                <View style={styles.userPill}>
                    <Ionicons name="person-circle-outline" size={20} color="#fff" />
                    <Text style={styles.userPillText}>Nome Usuário</Text>
                </View>
            </View>

            {/* Lista de Objetivos */}
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {objetivos.map(obj => {
                    const progresso = calcularProgresso(obj.valorAtual, obj.valorAlvo);
                    return (
                        <View key={obj._id} style={styles.objetivoCard}>
                            <View style={styles.objetivoHeader}>
                                <View style={styles.rowLeft}>
                                    <View style={[styles.dot, { backgroundColor: COLORS.green }]} />
                                    <Text style={styles.objetivoTitle} numberOfLines={2}>{obj.tituloObj}</Text>
                                </View>
                                <Text style={styles.percentual}>{progresso}%</Text>
                            </View>

                            <View style={styles.progressBarBackground}>
                                <View
                                    style={[styles.progressBarFill, { width: `${progresso}%` }]}
                                />
                            </View>

                            <View style={styles.valoresContainer}>
                                <View style={styles.valorRow}>
                                    <Text style={styles.valorLabel}>Valor Atual:</Text>
                                    <Text style={styles.valorValue}>{formatarMoeda(obj.valorAtual)}</Text>
                                </View>
                                <View style={styles.valorRow}>
                                    <Text style={styles.valorLabel}>Valor Alvo:</Text>
                                    <Text style={styles.valorValue}>{formatarMoeda(obj.valorAlvo)}</Text>
                                </View>
                                <View style={styles.valorRow}>
                                    <Text style={styles.valorLabel}>Vencimento:</Text>
                                    <Text style={styles.valorValue}>{formatarData(obj.dataTerminoObj)}</Text>
                                </View>
                            </View>

                            {!obj.objAlcancado && (
                                <TouchableOpacity
                                    style={[styles.button, styles.primaryButton]}
                                    onPress={() => Alert.alert('Em breve', 'Funcionalidade de adicionar valor em desenvolvimento')}
                                >
                                    <Text style={styles.buttonText}>Adicionar Valor</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    );
                })}

                {objetivos.length === 0 && (
                    <View style={styles.emptyState}>
                        <Ionicons name="flag-outline" size={48} color={COLORS.subtext} />
                        <Text style={styles.emptyTitle}>Nenhum objetivo criado</Text>
                        <Text style={styles.emptyText}>
                            Crie seu primeiro objetivo financeiro para começar a acompanhar suas metas.
                        </Text>
                    </View>
                )}
            </ScrollView>

            {/* FAB Adicionar */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => setShowForm(true)}
                accessibilityLabel="Adicionar objetivo"
            >
                <Ionicons name="add-outline" size={28} color="#fff" />
            </TouchableOpacity>

            {/* MODAL: Adicionar Objetivo */}
            <Modal
                visible={showForm}
                transparent
                animationType="fade"
                onRequestClose={() => setShowForm(false)}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : undefined}
                    style={styles.modalBackdrop}
                >
                    <View style={styles.modalCard}>
                        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}>
                            <View style={[styles.squareIcon, { backgroundColor: COLORS.green }]}>
                                <Ionicons name="flag-outline" size={18} color="#fff" />
                            </View>
                            <Text style={styles.modalTitle}>Novo Objetivo</Text>
                        </View>

                        <Text style={styles.inputLabel}>Título do Objetivo:</Text>
                        <TextInput
                            placeholder="Ex.: Viagem para Europa"
                            placeholderTextColor="#97A1AF"
                            style={styles.input}
                            value={novoObjetivo.tituloObj}
                            onChangeText={text => setNovoObjetivo({ ...novoObjetivo, tituloObj: text })}
                        />

                        <Text style={styles.inputLabel}>Valor Alvo (R$):</Text>
                        <TextInput
                            placeholder="0,00"
                            keyboardType="decimal-pad"
                            placeholderTextColor="#97A1AF"
                            style={styles.input}
                            value={novoObjetivo.valorAlvo}
                            onChangeText={text => setNovoObjetivo({ ...novoObjetivo, valorAlvo: text })}
                        />

                        <Text style={styles.inputLabel}>Valor Inicial (R$):</Text>
                        <TextInput
                            placeholder="0,00"
                            keyboardType="decimal-pad"
                            placeholderTextColor="#97A1AF"
                            style={styles.input}
                            value={novoObjetivo.valorAtual}
                            onChangeText={text => setNovoObjetivo({ ...novoObjetivo, valorAtual: text })}
                        />

                        <Text style={styles.inputLabel}>Data de Conclusão:</Text>
                        <TextInput
                            placeholder="DD/MM/AAAA"
                            placeholderTextColor="#97A1AF"
                            style={styles.input}
                            value={novoObjetivo.dataTerminoObj}
                            onChangeText={text => setNovoObjetivo({ ...novoObjetivo, dataTerminoObj: text })}
                        />

                        <View style={{ flexDirection: "row", gap: 12, marginTop: 12 }}>
                            <TouchableOpacity
                                style={[styles.btn, styles.btnGhost]}
                                onPress={() => setShowForm(false)}
                                disabled={saving}
                            >
                                <Text style={[styles.btnText, { color: COLORS.text }]}>Cancelar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.btn, { backgroundColor: COLORS.green }]}
                                onPress={handleCriarObjetivo}
                                disabled={saving}
                            >
                                {saving ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={styles.btnText}>Criar</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    center: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 16,
        color: COLORS.subtext,
        fontSize: 16,
    },
    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingTop: 16,
        marginBottom: 16,
    },
    title: {
        fontSize: 22,
        fontWeight: "800",
        color: COLORS.text
    },
    userPill: {
        marginLeft: "auto",
        backgroundColor: COLORS.text,
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 6,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    userPillText: {
        color: "#fff",
        fontWeight: "700",
        fontSize: 12
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 16,
    },
    scrollContent: {
        paddingBottom: 80, // espaçamento para FAB
    },
    objetivoCard: {
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 2,
    },
    objetivoHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12,
    },
    rowLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        flex: 1
    },
    dot: {
        width: 20,
        height: 20,
        borderRadius: 10
    },
    objetivoTitle: {
        color: COLORS.text,
        fontWeight: "700",
        fontSize: 16,
        flex: 1,
    },
    percentual: {
        fontSize: 16,
        fontWeight: "700",
        color: COLORS.text
    },
    progressBarBackground: {
        width: '100%',
        backgroundColor: COLORS.border,
        borderRadius: 6,
        height: 8,
        marginBottom: 16,
    },
    progressBarFill: {
        backgroundColor: COLORS.green,
        height: 8,
        borderRadius: 6,
    },
    valoresContainer: {
        gap: 8,
        marginBottom: 12,
    },
    valorRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    valorLabel: {
        color: COLORS.subtext,
        fontSize: 14,
    },
    valorValue: {
        color: COLORS.text,
        fontWeight: '600',
        fontSize: 14,
    },
    button: {
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: 'center',
    },
    primaryButton: {
        backgroundColor: COLORS.green,
    },
    buttonText: {
        color: 'white',
        fontWeight: '600',
        fontSize: 14,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        paddingHorizontal: 20,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.text,
        marginTop: 16,
        marginBottom: 8,
    },
    emptyText: {
        color: COLORS.subtext,
        textAlign: 'center',
        lineHeight: 20,
    },
    fab: {
        position: "absolute",
        right: 18,
        bottom: 22,
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: COLORS.navy,
        alignItems: "center",
        justifyContent: "center",
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 5,
    },
    modalBackdrop: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.2)",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
    },
    modalCard: {
        width: "100%",
        maxWidth: 420,
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
        padding: 16,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 6,
    },
    squareIcon: {
        width: 34,
        height: 34,
        borderRadius: 8,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 10,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: COLORS.text,
    },
    inputLabel: {
        color: COLORS.text,
        fontWeight: "600",
        marginTop: 12,
        marginBottom: 6,
    },
    input: {
        height: 44,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 8,
        paddingHorizontal: 12,
        fontSize: 15,
        color: COLORS.text,
        backgroundColor: "#fff",
    },
    btn: {
        flex: 1,
        height: 46,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
    },
    btnText: {
        color: "#fff",
        fontWeight: "700",
        fontSize: 15,
    },
    btnGhost: {
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: COLORS.border,
    },
});

export default Objetivos;