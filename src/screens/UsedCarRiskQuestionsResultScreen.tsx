import React from 'react';
import {SafeAreaView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import StatusBadge from '../components/StatusBadge';

export default function UsedCarRiskQuestionsResultScreen({route, navigation}: any) {
  const {score, maxScore, level, label} = route.params;

  const getAdvice = () => {
    if (level === 'high') {
      return [
        'Recomendación: NO compres sin revisión mecánica.',
        'Negocia precio o pide diagnóstico en taller.',
        'Si el vendedor se niega, es una bandera roja.',
      ];
    }
    if (level === 'medium') {
      return [
        'Recomendación: compra con precaución.',
        'Pide revisión y prueba de manejo más larga.',
        'Verifica historial de servicios y fugas.',
      ];
    }
    return [
      'Recomendación: riesgo bajo según respuestas.',
      'Aun así, revisa papeles y realiza prueba de manejo.',
      'Si puedes, haz revisión preventiva en taller.',
    ];
  };

  const advice = getAdvice();

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Resultado</Text>
      <Text style={styles.subtitle}>Evaluación sin escáner</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Nivel de riesgo</Text>
        <StatusBadge level={level} label={label} />

        <Text style={styles.label}>Puntaje</Text>
        <Text style={styles.value}>
          {score}/{maxScore}
        </Text>

        <Text style={styles.label}>Recomendaciones</Text>
        {advice.map((t: string, i: number) => (
          <Text key={i} style={styles.item}>• {t}</Text>
        ))}

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('Historial')}>
          <Text style={styles.buttonText}>Ver en Historial</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondary}
          onPress={() => navigation.popToTop()}>
          <Text style={styles.secondaryText}>Volver al inicio</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f8fafc', padding: 20},
  title: {fontSize: 28, fontWeight: '900', color: '#0f172a', marginBottom: 4},
  subtitle: {fontSize: 14, color: '#64748b', marginBottom: 18},

  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  label: {marginTop: 10, fontSize: 13, color: '#64748b', fontWeight: '700'},
  value: {fontSize: 18, fontWeight: '900', color: '#0f172a', marginTop: 6},
  item: {fontSize: 14, color: '#334155', marginTop: 8, lineHeight: 20},
  button: {
    marginTop: 18,
    backgroundColor: '#059669',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonText: {color: '#ffffff', fontSize: 15, fontWeight: '800'},
  secondary: {
    marginTop: 12,
    backgroundColor: '#0f172a',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  secondaryText: {color: '#ffffff', fontSize: 15, fontWeight: '800'},
});