import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, StyleSheet,ScrollView,Alert} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Grupo } from '../@types/grupo';
import { fetchGrupoById } from '../services/grupos'; 

type DetalheRouteProp = RouteProp<RootStackParamList, 'GrupoDetalhe'> & {
  params: { id: string };
};
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

// Helpers
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};
const formatDate = (dateString?: string): string => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
};
const getValorNumerico = (valor: any): number => {
  if (typeof valor === 'number') return valor;
  if (valor && valor.$numberDecimal) return parseFloat(valor.$numberDecimal);
  return 0;
};

const mockMembrosContribuicoes = [
  { id: '1', nome: 'Membro 1', valor: 350, status: 'pago' },
  { id: '2', nome: 'Membro 2', valor: 250, status: 'pago' },
  { id: '3', nome: 'Membro 1', valor: 400, status: 'pago' },
];
const totalAcumulado = mockMembrosContribuicoes.reduce((acc, membro) => acc + membro.valor, 0);

const MemberItem = ({ item }: { item: typeof mockMembrosContribuicoes[0] }) => {
  const isPago = item.status === 'pago';
  const color = isPago ? '#16a34a' : '#D90429'; 
  const icon = isPago ? 'arrow-up-bold-circle' : 'arrow-down-bold-circle';

  return (
    <View style={styles.transItem}>
      <View style={styles.transLeft}>
        <MaterialCommunityIcons name={icon} size={32} color={color} />
        <View style={{ marginLeft: 12 }}>
          <Text style={[styles.transTitle, { color: color }]}>{item.nome}</Text>
        </View>
      </View>
      <View style={styles.transRight}>
        <Text style={[styles.transValue, { color: color }]}>
          {formatCurrency(item.valor)}
        </Text>
        <TouchableOpacity style={styles.transIconBtn}>
          <MaterialCommunityIcons name="pencil-outline" size={18} color="#555" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.transIconBtn}>
          <MaterialCommunityIcons name="trash-can-outline" size={18} color="#555" />
        </TouchableOpacity>
      </View>
    </View>
  );
};


export const GrupoDetalheScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<DetalheRouteProp>();
  const { id } = route.params; 
  
  const [grupo, setGrupo] = useState<Grupo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError("ID do grupo não fornecido.");
      setIsLoading(false);
      return;
    }
    const carregarGrupo = async () => {
      try {
        setIsLoading(true);
        const data = await fetchGrupoById(id);
        setGrupo(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro ao carregar dados.");
      } finally {
        setIsLoading(false);
      }
    };
    carregarGrupo();
  }, [id]);

  if (isLoading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#051634" />
      </View>
    );
  }

  if (error || !grupo) {
    return (
      <View style={[styles.container, styles.center, { padding: 32 }]}>
        <View style={styles.errorBox}>
          <Text style={styles.errorTitle}>Erro</Text>
          <Text style={styles.errorText}>{error || 'Grupo não encontrado.'}</Text>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.errorButton}>
            <Text style={styles.errorButtonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const metaItems = [
    { icon: 'information-outline', label: 'Descrição:', value: grupo._descricao },
    { icon: 'calendar-plus', label: 'Criação:', value: formatDate(grupo._dataCriacao) },
    { icon: 'check-circle-outline', label: 'Status:', value: "Ativa" },
    { icon: 'account-group-outline', label: 'Membros:', value: grupo._membros?.length || 0 },
    { icon: 'arrow-down-bold-circle-outline', label: 'Despesa:', value: formatCurrency(getValorNumerico(grupo.valorRateio)), color: '#D90429' },
    { icon: 'calendar-clock', label: 'Pagamento:', value: `Dia ${grupo.diaPagamento || 10}` },
    { icon: 'calendar-remove-outline', label: 'Vencimento:', value: formatDate(grupo.dataVencimento) },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
       <TouchableOpacity 
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <MaterialCommunityIcons name="chevron-left" size={28} color="#051634" />
          <Text style={styles.backButtonText}>Voltar</Text>
        </TouchableOpacity>
      <ScrollView>
        <View style={styles.mainHeader}>
            <MaterialCommunityIcons name="account-group-outline" size={32} color="#051634" />
            <Text style={styles.mainTitle}>{grupo._nomeGrupo}</Text>
            <View style={styles.totalBox}>
                <Text style={styles.totalLabel}>Total Acumulado:</Text>
                <Text style={styles.totalValue}>{formatCurrency(totalAcumulado)}</Text>
            </View>
        </View>

        <View style={styles.card}>
          {metaItems.map(item => (
            <View key={item.label} style={styles.metaRow}>
              <MaterialCommunityIcons name={item.icon as any} size={20} color={item.color || "#555"} />
              <Text style={styles.metaLabel}>{item.label}</Text>
              <Text style={[styles.metaValue, { color: item.color || '#333' }]}>{item.value}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.listHeader}>Contribuições dos Membros</Text>
        <FlatList
            data={mockMembrosContribuicoes}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <MemberItem item={item} />}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 80 }}
            scrollEnabled={false} 
          />
      </ScrollView>

      <TouchableOpacity
          style={styles.fab}
          onPress={() => Alert.alert('WIP', 'Modal de adicionar contribuição.')}
        >
          <MaterialCommunityIcons name="plus" size={32} color="white" />
        </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6fa',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#051634',
    marginLeft: 4,
  },
  mainHeader: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  mainTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#051634',
    flex: 1,
    marginLeft: 12,
  },
  totalBox: {
    backgroundColor: 'white',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E7ECF3',
    alignItems: 'flex-end',
  },
  totalLabel: {
    fontSize: 12,
    color: '#555',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E7ECF3',
    padding: 20,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12,
  },
  metaLabel: {
    fontSize: 14,
    color: '#333',
  },
  metaValue: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1, 
    textAlign: 'right',
  },
  listHeader: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 12,
  },
  transItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E7ECF3',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  transLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  transTitle: {
    fontWeight: '600',
  },
  transDate: {
    fontSize: 12,
    color: '#6b7280',
  },
  transRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  transValue: {
    fontWeight: 'bold',
    fontSize: 14,
    marginRight: 8,
  },
  transIconBtn: {
    padding: 4,
    marginLeft: 4,
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#051634',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
  errorBox: {
    backgroundColor: '#fff0f0',
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fdd',
    alignItems: 'center',
  },
  errorTitle: {
    color: '#d00',
    fontSize: 18,
    fontWeight: '600',
  },
  errorText: {
    color: '#d00',
    marginTop: 8,
    textAlign: 'center',
  },
  errorButton: {
    marginTop: 16,
    backgroundColor: '#051634',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  errorButtonText: {
    color: 'white',
    fontWeight: '600',
  },
});