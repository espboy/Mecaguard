import React, {useMemo, useState} from 'react';
import {Alert, Linking, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {getHistory, saveHistory} from '../services/storageService';

type VehicleDetected = {
  vin?: string | null;
  vinLast6?: string | null;
  year?: number | null;
  make?: string | null;
  model?: string | null;
  engine?: string | null;
  confidence?: number;
  auction?: {
    vin?: string | null;
    links?: {label: string; url: string}[];
  };
};

async function openUrl(url: string) {
  try {
    const can = await Linking.canOpenURL(url);
    if (!can) {
      Alert.alert('No se puede abrir', url);
      return;
    }
    await Linking.openURL(url);
  } catch (e: any) {
    Alert.alert('Error', e?.message ?? 'No se pudo abrir el enlace');
  }
}

export default function VehicleDetectedScreen({route, navigation}: any) {
  const scope: 'repair' | 'purchase' = route?.params?.scope;
  const sessionId: string | null = route?.params?.sessionId || null;
  const vehicleKey: string | null = route?.params?.vehicleKey || null;
  const vehicleDetected: VehicleDetected | null = route?.params?.vehicleDetected || null;

  const [saving, setSaving] = useState(false);

  const links = vehicleDetected?.auction?.links || [];

  const title = useMemo(() => {
    if (!vehicleDetected) return 'Vehículo detectado';
    const parts = [
      vehicleDetected.make || 'Marca?',
      vehicleDetected.model || 'Modelo?',
      vehicleDetected.year ? String(vehicleDetected.year) : '',
    ].filter(Boolean);
    return parts.length ? parts.join(' ') : 'Vehículo detectado';
  }, [vehicleDetected]);

  const getTargets = (all: any[]) => {
    if (scope === 'purchase' && sessionId) {
      return all.map((x, idx) => ({x, idx})).filter(({x}) => String(x.scope) === 'purchase' && String(x.sessionId) === String(sessionId));
    }
    if (scope === 'repair' && vehicleKey) {
      return all.map((x, idx) => ({x, idx})).filter(({x}) => String(x.scope) === 'repair' && String(x.vehicleKey) === String(vehicleKey));
    }
    return [];
  };

  const assign = async () => {
    try {
      setSaving(true);

      const all = await getHistory();
      const targets = getTargets(all);

      if (targets.length === 0) {
        setSaving(false);
        Alert.alert('No se encontraron reportes', 'No hay items que coincidan con la sesión/vehículo actual.');
        return;
      }

      const updated = [...all];
      const now = new Date().toLocaleString();

      targets.forEach(({idx}) => {
        updated[idx] = {
          ...updated[idx],
          details: {
            ...(updated[idx]?.details || {}),
            vehicleAssigned: vehicleDetected,
            vehicleAssignedAt: now,
          },
        };
      });

      await saveHistory(updated);
      setSaving(false);
      Alert.alert('Listo', `Vehículo asignado a ${targets.length} reporte(s).`);
      navigation.goBack();
    } catch (e: any) {
      setSaving(false);
      Alert.alert('Error', e?.message ?? 'No se pudo asignar el vehículo.');
    }
  };

  const unassign = async () => {
    try {
      setSaving(true);

      const all = await getHistory();
      const targets = getTargets(all);

      if (targets.length === 0) {
        setSaving(false);
        Alert.alert('No se encontraron reportes', 'No hay items que coincidan con la sesión/vehículo actual.');
        return;
      }

      const updated = [...all];

      targets.forEach(({idx}) => {
        updated[idx] = {
          ...updated[idx],
          details: {
            ...(updated[idx]?.details || {}),
            vehicleAssigned: null,
            vehicleAssignedAt: null,
          },
        };
      });

      await saveHistory(updated);
      setSaving(false);
      Alert.alert('Ok', `Asignación quitada en ${targets.length} reporte(s).`);
      navigation.goBack();
    } catch (e: any) {
      setSaving(false);
      Alert.alert('Error', e?.message ?? 'No se pudo quitar la asignación.');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>
          Esto aplica a todos los reportes de esta {scope === 'purchase' ? 'sesión de compra' : 'categoría de reparación'}.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Agrupación</Text>
          <Text style={styles.line}>
            <Text style={styles.label}>Scope:</Text> {scope}
          </Text>
          {scope === 'purchase' ? (
            <Text style={styles.line}><Text style={styles.label}>sessionId:</Text> {sessionId || 'N/A'}</Text>
          ) : (
            <Text style={styles.line}><Text style={styles.label}>vehicleKey:</Text> {vehicleKey || 'N/A'}</Text>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Datos detectados</Text>
          <Text style={styles.line}><Text style={styles.label}>Marca:</Text> {vehicleDetected?.make ?? 'No detectado'}</Text>
          <Text style={styles.line}><Text style={styles.label}>Modelo:</Text> {vehicleDetected?.model ?? 'No detectado'}</Text>
          <Text style={styles.line}><Text style={styles.label}>Año:</Text> {vehicleDetected?.year ?? 'No detectado'}</Text>
          <Text style={styles.line}><Text style={styles.label}>Motor:</Text> {vehicleDetected?.engine ?? 'No detectado'}</Text>
          <Text style={styles.line}>
            <Text style={styles.label}>VIN:</Text> {vehicleDetected?.vin ?? 'No detectado'}{' '}
            {vehicleDetected?.vinLast6 ? `(…${vehicleDetected.vinLast6})` : ''}
          </Text>
          <Text style={styles.hint}>
            Confianza: {typeof vehicleDetected?.confidence === 'number' ? Math.round(vehicleDetected.confidence * 100) : 0}%
          </Text>
        </View>

        {links.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Subasta / historial por VIN</Text>
            {links.map((l, i) => (
              <TouchableOpacity key={i} style={styles.linkBtn} onPress={() => openUrl(l.url)}>
                <Text style={styles.linkBtnText}>{l.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        <TouchableOpacity style={[styles.primaryBtn, {opacity: saving ? 0.6 : 1}]} onPress={assign} disabled={saving}>
          <Text style={styles.primaryBtnText}>{saving ? 'Guardando...' : 'Confirmar y asignar'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.outlineBtn, {opacity: saving ? 0.6 : 1}]} onPress={unassign} disabled={saving}>
          <Text style={styles.outlineBtnText}>{saving ? 'Guardando...' : 'Quitar asignación'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: '#f8fafc'},
  container: {padding: 20, paddingBottom: 30},
  title: {fontSize: 22, fontWeight: '900', color: '#0f172a'},
  subtitle: {marginTop: 8, fontSize: 14, color: '#64748b', lineHeight: 20},

  card: {
    marginTop: 16,
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardTitle: {fontSize: 15, fontWeight: '900', color: '#0f172a', marginBottom: 10},
  line: {marginTop: 8, fontSize: 13, color: '#334155', lineHeight: 18},
  label: {fontWeight: '900', color: '#0f172a'},
  hint: {marginTop: 10, fontSize: 12, color: '#64748b', lineHeight: 16},

  linkBtn: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#0f172a',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  linkBtnText: {color: '#0f172a', fontSize: 13, fontWeight: '900'},

  primaryBtn: {
    marginTop: 18,
    backgroundColor: '#059669',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryBtnText: {color: '#fff', fontSize: 14, fontWeight: '900'},

  outlineBtn: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#0f172a',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  outlineBtnText: {color: '#0f172a', fontSize: 14, fontWeight: '900'},
});