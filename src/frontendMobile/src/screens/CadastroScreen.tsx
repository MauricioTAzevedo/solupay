import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { RootStackParamList } from "../../App";
import api from "../services/api"; // instância Axios apontando para o backend

type Props = NativeStackScreenProps<RootStackParamList, "Cadastro">;

export default function CadastroScreen({ navigation }: Props) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [hidePass, setHidePass] = useState(true);
  const [hidePass2, setHidePass2] = useState(true);
  const [loading, setLoading] = useState(false);

  async function handleCadastro() {
    // validações simples, iguais à ideia do RegisterPage
    if (!nome.trim()) {
      Alert.alert("Atenção", "Preencha o nome.");
      return;
    }
    if (!email.trim()) {
      Alert.alert("Atenção", "Preencha o e-mail.");
      return;
    }
    if (senha.length < 4) {
      Alert.alert("Atenção", "A senha deve ter ao menos 4 caracteres.");
      return;
    }
    if (!senha.trim() || !confirmar.trim()) {
      Alert.alert("Atenção", "Preencha a senha e a confirmação.");
      return;
    }
    if (senha !== confirmar) {
      Alert.alert("Atenção", "As senhas não coincidem.");
      return;
    }

    try {
      setLoading(true);

      // payload compatível com o backend que o RegisterPage usa
      const payload = {
        nome: nome.trim(),
        email: email.toLowerCase().trim(),
        senha,
        confirmPassword: confirmar,
      };

      // mesma rota que o RegisterPage usa: /auth/register
      const res = await api.post("/auth/register", payload);

      console.log("Cadastro bem-sucedido (mobile):", res.data);

      Alert.alert("Tudo certo!", "Cadastro realizado com sucesso.", [
        { text: "OK", onPress: () => navigation.replace("Login") },
      ]);
    } catch (err: any) {
      console.error("Erro no cadastro (mobile):", err);

      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Falha ao cadastrar. Tente novamente.";

      Alert.alert("Erro", msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.card}>
        <Image
          source={require("../../assets/Logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={styles.label}>Nome:</Text>
        <TextInput
          style={styles.input}
          placeholder="Seu nome"
          placeholderTextColor="#97A1AF"
          value={nome}
          onChangeText={setNome}
        />

        <Text style={[styles.label, { marginTop: 10 }]}>E-mail:</Text>
        <TextInput
          style={styles.input}
          placeholder="name@email.com"
          placeholderTextColor="#97A1AF"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
        />

        <Text style={[styles.label, { marginTop: 10 }]}>Senha:</Text>
        <View style={styles.passwordWrap}>
          <TextInput
            style={[styles.input, { paddingRight: 42 }]}
            placeholder="Crie uma senha"
            placeholderTextColor="#97A1AF"
            value={senha}
            onChangeText={setSenha}
            secureTextEntry={hidePass}
          />
          <TouchableOpacity
            onPress={() => setHidePass((v) => !v)}
            style={styles.eyeBtn}
          >
            <Ionicons
              name={hidePass ? "eye-outline" : "eye-off-outline"}
              size={20}
              color="#0C1A2A"
            />
          </TouchableOpacity>
        </View>

        <Text style={[styles.label, { marginTop: 10 }]}>
          Confirmar Senha:
        </Text>
        <View style={styles.passwordWrap}>
          <TextInput
            style={[styles.input, { paddingRight: 42 }]}
            placeholder="Repita a senha"
            placeholderTextColor="#97A1AF"
            value={confirmar}
            onChangeText={setConfirmar}
            secureTextEntry={hidePass2}
          />
          <TouchableOpacity
            onPress={() => setHidePass2((v) => !v)}
            style={styles.eyeBtn}
          >
            <Ionicons
              name={hidePass2 ? "eye-outline" : "eye-off-outline"}
              size={20}
              color="#0C1A2A"
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.8 }]}
          onPress={handleCadastro}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Cadastro</Text>
          )}
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Já possui uma conta? </Text>
          <TouchableOpacity onPress={() => navigation.replace("Login")}>
            <Text style={styles.footerLink}>Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const NAVY = "#0C1A2A";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  card: {
    width: "88%",
    maxWidth: 520,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E7ECF3",
    backgroundColor: "#fff",
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  logo: { alignSelf: "center", width: 220, height: 120, marginBottom: 6 },
  label: { fontSize: 14, color: NAVY, fontWeight: "600", marginBottom: 6 },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: "#E7ECF3",
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 15,
    color: NAVY,
    backgroundColor: "#fff",
  },
  passwordWrap: { position: "relative" },
  eyeBtn: {
    position: "absolute",
    right: 10,
    top: 11,
    height: 22,
    width: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  button: {
    height: 46,
    borderRadius: 10,
    backgroundColor: "#2E7D32",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 18,
  },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  footer: { marginTop: 16, flexDirection: "row", alignSelf: "center" },
  footerText: { color: "#5B6472", fontSize: 12 },
  footerLink: { fontSize: 12, color: NAVY, fontWeight: "700" },
});
