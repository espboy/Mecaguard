import React, {useMemo, useState} from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {getHistory, saveHistory} from '../services/storageService';

function labelSeverity(sev?: number) {
  if (!sev) return 'Severidad N/A';
  if (sev >= 5) return 'Crítico (5/5)';
  if (sev === 4) return 'Alto (4/5)';
  if (sev === 3) return 'Medio (3/5)';
  if (sev === 2) return 'Bajo (2/5)';
  return 'Muy bajo (1/5)';
}

function pillColor(sev?: number) {
  if (!sev) return '#64748b';
  if (sev >= 5) return '#b91c1c';
  if (sev === 4) return '#dc2626';
  if (sev === 3) return '#ea580c';
  if (sev === 2) return '#0f766e';
  return '#334155';
}

export default function ReportDetailScreen({route, navigation}: any) {
  const item = route?.params?.item;
  const details = item?.details || {};

  const [isResolved, setIsResolved] = useState<boolean>(!!details?.resolved);
  const [resolvedAt, setResolvedAt] = useState<string | null>(details?.resolvedAt || null);

  const code = details?.codigo;
  const title = details?.title || (code ? `Código ${code}` : item?.titulo);

  const severity = details?.severity;
  const driveAdvice = details?.drive_advice || details?.driveAdvice;
  const cost = details?.cost_range_mxn || details?.costRangeMxn;

  const showCost =
    Array.isArray(cost) &&
    cost.length === 2 &&
    typeof cost[0] === 'number' &&
    typeof cost[1] === 'number';

  const assigned = details?.vehicleAssigned || null;
  const assignedAt = details?.vehicleAssignedAt || null;
  const detected = details?.vehicleDetected || null;

  const topCauses = useMemo(() => {
    const commonCauses = details?.common_causes || details?.commonCauses;
    if (!Array.isArray(commonCauses)) return [];
    return commonCauses
      .slice()
      .sort((a: any, b: any) => (b?.weight ?? 0) - (a?.weight ?? 0))
      .slice(0, 3);
  }, [details]);

  const quickTests = Array.isArray(details?.quick_tests || details?.quickTests)
    ? (details?.quick_tests || details?.quickTests)
    : [];

  const actions = Array.isArray(details?.acciones) ? details.acciones : [];

  const toggleResolved = async () => {
    try {
      const now = new Date().toLocaleString();
      const newResolved = !isResolved;

      const all = await getHistory();
      const idx = all.findIndex((h: any) => String(h.id) === String(item?.id));

      if (idx >= 0) {
        const updated = [...all];
        updated[idx] = {
          ...updated[idx],
          details: {
            ...(updated[idx]?.details || {}),
            resolved: newResolved,
            resolvedAt: newResolved ? now : null,
          },
        };
        await saveHistory(updated);
      }

      setIsResolved(newResolved);
      setResolvedAt(newResolved ? now : null);

      Alert.alert(newResolved ? 'Listo' : 'Ok', newResolved ? 'Marcado como reparado.' : 'Marcado como pendiente.');
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo actualizar el estado.');
    }
  };

  if (!item) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <Text style={styles.title}>Detalle</Text>
          <Text style={styles.subtitle}>No se recibió información del reporte.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const vehicleLine = (v: any) => {
    if (!v) return 'N/A';
    const make = v.make || v.marca || 'Marca?';
    const model = v.model || v.modelo || 'Modelo?';
    const year = v.year || v.anio || '';
    const engine = v.engine || v.motor || '';
    return `${make} ${model} ${year}${engine ? ` • ${engine}` : ''}`.trim();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>{title || 'Detalle de reporte'}</Text>

        <View style={styles.headerCard}>
          <Text style={styles.hLabel}>Resultado</Text>
          <Text style={styles.hValue}>{item.resultado}</Text>

          <View style={styles.row}>
            <View style={[styles.pill, {backgroundColor: pillColor(severity)}]}>
              <Text style={styles.pillText}>{labelSeverity(severity)}</Text>
            </View>
          </View>

          {driveAdvice ? (
            <View style={styles.infoBox}>
              <Text style={styles.infoTitle}>Consejo</Text>
              <Text style={styles.infoText}>{driveAdvice}</Text>
            </View>
          ) : null}

          {showCost ? (
            <View style={styles.infoBox}>
              <Text style={styles.infoTitle}>Rango de costo (MXN)</Text>
              <Text style={styles.infoText}>
                {cost[0]} – {cost[1]} MXN
              </Text>
              <Text style={styles.hint}>
                Estimación aproximada. Depende del vehículo, refacciones y mano de obra.
              </Text>
            </View>
          ) : null}

          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>Fecha</Text>
            <Text style={styles.infoText}>{item.fecha}</Text>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>Estado</Text>
            <Text style={styles.infoText}>
              {isResolved ? 'Reparado' : 'Pendiente'}
              {resolvedAt ? ` • ${resolvedAt}` : ''}
            </Text>

            <TouchableOpacity style={styles.primaryBtn} onPress={toggleResolved}>
              <Text style={styles.primaryBtnText}>
                {isResolved ? 'Marcar como pendiente' : 'Marcar como reparado'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {assigned ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Vehículo asignado</Text>
            <Text style={styles.text}>{vehicleLine(assigned)}</Text>
            <Text style={styles.text}>VIN: {assigned.vin || 'N/A'}</Text>
            {assignedAt ? <Text style={styles.hint}>Asignado: {assignedAt}</Text> : null}
            <Text style={styles.hint}>
              Para cambiarlo o quitarlo, usa el Historial → Detalle del grupo → “Asignar / quitar vehículo”.
            </Text>
          </View>
        ) : detected ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Vehículo detectado</Text>
            <Text style={styles.text}>{vehicleLine(detected)}</Text>
            <Text style={styles.text}>VIN: {detected.vin || 'N/A'}</Text>
            <Text style={styles.hint}>Aún no está asignado.</Text>
          </View>
        ) : null}

        {details?.descripcion ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Descripción</Text>
            <Text style={styles.text}>{details.descripcion}</Text>
          </View>
        ) : null}

        {topCauses.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Causas probables (Top 3)</Text>
            {topCauses.map((c: any, i: number) => (
              <Text key={i} style={styles.bullet}>
                • {c?.cause ?? 'Causa'}{' '}
                {typeof c?.weight === 'number' ? `(${Math.round(c.weight * 100)}%)` : ''}
              </Text>
            ))}
          </View>
        ) : null}

        {quickTests.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Pruebas rápidas</Text>
            {quickTests.map((t: string, i: number) => (
              <Text key={i} style={styles.bullet}>• {t}</Text>
            ))}
          </View>
        ) : null}

        {actions.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Plan de acción</Text>
            {actions.slice(0, 12).map((a: string, i: number) => (
              <Text key={i} style={styles.bullet}>• {a}</Text>
            ))}
            <TouchableOpacity
              style={styles.outlineBtn}
              onPress={() =>
                navigation.navigate('PlanDetail', {
                  title: 'Plan de acción completo',
                  lines: actions,
                })
              }>
              <Text style={styles.outlineBtnText}>Ver en pantalla completa</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {details?.conclusion ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Conclusión</Text>
            <Text style={styles.text}>{details.conclusion}</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: '#f8fafc'},
  container: {padding: 20, paddingBottom: 30},
  title: {fontSize: 22, fontWeight: '900', color: '#0f172a', marginBottom: 10},
  subtitle: {fontSize: 14, color: '#64748b'},

  headerCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  hLabel: {fontSize: 12, color: '#64748b', fontWeight: '800'},
  hValue: {marginTop: 6, fontSize: 14, color: '#0f172a', fontWeight: '900'},

  row: {flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10},
  pill: {paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999},
  pillText: {color: '#fff', fontWeight: '900', fontSize: 12},

  infoBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#f1f5f9',
  },
  infoTitle: {fontSize: 13, fontWeight: '900', color: '#0f172a'},
  infoText: {marginTop: 6, fontSize: 13, color: '#334155', lineHeight: 18},
  hint: {marginTop: 6, fontSize: 12, color: '#64748b', lineHeight: 16},

  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14,
  },
  cardTitle: {fontSize: 15, fontWeight: '900', color: '#0f172a', marginBottom: 8},
  text: {fontSize: 13, color: '#334155', lineHeight: 18},
  bullet: {marginTop: 8, fontSize: 13, color: '#334155', lineHeight: 18},

  primaryBtn: {
    marginTop: 10,
    backgroundColor: '#059669',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryBtnText: {color: '#fff', fontSize: 14, fontWeight: '900'},

  outlineBtn: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#0f172a',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  outlineBtnText: {color: '#0f172a', fontSize: 14, fontWeight: '900'},
});