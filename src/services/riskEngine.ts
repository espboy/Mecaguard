export type DtcInput = {
  code: string;
  system: 'powertrain' | 'chassis' | 'body' | 'network';
  status?: string | null;
  description?: string | null;
};

export type RiskLevel = 'low' | 'medium' | 'high';

export type RiskResult = {
  overallRisk: RiskLevel;
  confidence: 'low' | 'medium' | 'high';
  score: number;
  reasons: string[];
  actionPlan: string[];
};

function norm(s?: string | null) {
  return (s ?? '').toUpperCase();
}
function isActive(status?: string | null) {
  return norm(status).includes('ACTIVE');
}
function isStored(status?: string | null) {
  const s = norm(status);
  return s.includes('STORED') || s.includes('HISTORY') || s.includes('PERMANENT');
}
function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}
function codePrefix(code: string) {
  return (code || '').trim().toUpperCase().charAt(0);
}

function estimateSeverity(dtc: DtcInput): number {
  const c = norm(dtc.code);
  const d = norm(dtc.description);

  const criticalEngine = ['OIL PRESSURE', 'OVERHEAT', 'TRANSMISSION', 'MISFIRE', 'KNOCK', 'NO START'];
  const highEngine = ['CAMSHAFT', 'CRANKSHAFT', 'ACTUATOR', 'ACTUATOR CIRCUIT OPEN', 'TIMING', 'DEACTIVATION CONTROL CIRCUIT', 'CATALYST'];
  const mediumEngine = ['OXYGEN SENSOR', 'O2 SENSOR', 'HEATER CIRCUIT', 'EVAP', 'EGR', 'FUEL TRIM', 'AIR FLOW', 'THROTTLE', 'SOLENOID', 'VVT'];

  const chassisHigh = ['ABS', 'BRAKE', 'STEERING', 'STABILITY', 'TRACTION'];

  const prefix = codePrefix(c);

  if (prefix === 'P') {
    if (c.startsWith('P34')) return 3;
    if (criticalEngine.some(k => d.includes(k))) return 3;
    if (highEngine.some(k => d.includes(k))) return 3;
    if (mediumEngine.some(k => d.includes(k))) return 2;
    return 2;
  }

  if (prefix === 'C') {
    if (chassisHigh.some(k => d.includes(k))) return 3;
    return 2;
  }

  if (prefix === 'U') return 1;
  return 1;
}

export function evaluatePurchaseRiskFromDtcs(dtcs: DtcInput[]): RiskResult {
  const pAll = dtcs.filter(d => d.system === 'powertrain');
  const pActive = pAll.filter(d => isActive(d.status));
  const cActive = dtcs.filter(d => d.system === 'chassis' && isActive(d.status));

  const activePowertrain = pActive.length;
  const activeChassis = cActive.length;

  // anti-sesgo: top3 P al 100%, resto al 40%
  const pScored = pAll
    .map(d => ({d, sev: estimateSeverity(d), stateW: isActive(d.status) ? 1.0 : 0.35}))
    .sort((a, b) => {
      const aA = isActive(a.d.status) ? 1 : 0;
      const bA = isActive(b.d.status) ? 1 : 0;
      if (aA !== bA) return bA - aA;
      return b.sev - a.sev;
    });

  const topP = pScored.slice(0, 3);
  const restP = pScored.slice(3);

  let raw = 0;
  for (const x of topP) raw += x.sev * 14 * x.stateW;
  for (const x of restP) raw += x.sev * 14 * x.stateW * 0.4;

  // Códigos no-motor suman poco (no dominan)
  for (const d of dtcs.filter(d => d.system !== 'powertrain')) {
    const sev = estimateSeverity(d);
    const stateW = isActive(d.status) ? 1.0 : 0.35;
    const systemW = d.system === 'chassis' ? 0.55 : 0.20;
    raw += sev * 10 * stateW * systemW;
  }

  const score = clamp(Math.round(raw), 0, 100);

  // HARD RULES
  const hasHighEngineActive = pActive.some(d => estimateSeverity(d) === 3);
  const criticalKeywords = ['OIL PRESSURE', 'OVERHEAT', 'TRANSMISSION', 'MISFIRE', 'KNOCK'];
  const hasCriticalEngineActive = pActive.some(d => criticalKeywords.some(k => norm(d.description).includes(k)));

  let overall: RiskLevel = score >= 65 ? 'high' : score >= 35 ? 'medium' : 'low';
  if (hasHighEngineActive && overall === 'low') overall = 'medium';
  if (activePowertrain > 0 && activeChassis > 0) overall = 'high';
  if (hasCriticalEngineActive) overall = 'high';

  const withDesc = dtcs.filter(d => (d.description ?? '').trim().length > 10).length;
  const confidence: 'low' | 'medium' | 'high' =
    withDesc >= Math.min(5, dtcs.length) ? 'high' : withDesc >= 2 ? 'medium' : 'low';

  const reasons: string[] = [];
  if (activePowertrain > 0) reasons.push(`Motor/transmisión: ${activePowertrain} código(s) ACTIVE (principal criterio).`);
  if (hasHighEngineActive) reasons.push('Hay al menos 1 código de motor ACTIVE con severidad alta.');
  if (hasCriticalEngineActive) reasons.push('Se detectó palabra clave crítica (transmisión/misfire/sobrecalentamiento/presión de aceite).');
  if (activeChassis > 0) reasons.push(`Chasis/seguridad: ${activeChassis} código(s) ACTIVE.`);
  if (reasons.length === 0) reasons.push('No hay evidencia suficiente; re-scan y prueba de manejo.');

  const actionPlan: string[] = [];
  actionPlan.push('Prioridad 1 (Motor/Transmisión):');
  for (const x of pScored.filter(x => isActive(x.d.status)).slice(0, 5)) {
    actionPlan.push(`• Revisar ${x.d.code}${x.d.description ? ` — ${x.d.description}` : ''}`);
  }
  if (actionPlan.length === 1) actionPlan.push('• No hay códigos ACTIVE de motor. Realiza prueba de manejo y re-scan.');

  if (activeChassis > 0) {
    actionPlan.push('Prioridad 2 (Chasis/seguridad):');
    for (const d of cActive.slice(0, 3)) actionPlan.push(`• Revisar ${d.code}${d.description ? ` — ${d.description}` : ''}`);
  }

  actionPlan.push('Siguiente paso: prueba de manejo (15–20 min) + re-scan. Si es compra, pide revisión en taller.');

  return {overallRisk: overall, confidence, score, reasons, actionPlan};
}