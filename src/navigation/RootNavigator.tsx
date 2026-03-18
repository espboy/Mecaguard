import React from 'react';
import {createStackNavigator} from '@react-navigation/stack';

import SplashScreen from '../screens/SplashScreen';
import MainTabs from './MainTabs';

import ConnectScannerScreen from '../screens/ConnectScannerScreen';
import QuickDiagnosisScanScreen from '../screens/QuickDiagnosisScanScreen';
import UsedCarRiskScanScreen from '../screens/UsedCarRiskScanScreen';

import VehicleSetupScreen from '../screens/VehicleSetupScreen';
import ActionChecklistScreen from '../screens/ActionChecklistScreen';

import ReportDetailScreen from '../screens/ReportDetailScreen';
import PurchaseRecommendationScreen from '../screens/PurchaseRecommendationScreen';
import WorkshopOptionsScreen from '../screens/WorkshopOptionsScreen';

import UsedCarRiskModeScreen from '../screens/UsedCarRiskModeScreen';
import UsedCarRiskQuestionsScreen from '../screens/UsedCarRiskQuestionsScreen';
import UsedCarRiskQuestionsResultScreen from '../screens/UsedCarRiskQuestionsResultScreen';

import ProScreen from '../screens/ProScreen';
import ImportPdfScreen from '../screens/ImportPdfScreen';
import PlanDetailScreen from '../screens/PlanDetailScreen';

import VehicleDetectedScreen from '../screens/VehicleDetectedScreen';
import GroupDetailScreen from '../screens/GroupDetailScreen';

export type RootStackParamList = {
  Splash: undefined;
  MainTabs: undefined;

  ConnectScanner: {mode: 'quick' | 'usedcar'};
  QuickDiagnosisScan: undefined;
  UsedCarRiskScan: undefined;

  VehicleSetup: undefined;
  ActionChecklist: undefined;

  ReportDetail: {item: any} | undefined;
  PurchaseRecommendation: undefined;
  WorkshopOptions: undefined;

  UsedCarRiskMode: undefined;
  UsedCarRiskQuestions: undefined;
  UsedCarRiskQuestionsResult: {
    score: number;
    maxScore: number;
    level: 'low' | 'medium' | 'high';
    label: string;
  };

  ImportPdf: undefined;

  PlanDetail: {
    title: string;
    lines: string[];
  };

  VehicleDetected: {
    scope: 'repair' | 'purchase';
    sessionId?: string | null;
    vehicleKey?: string | null;
    vehicleDetected: any;
  };

  GroupDetail: {
    mode: 'repair' | 'purchase';
    groupKey: string;
  };

  Pro: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Splash" component={SplashScreen} options={{headerShown: false}} />
      <Stack.Screen name="MainTabs" component={MainTabs} options={{headerShown: false}} />

      <Stack.Screen name="ConnectScanner" component={ConnectScannerScreen} options={{title: 'Conectar escáner'}} />
      <Stack.Screen name="QuickDiagnosisScan" component={QuickDiagnosisScanScreen} options={{title: 'Escaneo rápido'}} />
      <Stack.Screen name="UsedCarRiskScan" component={UsedCarRiskScanScreen} options={{title: 'Evaluar riesgo'}} />

      <Stack.Screen name="VehicleSetup" component={VehicleSetupScreen} options={{title: 'Registrar vehículo'}} />
      <Stack.Screen name="ActionChecklist" component={ActionChecklistScreen} options={{title: 'Plan de acción'}} />

      <Stack.Screen name="ReportDetail" component={ReportDetailScreen} options={{title: 'Detalle de reporte'}} />
      <Stack.Screen name="PurchaseRecommendation" component={PurchaseRecommendationScreen} options={{title: 'Conclusión de compra'}} />
      <Stack.Screen name="WorkshopOptions" component={WorkshopOptionsScreen} options={{title: 'Taller aliado'}} />

      <Stack.Screen name="UsedCarRiskMode" component={UsedCarRiskModeScreen} options={{title: 'Evaluar riesgo'}} />
      <Stack.Screen name="UsedCarRiskQuestions" component={UsedCarRiskQuestionsScreen} options={{title: 'Evaluación sin escáner'}} />
      <Stack.Screen name="UsedCarRiskQuestionsResult" component={UsedCarRiskQuestionsResultScreen} options={{title: 'Resultado'}} />

      <Stack.Screen name="ImportPdf" component={ImportPdfScreen} options={{title: 'Importar PDF'}} />

      <Stack.Screen name="PlanDetail" component={PlanDetailScreen} options={{title: 'Plan de acción'}} />

      <Stack.Screen name="VehicleDetected" component={VehicleDetectedScreen} options={{title: 'Vehículo detectado'}} />
      <Stack.Screen name="GroupDetail" component={GroupDetailScreen} options={{title: 'Detalle'}} />

      <Stack.Screen name="Pro" component={ProScreen} options={{title: 'MecaGuard Pro'}} />
    </Stack.Navigator>
  );
}