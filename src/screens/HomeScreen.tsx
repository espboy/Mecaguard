import React, {useCallback, useState} from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import ActionCard from '../components/ActionCard';
import {
  getLastHistoryItem,
  getVehicle,
  HistoryItem,
  Vehicle,
} from '../services/storageService';

export default function HomeScreen({navigation}: any) {
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [lastReport, setLastReport] = useState<HistoryItem | null>(null);

  const loadData = async () => {
    const savedVehicle = await getVehicle();
    const savedLastReport = await getLastHistoryItem();
    setVehicle(savedVehicle);
    setLastReport(savedLastReport);
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, []),
  );

  const openLastReport = () => {
    if (!lastReport) return;
    navigation.navigate('ReportDetail', {item: lastReport});
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>MecaGuard</Text>
        <Text style={styles.subtitle}>Panel principal de diagnóstico</Text>

        <View style={styles.heroCard}>
          <Text style={styles.heroLabel}>Vehículo actual</Text>
          {vehicle ? (
            <Text style={styles.heroVehicle}>
              {vehicle.marca} {vehicle.modelo} {vehicle.anio}
              {vehicle.motor ? ` • ${vehicle.motor}` : ''}
            </Text>
          ) : (
            <Text style={styles.heroEmpty}>Aún no has registrado un vehículo.</Text>
          )}

          <Text style={styles.heroHint}>
            Mantén tu información actualizada para una experiencia más precisa.
          </Text>
        </View>

        <Pressable
          style={styles.lastReportCard}
          onPress={openLastReport}
          disabled={!lastReport}>
          <Text style={styles.lastReportLabel}>Último reporte</Text>

          {lastReport ? (
            <>
              <Text style={styles.lastReportTitle}>{lastReport.titulo}</Text>
              <Text style={styles.lastReportResult}>{lastReport.resultado}</Text>
              <Text style={styles.lastReportDate}>{lastReport.fecha}</Text>
              <Text style={styles.lastReportHint}>Toca para ver el detalle</Text>
            </>
          ) : (
            <Text style={styles.lastReportEmpty}>Aún no hay reportes generados.</Text>
          )}
        </Pressable>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Acciones principales</Text>
          <Text style={styles.sectionSubtitle}>Elige el flujo que deseas usar.</Text>
        </View>

        <ActionCard
          title="Registrar vehículo"
          description="Guarda marca, modelo, año y motor para personalizar la experiencia."
          onPress={() => navigation.navigate('VehicleSetup')}
        />

        <ActionCard
          title="Escanear mi vehículo"
          description="Revisa fallas, nivel de urgencia y recomendaciones."
          onPress={() => navigation.navigate('ConnectScanner', {mode: 'quick'})}
        />

        <ActionCard
          title="Evaluar riesgo del vehículo"
          description="Con escáner OBD2 o sin escáner (preguntas)."
          onPress={() => navigation.navigate('UsedCarRiskMode')}
        />

        <ActionCard
          title="Historial y reportes"
          description="Consulta resultados guardados y revisa escaneos anteriores."
          onPress={() => navigation.navigate('Historial')}
        />

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Estado del avance</Text>
          <Text style={styles.infoText}>
            Ya puedes registrar vehículos, generar reportes demo, revisar historial,
            explorar modo compra (con escáner o con preguntas) y compartir reportes.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: '#f8fafc'},
  container: {padding: 20, paddingBottom: 28},

  title: {fontSize: 30, fontWeight: '900', color: '#0f172a', marginBottom: 6},
  subtitle: {fontSize: 15, color: '#64748b', marginBottom: 18},

  heroCard: {backgroundColor: '#0f172a', borderRadius: 20, padding: 18, marginBottom: 16},
  heroLabel: {fontSize: 13, fontWeight: '700', color: '#94a3b8', marginBottom: 6},
  heroVehicle: {fontSize: 18, fontWeight: '800', color: '#ffffff', marginBottom: 8},
  heroEmpty: {fontSize: 15, color: '#e2e8f0', marginBottom: 8},
  heroHint: {fontSize: 13, color: '#cbd5e1', lineHeight: 20},

  lastReportCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  lastReportLabel: {fontSize: 13, fontWeight: '700', color: '#64748b', marginBottom: 6},
  lastReportTitle: {fontSize: 16, fontWeight: '800', color: '#0f172a'},
  lastReportResult: {fontSize: 14, color: '#334155', marginTop: 4},
  lastReportDate: {fontSize: 12, color: '#64748b', marginTop: 6},
  lastReportHint: {fontSize: 12, color: '#059669', marginTop: 8, fontWeight: '700'},
  lastReportEmpty: {fontSize: 14, color: '#475569'},

  sectionHeader: {marginBottom: 12},
  sectionTitle: {fontSize: 18, fontWeight: '800', color: '#0f172a'},
  sectionSubtitle: {fontSize: 14, color: '#64748b', marginTop: 2},

  infoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  infoTitle: {fontSize: 15, fontWeight: '800', color: '#0f172a', marginBottom: 6},
  infoText: {fontSize: 14, color: '#475569', lineHeight: 21},
});