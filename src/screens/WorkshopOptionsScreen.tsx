import React from 'react';
import {
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function WorkshopOptionsScreen() {
  const showDemoAlert = (title: string) => {
    Alert.alert(title, 'Esta función se mostrará como integración en la siguiente fase.');
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Taller aliado</Text>

      <View style={styles.card}>
        <Text style={styles.paragraph}>
          Si deseas continuar, puedes usar una opción de servicio demo para
          visualizar cómo cerraría el flujo de MecaGuard.
        </Text>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => showDemoAlert('Cotizar con taller aliado')}>
          <Text style={styles.primaryButtonText}>Cotizar con taller aliado</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => showDemoAlert('Agendar revisión')}>
          <Text style={styles.secondaryButtonText}>Agendar revisión</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => showDemoAlert('Guardar para después')}>
          <Text style={styles.secondaryButtonText}>Guardar para después</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  paragraph: {
    fontSize: 15,
    color: '#334155',
    lineHeight: 22,
    marginBottom: 18,
  },
  primaryButton: {
    backgroundColor: '#059669',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#e2e8f0',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  secondaryButtonText: {
    color: '#0f172a',
    fontSize: 15,
    fontWeight: '700',
  },
});