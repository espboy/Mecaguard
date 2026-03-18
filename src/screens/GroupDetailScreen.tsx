import React, {useCallback, useMemo, useState} from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {getHistory, HistoryItem} from '../services/storageService';

type RouteParams = {
  mode: 'repair' | 'purchase';
  groupKey: string; // vehicleKey o sessionId
};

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

function prettyTipo(tipo: HistoryItem['tipo']) {
  return tipo === 'compra' ? 'Compra' : 'Diagnóstico';
}

export default function GroupDetailScreen({route, navigation}: any) {
  const params: RouteParams = route.params;

  const [items, setItems] = useState<HistoryItem[]>([]);

  const load = async () => {
    const all = await getHistory();

    const filtered = all.filter((x) => {
      if (params.mode === 'repair') {
        return x.scope === 'repair' && String(x.vehicleKey) === String(params.groupKey);
      }
      return x.scope === 'purchase' && String(x.sessionId) === String(params.groupKey);
    });

    // Ordena por fecha (ya viene string, pero al menos conserva orden de guardado)
    setItems(filtered);
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, [params.mode, params.groupKey]),
  );

  const headerInfo = useMemo(() => {
    const first = items[0];
    const label = first ? pickVehicleLabel(first) : 'Grupo';
    const assigned = !!first?.details?.vehicleAssigned;
    const badge = assigned ? 'Asignado' : 'Sin asignar';

    // si es compra, intenta traer score
    let extra = '';
    if (params.mode === 'purchase') {
      const evalItem = items.find((x) => x.tipo === 'compra');
      const score = evalItem?.details?.score;
      const lvl = evalItem?.details?.riesgo;
      if (typeof score === 'number') extra = ` • ${lvl || ''} ${score}/100`;
    }

    return {label, badge, extra};
  }, [items, params.mode]);

  const openAssign = () => {
    const first = items[0];
    if (!first) return;

    const detected = first?.details?.vehicleDetected || null;
    const assigned = first?.details?.vehicleAssigned || null;
    const v = detected || assigned;

    if (!v) {
      navigation.navigate('VehicleDetected', {
        scope: params.mode,
        sessionId: params.mode === 'purchase' ? params.groupKey : null,
        vehicleKey: params.mode === 'repair' ? params.groupKey : null,
        vehicleDetected: {make: null, model: null, year: null, vin: null, auction: {links: []}},
      });
      return;
    }

    navigation.navigate('VehicleDetected', {
      scope: params.mode,
      sessionId: params.mode === 'purchase' ? params.groupKey : null,
      vehicleKey: params.mode === 'repair' ? params.groupKey : null,
      vehicleDetected: v,
    });
  };

  const renderItem = ({item}: {item: HistoryItem}) => {
    const assigned = !!item?.details?.vehicleAssigned;
    const tag = assigned ? 'Asignado' : '—';
    return (
      <TouchableOpacity
        style={styles.itemCard}
        onPress={() => navigation.navigate('ReportDetail', {item})}
      >
        <Text style={styles.itemTitle}>{item.titulo}</Text>
        <Text style={styles.itemMeta}>
          {prettyTipo(item.tipo)} • {item.fecha} • {tag}
        </Text>
        <Text style={styles.itemResult} numberOfLines={2}>
          {item.resultado}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {params.mode === 'repair' ? 'En reparación' : 'Compra'}
        </Text>
        <Text style={styles.subtitle}>{headerInfo.label}</Text>
        <Text style={styles.badge}>
          {headerInfo.badge}
          {headerInfo.extra}
        </Text>

        <TouchableOpacity style={styles.assignBtn} onPress={openAssign}>
          <Text style={styles.assignBtnText}>Asignar / quitar vehículo</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={items}
        keyExtractor={(x) => x.id}
        renderItem={renderItem}
        contentContainerStyle={{padding: 16, paddingBottom: 30}}
        ListEmptyComponent={
          <Text style={styles.empty}>No hay items en este grupo.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: '#f8fafc'},
  header: {padding: 16, paddingBottom: 10},
  title: {fontSize: 20, fontWeight: '900', color: '#0f172a'},
  subtitle: {marginTop: 8, fontSize: 13, color: '#334155', fontWeight: '800'},
  badge: {marginTop: 6, fontSize: 12, color: '#64748b'},

  assignBtn: {
    marginTop: 12,
    backgroundColor: '#0f172a',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  assignBtnText: {color: '#fff', fontWeight: '900', fontSize: 13},

  itemCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  itemTitle: {fontSize: 14, fontWeight: '900', color: '#0f172a'},
  itemMeta: {marginTop: 6, fontSize: 12, color: '#64748b'},
  itemResult: {marginTop: 8, fontSize: 13, color: '#334155', lineHeight: 18},

  empty: {padding: 16, fontSize: 14, color: '#475569'},
});