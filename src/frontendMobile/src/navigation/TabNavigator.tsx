import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View, Text, Dimensions, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  HomeIcon,
  CreditCardIcon,
  ChartBarIcon,
  TagIcon,
  UserIcon,
  UsersIcon,
  FolderIcon,
} from "react-native-heroicons/outline";

import HomeScreen from "../screens/HomeScreen";
import { InvestimentosScreen } from "../screens/InvestimentosScreen";
import ContasScreen from "../screens/ContasScreen";
import ConfiguracoesScreen from "../screens/ConfiguracoesScreen";
import CategoriaScreen from "../screens/CategoriaScreen";
import { GruposScreen } from "@/screens/GruposScreen";
import Objetivos from "@/screens/ObjetivosScreen";


export type BottomTabParamList = {
  Home: undefined;
  Contas: undefined;
  Investimentos: undefined;
  Objetivos: undefined;
  Configuracoes: undefined;
  Grupos: undefined;
  Categorias: undefined;
};

const Tab = createBottomTabNavigator<BottomTabParamList>();

type TabConfig = {
  name: keyof BottomTabParamList;
  icon: React.ComponentType<any>;
  component: React.ComponentType<any>;
};

export const TabNavigator = () => {
  const screenWidth = Dimensions.get("window").width;
  const iconSize = screenWidth < 360 ? 22 : 26;
  const insets = useSafeAreaInsets();

  const primaryColor = "#051634";
  const white = "#FFFFFF";

  const tabs: TabConfig[] = [
    { name: "Grupos", icon: UsersIcon, component: GruposScreen },
    { name: "Objetivos", icon: TagIcon, component: Objetivos },
    { name: "Investimentos", icon: ChartBarIcon, component: InvestimentosScreen },
    { name: "Home", icon: HomeIcon, component: HomeScreen },
    { name: "Contas", icon: CreditCardIcon, component: ContasScreen },
    { name: "Categorias", icon: FolderIcon, component: CategoriaScreen },
    { name: "Configuracoes", icon: UserIcon, component: ConfiguracoesScreen },
  ];

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: primaryColor,
          borderTopWidth: 0,
          height: 55 + insets.bottom,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 10,
          paddingTop: 15,
        },
      }}
    >
      {tabs.map(({ name, icon: Icon, component }) => (
        <Tab.Screen
          key={name}
          name={name}
          component={component}
          options={{
            tabBarIcon: ({ focused }) => (
              <View
                style={[
                  styles.tabIconContainer,
                  {
                    backgroundColor: focused ? white : "transparent",
                    borderColor: white,
                  }
                ]}
              >
                <Icon
                  width={iconSize}
                  height={iconSize}
                  color={focused ? primaryColor : white}
                />
              </View>
            ),
          }}
        />
      ))}
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#051634",
  },
  screenText: {
    fontSize: 20,
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  tabIconContainer: {
    width: 45,
    height: 45,
    borderRadius: 25,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
});