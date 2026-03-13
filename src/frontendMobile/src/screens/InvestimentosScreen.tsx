import React, { useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, StyleSheet, Dimensions} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { useInvestments, Investment } from '../services/hooks/useInvestments';
import { useAuthUser } from '../services/hooks/useAuthUser';
import { resgatarInvestimento } from '../services/investments';
import { InvestmentCard } from '../components/InvestmentCard';
import { ResgateModal } from '../components/ResgateModal';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type InvestimentosNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Main'>;

export const InvestimentosScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<InvestimentosNavigationProp>(); 
  
  const { userName, loading: authLoading } = useAuthUser();
  const { investments, isLoading, error, refetch } = useInvestments();

  const totalValue = investments.reduce((sum, inv) => sum + inv.valorAtual, 0);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedInvestment, setSelectedInvestment] = useState<Investment | null>(null);

  const handleOpenResgate = (investment: Investment) => {
    setSelectedInvestment(investment);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedInvestment(null);
  };

  const handleSubmitResgate = async (valor: number, contaId: string) => {
    if (!selectedInvestment || !selectedInvestment._originalId) {
      throw new Error("Investimento não selecionado.");
    }
    
    await resgatarInvestimento(selectedInvestment._originalId, {
      valorResgate: valor,
      _idContaBancaria: contaId,
    });

    handleCloseModal();
    refetch(); 
  };

  const handleOpenDetalhe = (tipo: string) => {
    navigation.navigate('InvestimentoDetalhe', { tipo: tipo });
  };

  const pageIsLoading = isLoading || authLoading;

  if (pageIsLoading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#051634" />
        <Text style={styles.loadingText}>Carregando investimentos...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.center, { padding: 32 }]}>
        <View style={styles.errorBox}>
          <Text style={styles.errorTitle}>Erro</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={refetch} style={styles.errorButton}>
            <Text style={styles.errorButtonText}>Tentar Novamente</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <>
      <ResgateModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        onSubmit={handleSubmitResgate}
        investment={selectedInvestment ? {
          _tipoInvestimento: selectedInvestment._tipoInvestimento,
          valorAtual: selectedInvestment.valorAtual
        } : null}
      />

      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <View style={styles.headerBox}>
            <MaterialCommunityIcons name="chart-bar" size={28} color="#051634" />
            <View style={{ marginLeft: 12 }}>
              <Text style={styles.headerLabel}>Investimentos</Text>
              <Text style={styles.headerValue}>
                {new Intl.NumberFormat('pt-BR', { 
                  style: 'currency', 
                  currency: 'BRL' 
                }).format(totalValue)}
              </Text>
            </View>
          </View>
          
          <View style={styles.userBox}>
            <MaterialCommunityIcons name="account-circle-outline" size={22} color="#051634" />
            <Text style={styles.userName}>{userName}</Text>
          </View>
        </View>

        <View style={styles.body}>
          {investments.length > 0 ? (
            <FlatList
              data={investments}
              keyExtractor={(item) => item._id}
              horizontal={true}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
              ItemSeparatorComponent={() => <View style={{ width: 16 }} />}
              renderItem={({ item }) => (
                <View style={{ width: SCREEN_WIDTH * 0.85 }}> 
                  <InvestmentCard 
                    investment={item} 
                    onOpenResgate={handleOpenResgate}
                    onOpenDetalhe={handleOpenDetalhe}
                  />
                </View>
              )}
            />
          ) : (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>
                Você ainda não tem investimentos
              </Text>
              <Text style={styles.emptyText}>
                Quando você começar a investir, seus ativos aparecerão aqui.
              </Text>
              <TouchableOpacity style={styles.emptyButton}>
                <Text style={styles.emptyButtonText}>Começar a Investir</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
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
  loadingText: {
    marginTop: 16,
    color: '#555',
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerBox: {
    flexDirection: 'row',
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
  headerLabel: {
    color: '#6b7280',
    fontSize: 14,
  },
  headerValue: {
    fontWeight: 'bold',
    color: '#333',
    fontSize: 18,
  },
  userBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  userName: {
    fontWeight: '600',
    fontSize: 16,
  },
  body: {
    flex: 1,
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: 'center',
  },
  emptyBox: {
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E7ECF3',
    padding: 24,
    margin: 16,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  emptyText: {
    color: '#6b7280',
    marginTop: 8,
    textAlign: 'center',
    maxWidth: 300,
  },
  emptyButton: {
    marginTop: 24,
    backgroundColor: '#051634',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: 'white',
    fontWeight: '600',
  },
});