import React, { useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, StyleSheet,Alert} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { useAuthUser } from '../services/hooks/useAuthUser';
import { useGrupos } from '../services/hooks/useGrupos';
import { GrupoCard } from '../components/GrupoCard';
import { GrupoCreateModal } from '../components/GrupoCreateModal';
import { GrupoEditModal } from '../components/GrupoEditModal';
import { GrupoDeleteModal } from '../components/GrupoDeleteModal';
import { criarGrupo, atualizarGrupo, deletarGrupo } from '../services/grupos';
import { CriarGrupoData, Grupo, UpdateGrupoData } from '../@types/grupo';
import { PlusIcon, UserIcon } from 'react-native-heroicons/outline';

type GruposNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const GruposScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<GruposNavigationProp>(); 
  const { userName, loading: userLoading } = useAuthUser();
  const { grupos, isLoading, error, mutate } = useGrupos();

  const [criarModalOpen, setCriarModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedGrupo, setSelectedGrupo] = useState<Grupo | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOpenCriarModal = () => setCriarModalOpen(true);
  const handleCloseCriarModal = () => setCriarModalOpen(false);

  const handleOpenEditModal = (grupo: Grupo) => {
    setSelectedGrupo(grupo);
    setIsEditModalOpen(true);
  };
  const handleCloseEditModal = () => {
    setSelectedGrupo(null);
    setIsEditModalOpen(false);
  };

  const handleOpenDeleteModal = (grupo: Grupo) => {
    setSelectedGrupo(grupo);
    setIsDeleteModalOpen(true);
  };
  const handleCloseDeleteModal = () => {
    setSelectedGrupo(null);
    setIsDeleteModalOpen(false);
  };
  
  const handleOpenDetalhe = (id: string) => {
    navigation.navigate('GrupoDetalhe', { id: id }); 
  };

  const handleSubmitCriarGrupo = async (data: CriarGrupoData) => {
    setIsSubmitting(true);
    try {
      await criarGrupo(data);
      handleCloseCriarModal();
      mutate();
    } catch (err: any) {
      Alert.alert('Erro ao Criar', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitEditGrupo = async (id: string, data: UpdateGrupoData) => {
    setIsSubmitting(true);
    try {
      await atualizarGrupo(id, data);
      handleCloseEditModal();
      mutate();
    } catch (err: any) {
      Alert.alert('Erro ao Editar', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitDeleteGrupo = async (id: string) => {
    setIsSubmitting(true);
    try {
      await deletarGrupo(id);
      handleCloseDeleteModal();
      mutate();
    } catch (err: any) {
      Alert.alert('Erro ao Deletar', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const pageIsLoading = userLoading || isLoading;

  return (
    <>
      <GrupoCreateModal
        isOpen={criarModalOpen}
        isLoading={isSubmitting}
        onClose={handleCloseCriarModal}
        onSubmit={handleSubmitCriarGrupo}
      />
      <GrupoEditModal
        isOpen={isEditModalOpen}
        isLoading={isSubmitting}
        grupo={selectedGrupo}
        onClose={handleCloseEditModal}
        onSubmit={handleSubmitEditGrupo}
      />
      <GrupoDeleteModal
        isOpen={isDeleteModalOpen}
        isLoading={isSubmitting}
        grupo={selectedGrupo}
        onClose={handleCloseDeleteModal}
        onConfirm={handleSubmitDeleteGrupo}
      />

      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <View style={styles.headerBox}>
            <MaterialCommunityIcons name="account-group-outline" size={28} color="#0D3B66" />
            <View style={{ marginLeft: 12 }}>
              <Text style={styles.headerLabel}>Grupos</Text>
              <Text style={styles.headerValue}>
                {pageIsLoading ? '...' : grupos.length}
              </Text>
            </View>
          </View>
          <View style={styles.userBox}>
            <UserIcon size={22} color="#051634" />
            <Text style={styles.userName}>{userName}</Text>
          </View>
        </View>

        {pageIsLoading && (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#051634" />
            <Text style={styles.loadingText}>Carregando...</Text>
          </View>
        )}

        {error && !pageIsLoading && (
          <View style={styles.center}>
            <Text style={styles.errorText}>Erro: {error}</Text>
          </View>
        )}

        {!pageIsLoading && !error && (
          <FlatList
            data={grupos}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <GrupoCard
                grupo={item}
                onEditClick={handleOpenEditModal}
                onDeleteClick={handleOpenDeleteModal}
                onDetalheClick={handleOpenDetalhe}
              />
            )}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>Você ainda não participa de grupos</Text>
                <Text style={styles.emptyText}>Crie um grupo ou peça para ser adicionado.</Text>
              </View>
            }
          />
        )}

        <TouchableOpacity
          style={styles.fab}
          onPress={handleOpenCriarModal}
          disabled={isSubmitting}
        >
          <PlusIcon size={32} color="white" />
        </TouchableOpacity>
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
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#555',
  },
  errorText: {
    color: '#D90429',
    fontSize: 16,
    textAlign: 'center',
    padding: 20,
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
    fontSize: 22,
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
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 80, 
  },
  emptyBox: {
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E7ECF3',
    padding: 24,
    margin: 16,
    marginTop: 40,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  emptyText: {
    color: '#6b7280',
    marginTop: 8,
    textAlign: 'center',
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
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
});