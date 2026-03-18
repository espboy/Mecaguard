import React, {useMemo, useState} from 'react';
import {SafeAreaView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import StatusBadge from '../components/StatusBadge';
import {addHistory} from '../services/storageService';

type Question = {id: string; text: string; weight: number};

export default function UsedCarRiskQuestionsScreen({navigation}: any) {
  const questions: Question[] = useMemo(
    () => [
      {id: 'q1', text: '¿Está encendido el Check Engine?', weight: 3},
      {id: 'q2', text: '¿Tiembla o falla el motor al ralentí?', weight: 3},
      {id: 'q3', text: '¿Huele a gasolina fuerte o notas humo raro?', weight: 2},
      {id: 'q4', text: '¿Se calienta más de lo normal?', weight: 3},
      {id: 'q5', text: '¿Le cuesta encender o se descarga la batería?', weight: 2},
      {id: 'q6', text: '¿Escuchas golpes/traqueteos en motor o transmisión?', weight: 3},
      {id: 'q7', text: '¿La transmisión da jalones o patina?', weight: 3},
      {id: 'q8', text: '¿Ves fugas de aceite/anticongelante debajo?', weight: 2},
      {id: 'q9', text: '¿El vendedor evita que lo revisen en un taller?', weight: 3},
      {id: 'q10', text: '¿No hay historial de servicios o está incompleto?', weight: 2},
    ],
    [],
  );

  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);

  const current = questions[index];
  const maxScore = useMemo(() => questions.reduce((sum, q) => sum + q.weight, 0), [questions]);

  const computeLevel = (value: number) => {
    const ratio = value / maxScore;
    if (ratio >= 0.6) return {level: 'high' as const, label: 'Riesgo alto'};
    if (ratio >= 0.3) return {level: 'medium' as const, label: 'Riesgo medio'};
    return {level: 'low' as const, label: 'Riesgo bajo'};
  };

  const goNext = (add: number) => {
    const newScore = score + add;
    const nextIndex = index + 1;

    if (nextIndex >= questions.length) {
      const result = computeLevel(newScore);

      addHistory({
        id: Date.now().toString(),
        tipo: 'compra',
        titulo: 'Evaluación sin escáner',
        resultado: `${result.label} • Score ${newScore}/${maxScore}`,
        fecha: new Date().toLocaleString(),
        details: {
          kind: 'compra',
          riesgo: result.level,
          score: newScore,
          maxScore,
          urgencia: result.level,
          conclusion:
            result.level === 'high'
              ? 'Alto riesgo según respuestas. Se recomienda no comprar sin revisión mecánica.'
              : result.level === 'medium'
              ? 'Riesgo medio. Compra con precaución y realiza revisión.'
              : 'Riesgo bajo según respuestas. Aun así, realiza prueba de manejo y revisión básica.',
        },
      });

      navigation.replace('UsedCarRiskQuestionsResult', {
        score: newScore,
        maxScore,
        level: result.level,
        label: result.label,
      });
      return;
    }

    setScore(newScore);
    setIndex(nextIndex);
  };

  const preview = computeLevel(score);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Evaluación sin escáner</Text>
      <Text style={styles.subtitle}>Responde rápido. Con esto calculamos riesgo antes de comprar.</Text>

      <View style={styles.progressCard}>
        <Text style={styles.progressText}>Pregunta {index + 1} de {questions.length}</Text>
        <Text style={styles.progressScore}>Puntaje actual: {score}/{maxScore}</Text>
        <StatusBadge level={preview.level} label={`Estimación: ${preview.label}`} />
      </View>

      <View style={styles.card}>
        <Text style={styles.question}>{current.text}</Text>

        <View style={styles.row}>
          <TouchableOpacity style={styles.noButton} onPress={() => goNext(0)}>
            <Text style={styles.noButtonText}>No</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.yesButton} onPress={() => goNext(current.weight)}>
            <Text style={styles.yesButtonText}>Sí</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.hint}>
          Esta evaluación es una guía y no reemplaza a un diagnóstico profesional.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f8fafc', padding: 20},
  title: {fontSize: 28, fontWeight: '900', color: '#0f172a', marginBottom: 6},
  subtitle: {fontSize: 14, color: '#64748b', marginBottom: 12, lineHeight: 20},

  progressCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  progressText: {fontSize: 13, color: '#64748b', fontWeight: '700'},
  progressScore: {fontSize: 14, color: '#0f172a', fontWeight: '800', marginTop: 6},

  card: {backgroundColor: '#ffffff', borderRadius: 18, padding: 18, borderWidth: 1, borderColor: '#e2e8f0'},
  question: {fontSize: 18, fontWeight: '900', color: '#0f172a', lineHeight: 24},
  row: {flexDirection: 'row', gap: 12, marginTop: 18},
  noButton: {flex: 1, backgroundColor: '#e2e8f0', paddingVertical: 14, borderRadius: 14, alignItems: 'center'},
  noButtonText: {color: '#0f172a', fontSize: 15, fontWeight: '800'},
  yesButton: {flex: 1, backgroundColor: '#0f172a', paddingVertical: 14, borderRadius: 14, alignItems: 'center'},
  yesButtonText: {color: '#ffffff', fontSize: 15, fontWeight: '800'},
  hint: {fontSize: 13, color: '#475569', marginTop: 14, lineHeight: 18},
});