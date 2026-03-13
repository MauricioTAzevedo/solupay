import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Investment } from '../services/hooks/useInvestments';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (valor: number, contaId: string) => Promise<void>;
  investment: Pick<Investment, '_tipoInvestimento' | 'valorAtual'> | null;
};

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const ResgateModal = ({ isOpen, onClose, onSubmit, investment }: Props) => {
  const [valor, setValor] = useState('');
  const [contaId, setContaId] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    const valorNum = parseFloat(valor.replace(',', '.'));
    if (!valorNum || valorNum <= 0) {
      Alert.alert('Erro', 'Por favor, insira um valor válido.');
      return;
    }
    if (investment && valorNum > investment.valorAtual) {
      Alert.alert('Erro', 'O valor do resgate não pode ser maior que o valor atual.');
      return;
    }
    if (!contaId.trim()) {
      Alert.alert('Erro', 'Por favor, insira o ID da conta de destino.');
      return;
    }
    
    setLoading(true);
    try {
      await onSubmit(valorNum, contaId.trim());
    } catch (error: any) {
      Alert.alert('Erro no Resgate', error.message);
    } finally {
      setLoading(false);
    }
  };
  
  const valorFormatado = formatCurrency(investment?.valorAtual || 0);

  return (
    <Modal
      transparent={true}
      visible={isOpen}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <MaterialCommunityIcons name="file-document-outline" size={28} color="#051634" />
              <Text style={styles.title}>{investment?._tipoInvestimento}</Text>
            </View>
            <View style={styles.iconWrapper}>
              <MaterialCommunityIcons name="arrow-down-bold-box-outline" size={24} color="#051634" />
            </View>
          </View>

          <View style={styles.body}>
            <View style={styles.valorAtualRow}>
              <Text style={styles.valorLabel}>Valor Atual:</Text>
              <Text style={styles.valorValue}>{valorFormatado}</Text>
            </View>

            <Text style={styles.inputLabel}>Valor:</Text>
            <TextInput
              style={styles.input}
              placeholder="0,00"
              placeholderTextColor="#aaa"
              keyboardType="numeric"
              value={valor}
              onChangeText={setValor}
            />
          </View>

          <Text style={styles.confirmationText}>
            Tem certeza que deseja resgatar esse valor?
          </Text>

          <View style={styles.footer}>
            <TouchableOpacity 
              style={[styles.button, styles.buttonCancel]} 
              onPress={onClose}
              disabled={loading}
            >
              <Text style={[styles.buttonText, styles.buttonTextCancel]}>Cancelar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.button, styles.buttonResgatar]} 
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Resgatar</Text>
              )}
            </TouchableOpacity>
          </View>
          
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 16,
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: 12,
    width: '100%',
    maxWidth: 400,
    paddingVertical: 20,
    paddingHorizontal: 24,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1, 
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#051634',
    marginLeft: 10,
    flexShrink: 1, 
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#051634',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  body: {
    marginBottom: 16,
  },
  valorAtualRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  valorLabel: {
    fontSize: 16,
    color: '#333',
  },
  valorValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#28a745', 
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#444',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
    textAlign: 'right', 
  },
  confirmationText: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1, 
    paddingVertical: 14,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonCancel: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#051634',
    marginRight: 8, 
  },
  buttonResgatar: {
    backgroundColor: '#D90429', 
    borderWidth: 1,
    borderColor: '#D90429',
    marginLeft: 8, 
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonTextCancel: {
    color: '#051634', 
  },
});