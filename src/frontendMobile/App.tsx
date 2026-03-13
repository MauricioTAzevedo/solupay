import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { View, ActivityIndicator } from "react-native";

import { LoginScreen } from "./src/screens/LoginScreen";
import CadastroScreen from "./src/screens/CadastroScreen";
import ContaDetalheScreen from "@/screens/ContaDetalheScreen";
import ConfiguracoesScreen from "@/screens/ConfiguracoesScreen";
import { InvestimentoDetalheScreen } from "./src/screens/InvestimentoDetalheScreen"; 
import { GrupoDetalheScreen } from "./src/screens/GrupoDetalheScreen"; 

import { TabNavigator } from "@/navigation/TabNavigator";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { getToken } from "./src/storage/auth";

export type RootStackParamList = {
  Login: undefined;
  Cadastro: undefined;
  Main: undefined;
  ContaDetalhe: { id: string };
  Configuracoes: undefined;
  InvestimentoDetalhe: { tipo: string }; 
  GrupoDetalhe: { id: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const Splash = () => (
  <View className="flex-1 justify-center items-center">
    <ActivityIndicator size="large" />
  </View>
);

export default function App() {
  const [loading, setLoading] = useState(true);
  const [initialRoute, setInitialRoute] =
    useState<keyof RootStackParamList>("Login");

  useEffect(() => {
    (async () => {
      try {
        const token = await getToken();
        setInitialRoute(token ? "Main" : "Login");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <Splash />;

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName={initialRoute}
          screenOptions={{ headerShown: false }}
        >
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Cadastro" component={CadastroScreen} />
          <Stack.Screen name="Main" component={TabNavigator} />
          <Stack.Screen name="ContaDetalhe" component={ContaDetalheScreen} />
          <Stack.Screen name="Configuracoes" component={ConfiguracoesScreen} />
          <Stack.Screen name="InvestimentoDetalhe" component={InvestimentoDetalheScreen} />
          <Stack.Screen name="GrupoDetalhe" component={GrupoDetalheScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}