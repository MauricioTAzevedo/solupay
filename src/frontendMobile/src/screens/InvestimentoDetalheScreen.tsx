import React, { useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, StyleSheet,ScrollView,Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useInvestmentGroup, ITransaction } from '../services/hooks/useInvestmentGroup';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { updateInvestimento, deleteInvestimento } from '../services/investments';
import { EditInvestmentModal } from '../components/EditInvestmentModal';
import { DeleteModal } from '../components/DeleteModal';

type DetalheRouteProp = RouteProp<RootStackParamList, 'InvestimentoDetalhe'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

const formatDate = (dateString?: string): string => {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
  } catch (e) {
    return 'Data Inválida';
  }
};

const TransactionItem = ({ 
  item,
  onEdit, 
  onDelete 
}: { 
  item: ITransaction,
  onEdit: () => void,
  onDelete: () => void,
}) => {
  const isResgate = item._tipoOperacao === 'Resgate';
  const color = isResgate ? '#D90429' : '#16a34a'; 
  const title = isResgate ? 'Resgate' : 'Investimento';
  const icon = isResgate ? 'arrow-down-bold-circle' : 'arrow-up-bold-circle';
  const signal = isResgate ? '-' : '+';

  return (
    <View style={styles.transItem}>
      <View style={styles.transLeft}>
        <MaterialCommunityIcons name={icon} size={32} color={color} />
        <View style={{ marginLeft: 12 }}>
          <Text style={[styles.transTitle, { color: color }]}>{title}</Text>
          <Text style={styles.transDate}>
            {formatDate(item._dataInicio)}
          </Text>
        </View>
      </View>
      <View style={styles.transRight}>
        <Text style={[styles.transValue, { color: color }]}>
          {signal} {formatCurrency(item._valor)}
        </Text>
        <TouchableOpacity style={styles.transIconBtn} onPress={onEdit}>
          <MaterialCommunityIcons name="pencil-outline" size={18} color="#555" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.transIconBtn} onPress={onDelete}>
          <MaterialCommunityIcons name="trash-can-outline" size={18} color="#555" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export const InvestimentoDetalheScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<DetalheRouteProp>();
  const { tipo } = route.params; 
  
  const { group, transactions, isLoading, error, refetch } = useInvestmentGroup(tipo);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<ITransaction | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false); 

  const handleOpenEdit = (item: ITransaction) => {
    setSelectedTransaction(item);
    setIsEditModalOpen(true);
  };
  
  const handleOpenDelete = (item: ITransaction) => {
    setSelectedTransaction(item);
    setIsDeleteModalOpen(true);
  };

  const handleCloseModals = () => {
    setIsEditModalOpen(false);
    setIsDeleteModalOpen(false);
    setSelectedTransaction(null);
  };

  const handleSubmitEdit = async (investmentId: string, payload: any) => {
    setIsSubmitting(true);
    try {
      await updateInvestimento(investmentId, payload);
      handleCloseModals();
      refetch(); 
    } catch (e: any) {
      Alert.alert('Erro ao Editar', e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitDelete = async () => {
    if (!selectedTransaction) return;
    setIsSubmitting(true);
    try {
      await deleteInvestimento(selectedTransaction._id);
      handleCloseModals();
      refetch(); 
    } catch (e: any) {
      Alert.alert('Erro ao Deletar', e.message);
    } finally {
      setIsSubmitting(false);
    }
  };


  if (isLoading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#051634" />
      </View>
    );
  }

  if (error || !group) {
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
    { icon: 'bank', label: 'Banco:', value: group.banco },
    { icon: 'check-circle-outline', label: 'Status:', value: group.status },
    { icon: 'calendar-plus', label: 'Data de Cadastro:', value: formatDate(group._dataInicio) },
    { icon: 'calendar-remove', label: 'Data de Vencimento:', value: formatDate(group._dataVencimento) },
    { icon: 'map-marker-outline', label: 'Objetivo:', value: group.objetivo },
    { icon: 'trending-up', label: 'Rendimento:', value: group.rendimento },
  ];

  return (
    <>
      <EditInvestmentModal
        isOpen={isEditModalOpen}
        isLoading={isSubmitting}
        investment={selectedTransaction}
        onClose={handleCloseModals}
        onSubmit={handleSubmitEdit}
      />
      <DeleteModal
        isOpen={isDeleteModalOpen}
        isLoading={isSubmitting}
        investmentName={selectedTransaction?._tipoInvestimento || ''}
        onClose={handleCloseModals}
        onSubmit={handleSubmitDelete}
      />

      <View style={[styles.container, { paddingTop: insets.top }]}>
        <TouchableOpacity 
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <MaterialCommunityIcons name="chevron-left" size={28} color="#051634" />
            <Text style={styles.backButtonText}>Voltar</Text>
          </TouchableOpacity>
        <ScrollView>
          <View style={styles.card}>
            <View style={styles.header}>
              <MaterialCommunityIcons name="file-document-outline" size={32} color="#051634" />
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.title}>{group._tipoInvestimento}</Text>
                <Text style={styles.saldo}>Saldo: {formatCurrency(group.valorAtual)}</Text>
              </View>
            </View>
            {metaItems.map(item => (
              <View key={item.label} style={styles.metaRow}>
                <MaterialCommunityIcons name={item.icon as any} size={20} color="#555" />
                <Text style={styles.metaLabel}>{item.label}</Text>
                <Text style={styles.metaValue}>{item.value}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.listHeader}>Aportes e Resgates</Text>
          {transactions.length > 0 ? (
            <FlatList
              data={transactions}
              keyExtractor={(item) => item._id}
              renderItem={({ item }) => (
                <TransactionItem 
                  item={item} 
                  onEdit={() => handleOpenEdit(item)}
                  onDelete={() => handleOpenDelete(item)}
                />
              )}
              ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
              contentContainerStyle={{ paddingHorizontal: 16 }}
              scrollEnabled={false} 
            />
          ) : (
            <Text style={styles.emptyText}>Nenhuma transação encontrada.</Text>
          )}
        </ScrollView>
      </View>
    </>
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
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E7ECF3',
    padding: 20,
    margin: 16,
    marginTop: 10,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 16,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#051634',
  },
  saldo: {
    fontSize: 14,
    color: '#555',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  metaLabel: {
    marginLeft: 12,
    fontSize: 14,
    color: '#333',
  },
  metaValue: {
    marginLeft: 4,
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  listHeader: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginHorizontal: 16,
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
  emptyText: {
    textAlign: 'center',
    color: '#6b7280',
    marginTop: 20,
    paddingBottom: 20,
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