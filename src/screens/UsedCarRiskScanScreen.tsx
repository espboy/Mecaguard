import React, {useEffect} from 'react';
import {SafeAreaView, StyleSheet, Text, View, TouchableOpacity} from 'react-native';
import {addHistory} from '../services/storageService';
import StatusBadge from '../components/StatusBadge';

export default function UsedCarRiskScanScreen({navigation}: any) {
  useEffect(() => {
    addHistory({
      id: Date.now().toString(),
      tipo: 'compra',
      titulo: 'Evaluación con escáner',
      resultado: 'Riesgo medio • Monitores no listos',
      fecha: new Date().toLocaleString(),
      details: {
        kind: 'compra',
        monitors: 'no_listos',
        posibleReinicio: true,
        riesgo: 'medium',
        urgencia: 'medium',
        conclusion:
          'Monitores no listos y posible reinicio reciente. Se recomienda revisar antes de comprar.',
      },
    });
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Evaluar riesgo del vehículo</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Monitores de emisiones</Text>
        <Text style={styles.value}>No listos</Text>

        <Text style={styles.label}>Posible reinicio reciente</Text>
        <Text style={styles.value}>Sí</Text>

        <Text style={styles.label}>Riesgo de fallas ocultas</Text>
        <StatusBadge level="medium" label="Riesgo medio" />

        <Text style={styles.label}>Conclusión</Text>
        <Text style={styles.value}>
          Este vehículo podría no mostrar aún todas sus fallas. Se recomienda revisar antes de comprar.
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('PurchaseRecommendation')}>
          <Text style={styles.buttonText}>Ver conclusión de compra</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f8fafc', padding: 20},
  title: {fontSize: 26, fontWeight: '800', color: '#0f172a', marginBottom: 20},
  card: {backgroundColor: '#fff', borderRadius: 18, padding: 18, borderWidth: 1, borderColor: '#e2e8f0'},
  label: {marginTop: 10, fontSize: 13, color: '#64748b', fontWeight: '600'},
  value: {fontSize: 16, color: '#0f172a', marginTop: 4, lineHeight: 22},
  button: {marginTop: 18, backgroundColor: '#0f172a', paddingVertical: 14, borderRadius: 14, alignItems: 'center'},
  buttonText: {color: '#fff', fontSize: 15, fontWeight: '700'},
});