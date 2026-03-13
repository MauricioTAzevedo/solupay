import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, ActivityIndicator,ScrollView} from 'react-native';
import { PlusIcon } from 'react-native-heroicons/outline';
import { CriarGrupoData } from '../@types/grupo';
import { getUser } from '../storage/auth'; 

type Props = {
  isOpen: boolean;
  isLoading: boolean;
  onClose: () => void;
  onSubmit: (data: CriarGrupoData) => Promise<void>;
};

export const GrupoCreateModal = ({ isOpen, isLoading, onClose, onSubmit }: Props) => {
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [membrosInput, setMembrosInput] = useState('');
  const [valorRateio, setValorRateio] = useState('');
  
  const handleSubmit = async () => {
    if (!titulo.trim()) {
      Alert.alert('Erro', 'O título do grupo é obrigatório.');
      return;
    }

    const currentUser = await getUser();
    if (!currentUser || (!currentUser._id && !currentUser.email)) {
        Alert.alert('Erro', 'Não foi possível identificar o usuário. Faça login novamente.');
        return;
    }
    const adminIdentifier = currentUser._id || currentUser.email; 

    const membrosArray = membrosInput.split(',')
                                    .map(m => m.trim())
                                    .filter(m => m !== '');

    if (!membrosArray.includes(adminIdentifier)) {
        membrosArray.push(adminIdentifier);
    }
    
    const valorNum = parseFloat(valorRateio.replace(',', '.')) || 0;

    const payload: CriarGrupoData = {
      _nomeGrupo: titulo,
      _descricao: descricao,
      _membros: membrosArray,
      _permissoes: { admin: adminIdentifier },
      valorRateio: valorNum,
    };
    
    try {
      await onSubmit(payload);
      setTitulo('');
      setDescricao('');
      setValorRateio('');
      setMembrosInput('');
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
                <PlusIcon size={24} color="white" />
              </View>
              <Text style={styles.title}>Criar Novo Grupo</Text>
            </View>

            <Text style={styles.label}>Título:</Text>
            <TextInput style={styles.input} placeholder="Ex: Grupo do Consórcio" value={titulo} onChangeText={setTitulo} />

            <Text style={styles.label}>Descrição:</Text>
            <TextInput style={styles.input} placeholder="Pagamento do carro" value={descricao} onChangeText={setDescricao} />
            
            <Text style={styles.label}>Valor Rateio (Total):</Text>
            <TextInput style={styles.input} placeholder="R$ 0,00" keyboardType="numeric" value={valorRateio} onChangeText={setValorRateio} />

            <Text style={styles.label}>Membros (emails separados por vírgula):</Text>
            <TextInput style={styles.input} placeholder="email1@ex.com, email2@ex.com" value={membrosInput} onChangeText={setMembrosInput} autoCapitalize="none" />
            
            <View style={styles.footer}>
              <TouchableOpacity style={[styles.button, styles.buttonCancel]} onPress={onClose} disabled={isLoading}>
                <Text style={[styles.buttonText, styles.buttonTextCancel]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, styles.buttonSubmit]} onPress={handleSubmit} disabled={isLoading}>
                {isLoading ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.buttonText}>Adicionar</Text>}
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