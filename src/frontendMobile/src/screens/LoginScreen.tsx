import React, { useState } from 'react';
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
} from 'react-native';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../App';
import api from  '../services/api';
import { saveAuthData } from '../storage/auth';


type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [hidePass, setHidePass] = useState(true);
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !senha.trim()) {
      Alert.alert('Atenção', 'Preencha e-mail e senha.');
      return;
    }
    try {
      setLoading(true);
      const r = await api.post('/auth/login', {
        email: email.toLowerCase().trim(),
        senha,
      });

      const token = r.data?.token || r.data?.accessToken;
      const user = r.data?.user || r.data?.usuario || null;
      
      if (!token) throw new Error('Resposta inválida do servidor');
      if (!user) console.warn('⚠️ Nenhum usuário retornado no login. Verifique a resposta da API.');
      
      await saveAuthData(token, user);
      navigation.replace('Main');
      
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.message ||
        'Não foi possível autenticar.';
      Alert.alert('Erro no login', msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingKeyboardWrapper>
      <View style={styles.card}>
        <Image
          source={require('../../assets/Logo.png')} 
          style={styles.logo}
          resizeMode="contain"
        />

        {/* E-mail */}
        <Text style={styles.label}>E-mail:</Text>
        <TextInput
          style={styles.input}
          placeholder="Digite seu e-mail"
          placeholderTextColor="#97A1AF"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
        />

        {/* Senha */}
        <Text style={[styles.label, { marginTop: 14 }]}>Senha:</Text>
        <View style={styles.passwordWrap}>
          <TextInput
            style={[styles.input, { paddingRight: 42 }]}
            placeholder="Digite sua senha"
            placeholderTextColor="#97A1AF"
            value={senha}
            onChangeText={setSenha}
            secureTextEntry={hidePass}
          />
          <TouchableOpacity
            onPress={() => setHidePass((v) => !v)}
            style={styles.eyeBtn}
            accessibilityLabel={hidePass ? 'Mostrar senha' : 'Ocultar senha'}
          >
            <Ionicons
              name={hidePass ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color="#0C1A2A"
            />
          </TouchableOpacity>
        </View>

        {/* Esqueceu a senha */}
        <TouchableOpacity onPress={() => Alert.alert('Recuperar senha', 'Em breve 😉')}>
          <Text style={styles.forgotText}>Esqueceu a Senha?</Text>
        </TouchableOpacity>

        {/* Botão */}
        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.8 }]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Login</Text>
          )}
        </TouchableOpacity>

        {/* Rodapé */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Não possui uma conta? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Cadastro' as never)}>
            <Text style={styles.footerLink}>Cadastre-se</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingKeyboardWrapper>
  );
}

/** Wrapper só para subir o card quando o teclado abre */
function KeyboardAvoidingKeyboardWrapper({ children }: { children: React.ReactNode }) {
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {children}
    </KeyboardAvoidingView>
  );
}

const NAVY = '#0C1A2A';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  card: {
    width: '88%',
    maxWidth: 520,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E7ECF3',
    backgroundColor: '#fff',
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  logo: {
    alignSelf: 'center',
    width: 220,
    height: 120,
    marginBottom: 6,
  },
  label: {
    fontSize: 14,
    color: NAVY,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: '#E7ECF3',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 15,
    color: NAVY,
    backgroundColor: '#fff',
  },
  passwordWrap: {
    position: 'relative',
  },
  eyeBtn: {
    position: 'absolute',
    right: 10,
    top: 11,
    height: 22,
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  forgotText: {
    marginTop: 8,
    fontSize: 12,
    color: '#5B6472',
  },
  button: {
    height: 46,
    borderRadius: 10,
    backgroundColor: NAVY,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  footer: {
    marginTop: 16,
    flexDirection: 'row',
    alignSelf: 'center',
  },
  footerText: {
    color: '#5B6472',
    fontSize: 12,
  },
  footerLink: {
    fontSize: 12,
    color: NAVY,
    fontWeight: '700',
  },
});
