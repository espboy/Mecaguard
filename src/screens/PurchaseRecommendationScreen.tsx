import React from 'react';
import {SafeAreaView, StyleSheet, Text, View} from 'react-native';
import StatusBadge from '../components/StatusBadge';

export default function PurchaseRecommendationScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Conclusión de compra</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Nivel de recomendación</Text>
        <StatusBadge level="medium" label="Compra con precaución" />

        <Text style={styles.label}>Análisis</Text>
        <Text style={styles.paragraph}>
          El vehículo presenta señales que pueden indicar un reinicio reciente
          del sistema. Esto no significa necesariamente una falla grave, pero sí
          reduce la confianza del análisis inmediato.
        </Text>

        <Text style={styles.label}>Recomendación final</Text>
        <Text style={styles.paragraph}>
          Se recomienda realizar una revisión adicional antes de comprar,
          conducir el vehículo más tiempo y verificar si los monitores se
          completan correctamente.
        </Text>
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
  label: {
    marginTop: 10,
    fontSize: 13,
    color: '#64748b',
    fontWeight: '600',
  },
  paragraph: {
    fontSize: 15,
    color: '#334155',
    marginTop: 6,
    lineHeight: 22,
  },
});