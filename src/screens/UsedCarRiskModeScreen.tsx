import React from 'react';
import {SafeAreaView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';

export default function UsedCarRiskModeScreen({navigation}: any) {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Evaluar riesgo del vehículo</Text>
      <Text style={styles.subtitle}>
        Elige un método según lo que tengas disponible.
      </Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Opción 1</Text>
        <Text style={styles.sectionDesc}>
          Con escáner OBD2 (ELM327). Se conecta por Bluetooth y evalúa monitores y datos del vehículo.
        </Text>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('ConnectScanner', {mode: 'usedcar'})}>
          <Text style={styles.primaryButtonText}>Usar escáner OBD2</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Opción 2</Text>
        <Text style={styles.sectionDesc}>
          Sin escáner. Responde preguntas rápidas y MecaGuard calcula el riesgo de compra.
        </Text>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.navigate('UsedCarRiskQuestions')}>
          <Text style={styles.secondaryButtonText}>Evaluar con preguntas</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Opción 3</Text>
        <Text style={styles.sectionDesc}>
          Importar un reporte PDF (Autel u otro). Extrae códigos DTC y genera una evaluación de compra.
        </Text>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.navigate('ImportPdf')}>
          <Text style={styles.secondaryButtonText}>Importar reporte PDF</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tipCard}>
        <Text style={styles.tipTitle}>Tip</Text>
        <Text style={styles.tipText}>
          Para una compra segura: importa el PDF y complementa con prueba de manejo y revisión en taller.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f8fafc', padding: 20},
  title: {fontSize: 28, fontWeight: '900', color: '#0f172a', marginBottom: 6},
  subtitle: {fontSize: 14, color: '#64748b', marginBottom: 18, lineHeight: 20},

  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  sectionTitle: {fontSize: 16, fontWeight: '900', color: '#0f172a', marginBottom: 6},
  sectionDesc: {fontSize: 14, color: '#475569', lineHeight: 20, marginBottom: 12},

  primaryButton: {
    backgroundColor: '#059669',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryButtonText: {color: '#ffffff', fontSize: 15, fontWeight: '800'},

  secondaryButton: {
    backgroundColor: '#0f172a',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  secondaryButtonText: {color: '#ffffff', fontSize: 15, fontWeight: '800'},

  tipCard: {
    backgroundColor: '#eef2ff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#c7d2fe',
    marginTop: 6,
  },
  tipTitle: {fontSize: 14, fontWeight: '900', color: '#1e3a8a', marginBottom: 6},
  tipText: {fontSize: 13, color: '#1e3a8a', lineHeight: 18},
});