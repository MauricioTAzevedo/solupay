import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

type Props = {
  isOpen: boolean;
  isLoading: boolean;
  investmentName: string;
  onClose: () => void;
  onSubmit: () => Promise<void>;
};

export const DeleteModal = ({ isOpen, isLoading, investmentName, onClose, onSubmit }: Props) => {

  const handleSubmit = async () => {
    try {
      await onSubmit();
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
        <View style={styles.modal}>
          
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <MaterialCommunityIcons name="file-document-outline" size={28} color="#051634" />
              <Text style={styles.title}>{investmentName}</Text>
            </View>
            <View style={styles.iconWrapper}>
              <MaterialCommunityIcons name="trash-can-outline" size={24} color="#051634" />
            </View>
          </View>

          <Text style={styles.confirmationText}>
            Tem certeza que deseja deletar o investimento?
          </Text>

          <View style={styles.footer}>
            <TouchableOpacity 
              style={[styles.button, styles.buttonCancel]} 
              onPress={onClose}
              disabled={isLoading}
            >
              <Text style={[styles.buttonText, styles.buttonTextCancel]}>Cancelar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.button, styles.buttonDelete]} 
              onPress={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Deletar</Text>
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
  confirmationText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    marginVertical: 20,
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
  buttonDelete: {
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