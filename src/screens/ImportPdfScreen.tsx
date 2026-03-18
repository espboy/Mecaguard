import React, {useState} from 'react';
import {
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
  ActivityIndicator,
  Linking,
} from 'react-native';

import * as DocumentPicker from '@react-native-documents/picker';

import {addHistory} from '../services/storageService';
import {
  analyzeReportPdf,
  ParsedDtc,
  RiskResultApi,
  VehicleDetected,
} from '../services/pdfApi';

type ItemRowProps = {
  item: ParsedDtc;
  onOpen: () => void;
};

function ItemRow({item, onOpen}: ItemRowProps) {
  return (
    <TouchableOpacity style={styles.row} onPress={onOpen}>
      <View style={{flex: 1}}>
        <Text style={styles.code}>{item.code}</Text>
        <Text style={styles.desc} numberOfLines={2}>
          {item.title
            ? item.title
            : item.description
              ? item.description
              : 'Sin descripción'}
        </Text>
        <Text style={styles.meta}>
          {item.system}
          {item.status ? ` • ${item.status}` : ''}
          {typeof item.severity === 'number' ? ` • Sev ${item.severity}/5` : ''}
          {item.kb_source ? ` • ${item.kb_source}` : ''}
        </Text>
      </View>
      <Text style={styles.chev}>›</Text>
    </TouchableOpacity>
  );
}

function labelRisk(level: RiskResultApi['level']) {
  if (level === 'high') return 'Riesgo ALTO';
  if (level === 'medium') return 'Riesgo MEDIO';
  return 'Riesgo BAJO';
}

function labelConfidence(c: RiskResultApi['confidence']) {
  if (c === 'high') return 'Confianza alta';
  if (c === 'medium') return 'Confianza media';
  return 'Confianza baja';
}

function isPickerCancel(err: any) {
  const code = err?.code || err?.name;
  const msg = (err?.message || '').toLowerCase();
  return (
    code === 'DOCUMENT_PICKER_CANCELED' ||
    code === 'CANCELED' ||
    msg.includes('cancel')
  );
}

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

function makeSessionId() {
  return `buy-${Date.now()}`;
}

function makeVehicleKey(v: VehicleDetected | null, fallbackName: string) {
  const vin = v?.vin ? String(v.vin).toUpperCase() : null;
  if (vin && vin.length >= 11) return `VIN:${vin}`;
  const make = (v?.make || '').toLowerCase().replace(/\s+/g, '');
  const model = (v?.model || '').toLowerCase().replace(/\s+/g, '');
  const year = v?.year ? String(v.year) : '';
  const engine = (v?.engine || '').toLowerCase().replace(/\s+/g, '');
  const base = [make, model, year, engine].filter(Boolean).join('-');
  return base ? `MANUAL:${base}` : `MANUAL:${fallbackName}-${Date.now()}`;
}

