import React, {useCallback, useMemo, useState} from 'react';
import {SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {getHistory, HistoryItem} from '../services/storageService';

function groupBy<T>(arr: T[], keyFn: (x: T) => string) {
  const map: Record<string, T[]> = {};
  arr.forEach((x) => {
    const k = keyFn(x);
    if (!map[k]) map[k] = [];
    map[k].push(x);
  });
  return map;
}

function pickVehicleLabel(it: HistoryItem) {
  const a = it?.details?.vehicleAssigned;
  const d = it?.details?.vehicleDetected;
  const v = a || d;
  if (!v) return 'Vehículo sin datos';
  const make = v.make || v.marca || 'Marca?';
  const model = v.model || v.modelo || 'Modelo?';
  const year = v.year || v.anio || '';
  const engine = v.engine || v.motor || '';
  const vin = v.vin ? ` • VIN …${String(v.vin).slice(-6)}` : '';
  const eng = engine ? ` • ${engine}` : '';
  return `${make} ${model} ${year}${eng}${vin}`.trim();
}

export default function HistoryScreen({navigation}: any) {
  const [items, setItems] = useState<HistoryItem[]>([]);

  const load = async () => {
    const all = await getHistory();
    setItems(all);
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, []),
  );

  const repairItems = useMemo(() => items.filter((x) => x.scope === 'repair'), [items]);
  const purchaseItems = useMemo(() => items.filter((x) => x.scope === 'purchase'), [items]);

  const repairGroups = useMemo(() => {
    const groups = groupBy(repairItems, (x) => String(x.vehicleKey || 'UNKNOWN'));
    return Object.entries(groups)
      .map(([k, arr]) => ({key: k, arr}))
      .sort((a, b) => (b.arr[0]?.fecha || '').localeCompare(a.arr[0]?.fecha || ''));
  }, [repairItems]);

  const purchaseGroups = useMemo(() => {
    const groups = groupBy(purchaseItems, (x) => String(x.sessionId || 'UNKNOWN'));
    return Object.entries(groups)
      .map(([k, arr]) => ({key: k, arr}))
      .sort((a, b) => (b.arr[0]?.fecha || '').localeCompare(a.arr[0]?.fecha || ''));
  }, [purchaseItems]);

  const openRepairGroup = (groupKey: string) => {
    navigation.navigate('GroupDetail', {mode: 'repair', groupKey});
  };

  const openPurchaseGroup = (groupKey: string) => {
    navigation.navigate('GroupDetail', {mode: 'purchase', groupKey});
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Historial</Text>
        <Text style={styles.subtitle}>Organizado por Reparación y Compra.</Text>

        <Text style={styles.sectionTitle}>En reparación</Text>
        {repairGroups.length === 0 ? (
          <Text style={styles.empty}>Aún no hay reportes en reparación.</Text>
        ) : (
          repairGroups.map((g, idx) => {
            const first = g.arr[0];
            const label = pickVehicleLabel(first);
            const assigned = !!first?.details?.vehicleAssigned;
            const badge = assigned ? 'Asignado' : 'Sin asignar';

            return (
              <TouchableOpacity key={idx} style={styles.groupCard} onPress={() => openRepairGroup(g.key)}>
                <Text style={styles.groupTitle}>{label}</Text>
                <Text style={styles.groupMeta}>
                  {badge} • {g.arr.length} item(s)
                </Text>
                <Text style={styles.groupMetaSmall}>
                  Último: {first.titulo} • {first.fecha}
                </Text>
              </TouchableOpacity>
            );
          })
        )}

        <Text style={[styles.sectionTitle, {marginTop: 20}]}>Compra</Text>
        {purchaseGroups.length === 0 ? (
          <Text style={styles.empty}>Aún no hay evaluaciones de compra.</Text>
        ) : (
          purchaseGroups.map((g, idx) => {
            const first = g.arr[0];
            const label = pickVehicleLabel(first);
            const assigned = !!first?.details?.vehicleAssigned;
            const badge = assigned ? 'Asignado' : 'Sin asignar';

            const evalItem = g.arr.find((x) => x.tipo === 'compra');
            const score = evalItem?.details?.score;
            const lvl = evalItem?.details?.riesgo;
            const scoreText = typeof score === 'number' ? ` • ${lvl || ''} ${score}/100` : '';

            return (
              <TouchableOpacity key={idx} style={styles.groupCard} onPress={() => openPurchaseGroup(g.key)}>
                <Text style={styles.groupTitle}>{label}</Text>
                <Text style={styles.groupMeta}>
                  {badge} • {g.arr.length} item(s){scoreText}
                </Text>
                <Text style={styles.groupMetaSmall}>
                  Sesión: {g.key} • {first.fecha}
                </Text>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: '#f8fafc'},
  container: {padding: 20, paddingBottom: 30},
  title: {fontSize: 22, fontWeight: '900', color: '#0f172a'},
  subtitle: {marginTop: 6, fontSize: 14, color: '#64748b'},

  sectionTitle: {marginTop: 16, fontSize: 16, fontWeight: '900', color: '#0f172a'},
  empty: {marginTop: 10, fontSize: 14, color: '#475569'},

  groupCard: {
    marginTop: 12,
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  groupTitle: {fontSize: 14, fontWeight: '900', color: '#0f172a'},
  groupMeta: {marginTop: 8, fontSize: 13, color: '#334155', fontWeight: '700'},
  groupMetaSmall: {marginTop: 6, fontSize: 12, color: '#64748b'},
});