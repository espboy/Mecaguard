import AsyncStorage from '@react-native-async-storage/async-storage';

export type Vehicle = {
  marca: string;
  modelo: string;
  anio: number;
  motor?: string;
  vin?: string;
};

export type HistoryScope = 'repair' | 'purchase';

export type HistoryItem = {
  id: string;
  tipo: 'diagnostico' | 'compra';
  scope: HistoryScope;

  // Agrupación
  vehicleKey?: string | null; // para repair
  sessionId?: string | null;  // para purchase

  titulo: string;
  resultado: string;
  fecha: string;

  details?: any;
};

const KEYS = {
  VEHICLE: '@mecaguard:vehicle',
  HISTORY: '@mecaguard:history',
};

// ---------- VEHICLE ----------
export async function saveVehicle(vehicle: Vehicle | null) {
  if (!vehicle) {
    await AsyncStorage.removeItem(KEYS.VEHICLE);
    return;
  }
  await AsyncStorage.setItem(KEYS.VEHICLE, JSON.stringify(vehicle));
}

export async function getVehicle(): Promise<Vehicle | null> {
  const raw = await AsyncStorage.getItem(KEYS.VEHICLE);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// ---------- HISTORY ----------
export async function getHistory(): Promise<HistoryItem[]> {
  const raw = await AsyncStorage.getItem(KEYS.HISTORY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return [];
  } catch {
    return [];
  }
}

export async function saveHistory(items: HistoryItem[]) {
  await AsyncStorage.setItem(KEYS.HISTORY, JSON.stringify(items));
}

export async function addHistory(item: HistoryItem) {
  const current = await getHistory();
  const updated = [item, ...current];
  await saveHistory(updated);
}

export async function getLastHistoryItem(): Promise<HistoryItem | null> {
  const all = await getHistory();
  return all.length > 0 ? all[0] : null;
}