export default function ImportPdfScreen({navigation}: any) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [dtcs, setDtcs] = useState<ParsedDtc[]>([]);
  const [risk, setRisk] = useState<RiskResultApi | null>(null);
  const [vehicle, setVehicle] = useState<VehicleDetected | null>(null);

  // Guardamos estos para que “Confirmar vehículo detectado” actualice ambos items
  const [lastScope, setLastScope] = useState<'repair' | 'purchase' | null>(null);
  const [lastSessionId, setLastSessionId] = useState<string | null>(null);
  const [lastVehicleKey, setLastVehicleKey] = useState<string | null>(null);

  const pickPdf = async () => {
    try {
      setLoading(true);
      setDtcs([]);
      setRisk(null);
      setVehicle(null);
      setLastScope(null);
      setLastSessionId(null);
      setLastVehicleKey(null);

      const results = await DocumentPicker.pick({
        type: [DocumentPicker.types.pdf],
        allowMultiSelection: false,
      });

      const file = Array.isArray(results) ? results[0] : (results as any);

      if (!file?.uri) {
        setLoading(false);
        Alert.alert('Error', 'No se pudo obtener el archivo seleccionado.');
        return;
      }

      const name = file.name || 'reporte.pdf';
      const uri = file.uri;
      const mime = file.mimeType || file.type || 'application/pdf';

      setFileName(name);

      const analyzed = await analyzeReportPdf({uri, name, type: mime});
      setDtcs(analyzed.dtcs || []);
      setRisk(analyzed.risk);
      setVehicle(analyzed.meta?.vehicleDetected || null);

      // Elegir scope (reparación vs compra)
      Alert.alert(
        '¿Este reporte es para…?',
        'Elige cómo se organizará en historial.',
        [
          {
            text: 'Reparación (mi vehículo)',
            onPress: async () => {
              const vdet = analyzed.meta?.vehicleDetected || null;
              const vKey = makeVehicleKey(vdet, 'pdf');
              setLastScope('repair');
              setLastVehicleKey(vKey);

              const baseDetails = {
                fileName: name,
                vehicleDetected: vdet,
                vehicleAssigned: null,
                vehicleAssignedAt: null,
              };

              const diagId = `rep-diag-${Date.now()}`;
              await addHistory({
                id: diagId,
                tipo: 'diagnostico',
                scope: 'repair',
                vehicleKey: vKey,
                sessionId: null,
                titulo: 'Diagnóstico (PDF)',
                resultado:
                  analyzed.dtcs?.length
                    ? `${analyzed.dtcs.length} códigos detectados`
                    : 'Sin códigos detectados',
                fecha: new Date().toLocaleString(),
                details: {
                  kind: 'diagnostico',
                  ...baseDetails,
                  acciones:
                    analyzed.dtcs?.length
                      ? ['Revisar códigos', 'Seguir pruebas rápidas', 'Crear plan de acción']
                      : ['Verificar si el PDF tiene texto (si es escaneado, requiere OCR)'],
                  conclusion:
                    analyzed.dtcs?.length
                      ? 'Se detectaron códigos y se enriquecieron con KB.'
                      : 'No se detectaron códigos.',
                },
              });

              const planId = `rep-plan-${Date.now() + 1}`;
              await addHistory({
                id: planId,
                tipo: 'compra', // usamos "compra" solo como “resumen IA”; si quieres, lo cambiamos a diagnostico también
                scope: 'repair',
                vehicleKey: vKey,
                sessionId: null,
                titulo: 'Resumen IA (Reparación)',
                resultado: `${labelRisk(analyzed.risk.level)} • ${analyzed.risk.score}/100`,
                fecha: new Date().toLocaleString(),
                details: {
                  kind: 'repair_summary',
                  ...baseDetails,
                  riesgo: analyzed.risk.level,
                  score: analyzed.risk.score,
                  maxScore: 100,
                  acciones: analyzed.risk.actionPlan,
                  conclusion: analyzed.risk.reasons.join(' '),
                },
              });

              setLoading(false);
              Alert.alert('Listo', 'Se guardó en “En reparación”.');
            },
          },
          {
            text: 'Compra (evaluación)',
            onPress: async () => {
              const sessionId = makeSessionId();
              setLastScope('purchase');
              setLastSessionId(sessionId);

              const vdet = analyzed.meta?.vehicleDetected || null;

              const baseDetails = {
                fileName: name,
                vehicleDetected: vdet,
                vehicleAssigned: null,
                vehicleAssignedAt: null,
              };

              const diagId = `buy-diag-${Date.now()}`;
              await addHistory({
                id: diagId,
                tipo: 'diagnostico',
                scope: 'purchase',
                vehicleKey: null,
                sessionId,
                titulo: 'Reporte (PDF)',
                resultado:
                  analyzed.dtcs?.length
                    ? `${analyzed.dtcs.length} códigos detectados`
                    : 'Sin códigos detectados',
                fecha: new Date().toLocaleString(),
                details: {
                  kind: 'diagnostico',
                  ...baseDetails,
                  acciones:
                    analyzed.dtcs?.length
                      ? ['Revisar códigos', 'Ver severidad/costo', 'Evaluar riesgos']
                      : ['Verificar si el PDF tiene texto (si es escaneado, requiere OCR)'],
                  conclusion:
                    analyzed.dtcs?.length
                      ? 'Se detectaron códigos y se enriquecieron con KB.'
                      : 'No se detectaron códigos.',
                },
              });

              const evalId = `buy-eval-${Date.now() + 1}`;
              await addHistory({
                id: evalId,
                tipo: 'compra',
                scope: 'purchase',
                vehicleKey: null,
                sessionId,
                titulo: 'Evaluación de compra (IA)',
                resultado: `${labelRisk(analyzed.risk.level)} • ${analyzed.risk.score}/100 • ${labelConfidence(analyzed.risk.confidence)}`,
                fecha: new Date().toLocaleString(),
                details: {
                  kind: 'compra',
                  ...baseDetails,
                  riesgo: analyzed.risk.level,
                  score: analyzed.risk.score,
                  maxScore: 100,
                  acciones: analyzed.risk.actionPlan,
                  conclusion: analyzed.risk.reasons.join(' '),
                },
              });

              setLoading(false);
              Alert.alert('Listo', 'Se guardó en “Compra”.');
            },
          },
        ],
        {cancelable: false},
      );
    } catch (err: any) {
      setLoading(false);
      if (isPickerCancel(err)) return;

      console.log('DocumentPicker ERROR:', err);
      console.log('DocumentPicker ERROR JSON:', JSON.stringify(err, null, 2));

      const msg =
        err?.message ||
        err?.cause?.message ||
        err?.error ||
        'No se pudo abrir el selector. Revisa permisos o recompila.';
      setTimeout(() => {
        try {
          Alert.alert('Error', msg);
        } catch {}
      }, 250);
    }
  };

  const openDtc = (dtc: ParsedDtc) => {
    const itemForDetail = {
      id: `pdf-${Date.now()}-${dtc.code}`,
      tipo: dtc.system === 'powertrain' ? 'diagnostico' : 'compra',
      titulo: `Código ${dtc.code} (PDF)`,
      resultado: `${dtc.system}${dtc.status ? ` • ${dtc.status}` : ''}`,
      fecha: new Date().toLocaleString(),
      details: {
        kind: 'diagnostico',
        codigo: dtc.code,
        descripcion: dtc.description || undefined,

        title: dtc.title || undefined,
        severity: dtc.severity ?? undefined,
        drive_advice: dtc.drive_advice || undefined,
        purchase_impact: dtc.purchase_impact || undefined,
        cost_range_mxn: dtc.cost_range_mxn || undefined,
        common_causes: dtc.common_causes || undefined,
        quick_tests: dtc.quick_tests || undefined,
        kb_source: dtc.kb_source || undefined,

        vehicleDetected: vehicle || undefined,

        conclusion:
          'Este código fue extraído de un reporte PDF. Confirma con revisión física si es necesario.',
      },
    };

    navigation.navigate('ReportDetail', {item: itemForDetail});
  };

  const links = vehicle?.auction?.links || [];
  const showVehicleCard =
    !!vehicle &&
    (!!vehicle.vin || !!vehicle.make || !!vehicle.model || !!vehicle.year || !!vehicle.engine);

  const canConfirm = !!vehicle && (!!lastSessionId || !!lastVehicleKey);

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={dtcs}
        keyExtractor={(item) => item.code}
        renderItem={({item}) => <ItemRow item={item} onOpen={() => openDtc(item)} />}
        contentContainerStyle={{paddingBottom: 40}}
        ListHeaderComponent={
          <>
            <Text style={styles.title}>Importar reporte PDF</Text>
            <Text style={styles.subtitle}>
              Importa un PDF, extrae códigos, calcula riesgo, detecta vehículo y organiza el historial.
            </Text>

            <TouchableOpacity style={styles.button} onPress={pickPdf} disabled={loading}>
              <Text style={styles.buttonText}>
                {loading ? 'Procesando...' : 'Seleccionar PDF'}
              </Text>
            </TouchableOpacity>

            {fileName ? <Text style={styles.file}>Archivo: {fileName}</Text> : null}

            {loading ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator />
                <Text style={styles.loadingText}>Analizando reporte...</Text>
              </View>
            ) : null}

            {showVehicleCard ? (
              <View style={styles.vehicleCard}>
                <Text style={styles.vehicleTitle}>Vehículo detectado</Text>
                <Text style={styles.vehicleLine}>
                  {(vehicle?.make || 'Marca?') + ' ' + (vehicle?.model || 'Modelo?')}{' '}
                  {vehicle?.year ? `${vehicle.year}` : ''}
                  {vehicle?.engine ? ` • ${vehicle.engine}` : ''}
                </Text>

                <Text style={styles.vehicleVin}>
                  VIN: {vehicle?.vin ?? 'No detectado'}{' '}
                  {vehicle?.vinLast6 ? `(…${vehicle.vinLast6})` : ''}
                </Text>

                {links.length > 0 ? (
                  <>
                    <Text style={styles.sectionLabel}>Ver historial / subasta</Text>
                    {links.map((l, i) => (
                      <TouchableOpacity key={i} style={styles.linkBtn} onPress={() => openUrl(l.url)}>
                        <Text style={styles.linkBtnText}>{l.label}</Text>
                      </TouchableOpacity>
                    ))}
                  </>
                ) : null}

                <TouchableOpacity
                  style={[styles.secondaryBtn, {marginTop: 12, opacity: canConfirm ? 1 : 0.6}]}
                  onPress={() => {
                    if (!canConfirm) {
                      Alert.alert('Primero', 'Importa y elige si es Reparación o Compra.');
                      return;
                    }
                    navigation.navigate('VehicleDetected', {
                      scope: lastScope,
                      sessionId: lastSessionId,
                      vehicleKey: lastVehicleKey,
                      vehicleDetected: vehicle,
                    });
                  }}
                  disabled={!canConfirm}
                >
                  <Text style={styles.secondaryBtnText}>Confirmar / quitar asignación</Text>
                </TouchableOpacity>

                <Text style={styles.hint}>
                  Esta confirmación se aplicará a los reportes creados por esta importación.
                </Text>
              </View>
            ) : null}

            {risk ? (
              <View style={styles.riskCard}>
                <Text style={styles.riskTitle}>Resultado IA (resumen)</Text>
                <Text style={styles.riskValue}>
                  {labelRisk(risk.level)} • {risk.score}/100 • {labelConfidence(risk.confidence)}
                </Text>

                <Text style={styles.sectionLabel}>Por qué</Text>
                {risk.reasons.slice(0, 6).map((r, i) => (
                  <Text key={i} style={styles.bullet}>• {r}</Text>
                ))}

                <Text style={styles.sectionLabel}>Plan de acción (resumen)</Text>
                {risk.actionPlan.slice(0, 10).map((p, i) => (
                  <Text key={i} style={styles.bullet}>• {p}</Text>
                ))}
              </View>
            ) : null}

            <View style={styles.listHeader}>
              <Text style={styles.listTitle}>Códigos detectados</Text>
              <Text style={styles.listCount}>{dtcs.length}</Text>
            </View>

            {dtcs.length === 0 && !loading ? (
              <Text style={styles.empty}>
                Aún no hay códigos. Importa un PDF para ver resultados.
              </Text>
            ) : null}
          </>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f8fafc'},

  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0f172a',
    marginBottom: 6,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 16,
    lineHeight: 20,
    paddingHorizontal: 20,
  },

  button: {
    backgroundColor: '#0f172a',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginHorizontal: 20,
  },
  buttonText: {color: '#fff', fontSize: 15, fontWeight: '800'},

  file: {marginTop: 10, fontSize: 12, color: '#475569', paddingHorizontal: 20},

  loadingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
    paddingHorizontal: 20,
  },
  loadingText: {fontSize: 13, color: '#475569'},

  vehicleCard: {
    marginTop: 16,
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginHorizontal: 20,
  },
  vehicleTitle: {fontSize: 15, fontWeight: '900', color: '#0f172a'},
  vehicleLine: {marginTop: 8, fontSize: 13, color: '#0f172a', fontWeight: '800'},
  vehicleVin: {marginTop: 6, fontSize: 12, color: '#64748b'},

  linkBtn: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#0f172a',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  linkBtnText: {color: '#0f172a', fontSize: 13, fontWeight: '900'},

  riskCard: {
    marginTop: 16,
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginHorizontal: 20,
  },
  riskTitle: {fontSize: 15, fontWeight: '900', color: '#0f172a'},
  riskValue: {marginTop: 8, fontSize: 14, fontWeight: '900', color: '#0f172a'},

  sectionLabel: {marginTop: 12, fontSize: 13, fontWeight: '900', color: '#64748b'},
  bullet: {marginTop: 6, fontSize: 13, color: '#334155', lineHeight: 18},
  hint: {marginTop: 10, fontSize: 12, color: '#64748b', lineHeight: 16},

  secondaryBtn: {
    backgroundColor: '#059669',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  secondaryBtnText: {color: '#fff', fontSize: 14, fontWeight: '900'},

  listHeader: {
    marginTop: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  listTitle: {fontSize: 16, fontWeight: '900', color: '#0f172a'},
  listCount: {fontSize: 14, fontWeight: '800', color: '#64748b'},

  empty: {marginTop: 10, fontSize: 14, color: '#475569', paddingHorizontal: 20},

  row: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginTop: 12,
    marginHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  code: {fontSize: 16, fontWeight: '900', color: '#0f172a'},
  desc: {marginTop: 6, fontSize: 13, color: '#334155', lineHeight: 18},
  meta: {marginTop: 6, fontSize: 12, color: '#64748b'},
  chev: {fontSize: 22, color: '#94a3b8', paddingLeft: 10},
});