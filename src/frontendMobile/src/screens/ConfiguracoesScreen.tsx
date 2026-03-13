import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Modal,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";

import { ModalRelatorio } from "../components/ModalRelatorios";

import { RootStackParamList } from "../../App";
import api from "../services/api";
import { useAuthUser } from "../services/hooks/useAuthUser";

type Props = NativeStackScreenProps<RootStackParamList, "Configuracoes">;

export default function ConfiguracoesScreen({ navigation }: Props) {
  const { userId, userName, userEmail, loading, logout } = useAuthUser();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [viewDataModalVisible, setViewDataModalVisible] = useState(false);
  const [editDataModalVisible, setEditDataModalVisible] = useState(false);
  const [relatorioModalVisible, setRelatorioModalVisible] = useState(false);

  const [saving, setSaving] = useState(false);
  const [loadingUser, setLoadingUser] = useState(true);

  const [userData, setUserData] = useState({ nome: "", email: "" });
  const [editForm, setEditForm] = useState({ nome: "", email: "" });

  // ---------------------------------------------------------
  // 🔹 Carrega dados do backend (preferencialmente)
  // ---------------------------------------------------------
  useEffect(() => {
    if (!loading) {
      loadFromBackend();
    }
  }, [loading]);

  const loadFromBackend = async () => {
    try {
      setLoadingUser(true);

      const response = await api.get("/users/me");
      const backendUser = response.data;

      const dados = {
        nome: backendUser.nome || userName || "",
        email: backendUser.email || userEmail || "",
      };

      setUserData(dados);
      setEditForm(dados);

    } catch (error) {
      console.log("⚠ Falha ao puxar dados do backend, usando dados do hook");

      setUserData({
        nome: userName || "Usuário",
        email: userEmail || "",
      });

      setEditForm({
        nome: userName || "",
        email: userEmail || "",
      });

    } finally {
      setLoadingUser(false);
    }
  };

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      await logout();

      navigation.reset({
        index: 0,
        routes: [{ name: "Login" }],
      });
    } catch {
      Alert.alert("Erro", "Não foi possível sair agora.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  const confirmLogout = () => {
    Alert.alert("Sair", "Tem certeza que deseja sair?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Sair", onPress: handleLogout },
    ]);
  };

  const openEditDataModal = () => {
    setEditForm(userData);
    setEditDataModalVisible(true);
  };

  const handleSaveEdit = async () => {
    if (!editForm.nome.trim() || !editForm.email.trim()) {
      Alert.alert("Erro", "Nome e email são obrigatórios");
      return;
    }

    try {
      setSaving(true);

      console.log("📡 Enviando PUT /users/me", editForm);

      await api.put("/users/me", editForm);
      setUserData(editForm);

      Alert.alert("Sucesso", "Dados atualizados com sucesso!");
      setEditDataModalVisible(false);

    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível salvar as alterações");
    } finally {
      setSaving(false);
    }
  };

  if (loading || loadingUser) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#0B1C33" />
        <Text style={{ marginTop: 12 }}>Carregando dados...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16 }}>
        <Text style={styles.title}>Configurações</Text>

        <View style={s.avatarContainer}>
          <View style={s.avatarCircle}>
            <Ionicons name="person-outline" size={64} color="#fff" />
          </View>
          <Text style={s.userName}>{userData.nome}</Text>
        </View>

        <View style={s.menu}>
          <TouchableOpacity style={s.menuItem} onPress={() => setViewDataModalVisible(true)}>
            <Ionicons name="search-outline" size={20} color="#000" />
            <Text style={s.menuText}>Visualizar Dados</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={s.menuItem}
            onPress={() => setRelatorioModalVisible(true)}
          >
            <Ionicons name="document-text-outline" size={20} color="#000" />
            <Text style={s.menuText}>Gerar Relatórios</Text>
          </TouchableOpacity>


          <TouchableOpacity style={s.menuItem} onPress={openEditDataModal}>
            <Ionicons name="create-outline" size={20} color="#000" />
            <Text style={s.menuText}>Editar Dados</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.menuItem}>
            <Ionicons name="refresh-outline" size={20} color="#C51616" />
            <Text style={[s.menuText, { color: "#C51616", fontWeight: "600" }]}>Zerar Controle</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.menuItem} onPress={confirmLogout} disabled={isLoggingOut}>
            <Ionicons name="log-out-outline" size={20} color="#C51616" />
            <Text style={[s.menuText, { color: "#C51616", fontWeight: "600" }]}>
              {isLoggingOut ? "Saindo..." : "Logout"}
            </Text>
            {isLoggingOut && <ActivityIndicator size="small" color="#C51616" />}
          </TouchableOpacity>

        </View>
      </ScrollView>

      {/* ------------------------ MODAL VISUALIZAR ------------------------ */}
      <Modal visible={viewDataModalVisible} transparent animationType="slide">
        <View style={s.modalBackdrop}>
          <View style={s.modalContent}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Seus Dados</Text>
              <TouchableOpacity onPress={() => setViewDataModalVisible(false)}>
                <Ionicons name="close-outline" size={24} />
              </TouchableOpacity>
            </View>

            <ScrollView style={s.modalBody}>
              <Text style={s.dataLabel}>Nome:</Text>
              <Text style={s.dataValue}>{userData.nome}</Text>

              <Text style={s.dataLabel}>Email:</Text>
              <Text style={s.dataValue}>{userData.email}</Text>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* --------------------------- MODAL EDITAR --------------------------- */}
      <Modal visible={editDataModalVisible} transparent animationType="slide">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={s.modalBackdrop}
        >
          <View style={s.modalContent}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Editar Dados</Text>
              <TouchableOpacity onPress={() => setEditDataModalVisible(false)}>
                <Ionicons name="close-outline" size={24} />
              </TouchableOpacity>
            </View>

            <ScrollView style={s.modalBody}>
              <Text style={s.inputLabel}>Nome</Text>
              <TextInput
                style={s.input}
                value={editForm.nome}
                onChangeText={(t) => setEditForm({ ...editForm, nome: t })}
              />

              <Text style={s.inputLabel}>Email</Text>
              <TextInput
                style={s.input}
                value={editForm.email}
                onChangeText={(t) => setEditForm({ ...editForm, email: t })}
              />
            </ScrollView>

            <View style={s.modalFooter}>
              <TouchableOpacity
                style={s.saveButton}
                onPress={handleSaveEdit}
                disabled={saving}
              >
                {saving ? <ActivityIndicator color="#fff" /> : <Text style={{ color: "#fff" }}>Salvar</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <ModalRelatorio
        visible={relatorioModalVisible}
        onClose={() => setRelatorioModalVisible(false)}
        userId={userId ?? ""}
        userName={userData.nome}
      />
    </SafeAreaView>
  );
}

/* --- ESTILOS --- */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 24, fontWeight: "600", color: "#051634", marginVertical: 16 },
});

const s = StyleSheet.create({
  avatarContainer: { alignItems: "center", marginBottom: 32 },
  avatarCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "#0B1C33",
    justifyContent: "center",
    alignItems: "center",
  },
  userName: { fontSize: 20, fontWeight: "700", color: "#0B1C33", marginTop: 12 },
  menu: { width: "100%", gap: 12 },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E7ECF3",
    borderRadius: 10,
    padding: 14,
  },
  menuText: { marginLeft: 12, fontSize: 16, fontWeight: "500" },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: { backgroundColor: "#fff", width: "100%", borderRadius: 16, maxHeight: "80%" },
  modalHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderColor: "#eee",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  modalTitle: { fontSize: 20, fontWeight: "700" },
  modalBody: { padding: 20 },
  modalFooter: { padding: 20 },
  dataLabel: { fontSize: 14, marginTop: 12, fontWeight: "600" },
  dataValue: { fontSize: 16, marginBottom: 8 },
  inputLabel: { fontSize: 14, marginTop: 16, fontWeight: "600" },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 10, padding: 12, marginTop: 4 },
  saveButton: {
    backgroundColor: "#42B46B",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
});
