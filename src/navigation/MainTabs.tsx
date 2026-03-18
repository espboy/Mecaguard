import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/HomeScreen';
import HistoryScreen from '../screens/HistoryScreen';
import VehiclesScreen from '../screens/VehiclesScreen';
import HelpScreen from '../screens/HelpScreen';

export type MainTabParamList = {
  Inicio: undefined;
  Historial: undefined;
  Vehiculos: undefined;
  Ayuda: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerTitleAlign: 'center',
      }}
    >
      <Tab.Screen name="Inicio" component={HomeScreen} />
      <Tab.Screen name="Historial" component={HistoryScreen} />
      <Tab.Screen name="Vehiculos" component={VehiclesScreen} />
      <Tab.Screen name="Ayuda" component={HelpScreen} />
    </Tab.Navigator>
  );
}