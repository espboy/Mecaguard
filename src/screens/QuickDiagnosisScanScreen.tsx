import React, {useEffect} from 'react';
import {SafeAreaView, StyleSheet, Text, View, TouchableOpacity} from 'react-native';
import {addHistory} from '../services/storageService';
import StatusBadge from '../components/StatusBadge';

export default function QuickDiagnosisScanScreen({navigation}: any) {
  useEffect(() => {
    addHistory({
      id: Date.now().toString(),
      tipo: 'diagnostico',
      titulo: 'Diagnóstico rápido',
      resultado: 'P0133 • Urgencia media',
      fecha: new Date().toLocaleString(),
      details: {
        kind: 'diagnostico',
        codigo: 'P0133',
        descripcion: 'Respuesta lenta del sensor de oxígeno.',
        urgencia: 'medium',
        causas: ['Sensor O2 lento/dañado', 'Cableado/conector', 'Mezcla de combustible inestable'],
        acciones: ['Revisar sensor O2 y conector', 'Inspeccionar cableado', 'Revisar mezcla/fugas'],
        conclusion: 'Revisa sensor y cableado. Si persiste, conviene revisión en taller.',
      },
    });
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Diagnóstico rápido</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Código detectado</Text>
        <Text style={styles.code}>P0133</Text>

        <Text style={styles.label}>Descripción</Text>
        <Text style={styles.value}>Respuesta lenta del sensor de oxígeno.</Text>

        <Text style={styles.label}>Urgencia</Text>
        <StatusBadge level="medium" label="Urgencia media" />

        <Text style={styles.label}>Posibles causas</Text>
        <Text style={styles.value}>Sensor O2, cableado o mezcla inestable.</Text>

        <Text style={styles.label}>Acción sugerida</Text>
        <Text style={styles.value}>Revisa sensor O2, cableado y mezcla.</Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('ActionChecklist')}>
          <Text style={styles.buttonText}>Ver plan de acción</Text>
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
  code: {fontSize: 28, fontWeight: '800', color: '#0f172a'},
  value: {fontSize: 16, color: '#0f172a', marginTop: 4, lineHeight: 22},
  button: {marginTop: 18, backgroundColor: '#0f172a', paddingVertical: 14, borderRadius: 14, alignItems: 'center'},
  buttonText: {color: '#fff', fontSize: 15, fontWeight: '700'},
});