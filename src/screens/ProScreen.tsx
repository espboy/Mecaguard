import React from 'react';
import {Alert, SafeAreaView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';

export default function ProScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>MecaGuard Pro</Text>
      <Text style={styles.subtitle}>Pantalla demo de suscripción</Text>

      <View style={styles.card}>
        <Text style={styles.planLabel}>Plan actual</Text>
        <Text style={styles.planValue}>Gratis</Text>

        <Text style={styles.sectionTitle}>Incluye en Pro</Text>
        <Text style={styles.item}>• Reportes avanzados y más detallados</Text>
        <Text style={styles.item}>• Historial completo y filtrado por vehículo</Text>
        <Text style={styles.item}>• Evaluación de compra más profunda</Text>
        <Text style={styles.item}>• Exportar / compartir reportes mejorados</Text>
        <Text style={styles.item}>• Recordatorios de mantenimiento</Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => Alert.alert('Demo', 'Aquí iría el flujo real de suscripción en la siguiente fase.')}>
          <Text style={styles.buttonText}>Suscribirme (demo)</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondary}
          onPress={() => Alert.alert('Demo', 'Restaurar compras se implementa en fase de suscripción real.')}>
          <Text style={styles.secondaryText}>Restaurar compra (demo)</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f8fafc', padding: 20},
  title: {fontSize: 28, fontWeight: '900', color: '#0f172a', marginBottom: 4},
  subtitle: {fontSize: 14, color: '#64748b', marginBottom: 18},

  card: {backgroundColor: '#fff', borderRadius: 18, padding: 18, borderWidth: 1, borderColor: '#e2e8f0'},
  planLabel: {fontSize: 13, color: '#64748b', fontWeight: '700'},
  planValue: {fontSize: 18, fontWeight: '900', color: '#0f172a', marginTop: 6},

  sectionTitle: {marginTop: 14, fontSize: 16, fontWeight: '900', color: '#0f172a'},
  item: {fontSize: 14, color: '#334155', marginTop: 8, lineHeight: 20},

  button: {marginTop: 18, backgroundColor: '#059669', paddingVertical: 14, borderRadius: 14, alignItems: 'center'},
  buttonText: {color: '#fff', fontSize: 15, fontWeight: '800'},

  secondary: {marginTop: 12, backgroundColor: '#0f172a', paddingVertical: 14, borderRadius: 14, alignItems: 'center'},
  secondaryText: {color: '#fff', fontSize: 15, fontWeight: '800'},
});