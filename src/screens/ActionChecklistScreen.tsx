import React from 'react';
import {SafeAreaView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';

export default function ActionChecklistScreen({navigation}: any) {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Plan de acción</Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Qué revisar primero</Text>
        <Text style={styles.item}>• Revisar sensor de oxígeno</Text>
        <Text style={styles.item}>• Revisar cableado del sensor</Text>
        <Text style={styles.item}>• Revisar mezcla de combustible</Text>

        <Text style={styles.sectionTitle}>Cuándo ir al taller</Text>
        <Text style={styles.item}>• Si el problema persiste</Text>
        <Text style={styles.item}>• Si el motor comienza a fallar</Text>
        <Text style={styles.item}>• Si aparece una alerta más grave</Text>

        <Text style={styles.sectionTitle}>Recomendación general</Text>
        <Text style={styles.paragraph}>
          Se recomienda revisar primero el sensor y su cableado. Si después de
          eso el código continúa, conviene hacer una revisión mecánica más
          completa.
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('WorkshopOptions')}>
          <Text style={styles.buttonText}>Ver opciones de taller</Text>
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 10,
    marginBottom: 8,
  },
  item: {
    fontSize: 15,
    color: '#334155',
    marginBottom: 6,
    lineHeight: 22,
  },
  paragraph: {
    fontSize: 15,
    color: '#334155',
    lineHeight: 22,
    marginTop: 6,
  },
  button: {
    marginTop: 18,
    backgroundColor: '#059669',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
});