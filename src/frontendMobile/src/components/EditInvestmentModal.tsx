import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, ActivityIndicator,ScrollView} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ITransaction } from '../services/hooks/useInvestmentGroup';

type Props = {
  isOpen: boolean;
  isLoading: boolean;
  investment: ITransaction | null;
  onClose: () => void;
  onSubmit: (investmentId: string, payload: any) => Promise<void>;
};

const formatDateToInput = (dateString?: string): string => {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    const year = date.getUTCFullYear();
    const month = (date.getUTCMonth() + 1).toString().padStart(2, '0');
    const day = date.getUTCDate().toString().padStart(2, '0');
    return `${day}/${month}/${year}`;
  } catch (e) {
    return '';
  }
};

export const EditInvestmentModal = ({ isOpen, isLoading, investment, onClose, onSubmit }: Props) => {
  const [contaId, setContaId] = useState('');
  const [objetivoId, setObjetivoId] = useState('');
  const [vencimento, setVencimento] = useState('');
  const [tipo, setTipo] = useState('');
  const [rendimento, setRendimento] = useState('');
  const [valor, setValor] = useState('');

  useEffect(() => {
    if (investment) {
      setContaId(investment._idContaBancaria || '');
      setObjetivoId(investment._idObjetivo || '');
      setVencimento(formatDateToInput(investment._dataVencimento));
      setTipo(investment._tipoInvestimento || '');
      setRendimento('10%'); 
      setValor(investment._valor.toString() || '0');
    }
  }, [investment]);

  const handleSubmit = async () => {
    if (!investment) return;

    const dateParts = vencimento.split('/');
    const dataVencimentoISO = dateParts.length === 3 
      ? new Date(`${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`).toISOString() 
      : new Date().toISOString();

    const payload = {
      _idContaBancaria: contaId,
      _idObjetivo: objetivoId,
      _dataVencimento: dataVencimentoISO,
      _tipoInvestimento: tipo,
      _valor: parseFloat(valor.replace(',', '.')) || 0,
    };
    
    try {
      await onSubmit(investment._id, payload);
    } catch (e) {
    }
  };

  return (
    <Modal
      transparent={true}
      visible={isOpen}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.modal}>
            <View style={styles.header}>
              <View style={styles.iconWrapper}>
                <MaterialCommunityIcons name="pencil-outline" size={24} color="white" />
              </View>
              <Text style={styles.title}>Editar Investimento</Text>
            </View>

            <Text style={styles.label}>Conta Bancária:</Text>
            <TextInput 
              style={styles.input} 
              placeholder="AINDA NAO PEGANDO" 
              value={contaId}
              onChangeText={setContaId}
            />

            <Text style={styles.label}>Vencimento:</Text>
            <TextInput 
              style={styles.input} 
              placeholder="DD/MM/AAAA" 
              value={vencimento}
              onChangeText={setVencimento}
            />
            
            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={styles.label}>Tipo:</Text>
                <TextInput 
                  style={styles.input} 
                  placeholder="Ex: CDB" 
                  value={tipo}
                  onChangeText={setTipo}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={styles.label}>Rendimento:</Text>
                <TextInput 
                  style={styles.input} 
                  placeholder="Ex: 10%" 
                  value={rendimento}
                  onChangeText={setRendimento}
                />
              </View>
            </View>

            <Text style={styles.label}>Saldo (Valor):</Text>
            <TextInput 
              style={styles.input} 
              placeholder="0,00" 
              keyboardType="numeric"
              value={valor}
              onChangeText={setValor}
            />
            
            <View style={styles.footer}>
              <TouchableOpacity 
                style={[styles.button, styles.buttonCancel]} 
                onPress={onClose}
                disabled={isLoading}
              >
                <Text style={[styles.buttonText, styles.buttonTextCancel]}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.button, styles.buttonSubmit]} 
                onPress={handleSubmit}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Adicionar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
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
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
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
    alignItems: 'center',
    marginBottom: 20,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#051634',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#051634',
    marginLeft: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#444',
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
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
  buttonSubmit: {
    backgroundColor: '#051634',
    borderWidth: 1,
    borderColor: '#051634',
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