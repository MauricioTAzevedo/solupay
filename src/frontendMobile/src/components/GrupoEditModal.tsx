import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator,ScrollView} from 'react-native';
import { PencilIcon } from 'react-native-heroicons/outline';
import { Grupo, UpdateGrupoData } from '../@types/grupo';

type Props = {
  isOpen: boolean;
  isLoading: boolean;
  grupo: Grupo | null;
  onClose: () => void;
  onSubmit: (id: string, data: UpdateGrupoData) => Promise<void>;
};

const getValorNumerico = (valor: any): number => {
    if (typeof valor === 'number') return valor;
    if (valor && valor.$numberDecimal) return parseFloat(valor.$numberDecimal);
    return 0;
};

export const GrupoEditModal = ({ isOpen, isLoading, grupo, onClose, onSubmit }: Props) => {
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [diaPagamento, setDiaPagamento] = useState('');

  useEffect(() => {
    if (grupo) {
      setNome(grupo._nomeGrupo || '');
      setDescricao(grupo._descricao || '');
      setValor(getValorNumerico(grupo.valorRateio).toString() || '0');
      setDiaPagamento(grupo.diaPagamento?.toString() || '10');
    }
  }, [grupo]);

  const handleSubmit = async () => {
    if (!grupo) return;
    
    const payload: UpdateGrupoData = {
      _nomeGrupo: nome,
      _descricao: descricao,
      valorRateio: parseFloat(valor.replace(',', '.')) || 0,
      diaPagamento: parseInt(diaPagamento) || 10,
    };
    
    try {
      await onSubmit(grupo._id, payload);
    } catch (e) {
    }
  };

  return (
    <Modal transparent={true} visible={isOpen} animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.modal}>
            <View style={styles.header}>
              <View style={styles.iconWrapper}>
                <PencilIcon size={24} color="white" />
              </View>
              <Text style={styles.title}>Editar Grupo</Text>
            </View>

            <Text style={styles.label}>Nome do Grupo:</Text>
            <TextInput style={styles.input} value={nome} onChangeText={setNome} />

            <Text style={styles.label}>Descrição:</Text>
            <TextInput style={styles.input} value={descricao} onChangeText={setDescricao} />
            
            <Text style={styles.label}>Valor da Despesa (Total):</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={valor} onChangeText={setValor} />
            
            <Text style={styles.label}>Dia do Pagamento:</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={diaPagamento} onChangeText={setDiaPagamento} />

            <View style={styles.footer}>
              <TouchableOpacity style={[styles.button, styles.buttonCancel]} onPress={onClose} disabled={isLoading}>
                <Text style={[styles.buttonText, styles.buttonTextCancel]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, styles.buttonSubmit]} onPress={handleSubmit} disabled={isLoading}>
                {isLoading ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.buttonText}>Salvar</Text>}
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