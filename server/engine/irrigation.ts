export interface IrrigationInput {
  currentMoisture: number;
  fieldCapacity: number;
  cropStage?: string;
  rootDepthMm?: number;
  areaHa: number;
  rainProbability48h?: number;
  rainSource?: string;
  eoMode?: 'live' | 'seeded';
}

export interface IrrigationSession {
  day: string;
  pumpHours: number;
  depthMm: number;
}

export interface IrrigationVerdict {
  verdict: 'Paani dein' | 'Abhi nahi' | '2 din baad';
  verdictHi: string;
  liters: number;
  depthMm: number;
  pumpHours: number;
  schedule: IrrigationSession[];
  window: string;
  methodNote: string;
  severity: 'info' | 'success' | 'warning' | 'danger';
  why: string[];
}

export const PUMP_RATE_LITERS_PER_HOUR = 30000; // 5 HP pump rate (30,000 L/hr)
export const MAX_SINGLE_IRRIGATION_DEPTH_MM = 60; // Max single event soil absorption depth
export const MAX_SESSION_PUMP_HOURS = 3.0; // 05:00-08:00 AM window (3 hours max per morning)

export const CROP_STAGE_ROOT_DEPTH_MM: Record<string, number> = {
  sowing: 150,
  vegetative: 300,
  tillering: 600,
  flowering: 600,
  maturity: 600,
};

export const CROP_STAGE_FACTORS: Record<string, number> = {
  sowing: 0.8,
  vegetative: 0.9,
  tillering: 1.0,
  flowering: 1.1,
  maturity: 0.7,
};

export function computeIrrigation(input: IrrigationInput): IrrigationVerdict {
  const {
    currentMoisture,
    fieldCapacity,
    cropStage = 'tillering',
    rootDepthMm = input.rootDepthMm ?? CROP_STAGE_ROOT_DEPTH_MM[cropStage] ?? 600,
    areaHa,
    rainProbability48h = 15,
    rainSource,
    eoMode = 'seeded',
  } = input;

  const sourceTag = rainSource
    ? `${rainSource}, ${eoMode}`
    : eoMode === 'live'
    ? 'NASA POWER, live'
    : 'seeded — no credentials configured';

  // Drainage Warning Rule (Blueprint Phase 9.2 #3 line 619)
  if (currentMoisture > 80.0) {
    return {
      verdict: 'Abhi nahi',
      verdictHi: 'अभी नहीं (Waterlogged / Over-saturated)',
      liters: 0,
      depthMm: 0,
      pumpHours: 0,
      schedule: [],
      window: 'Drainage required',
      methodNote: 'Clear field drainage channels immediately to prevent root rot',
      severity: 'danger',
      why: [
        `Soil moisture (${currentMoisture.toFixed(1)}%) exceeds 80% waterlogging threshold.`,
        `Drainage warning active: High risk of root rot and oxygen depletion in soil.`,
      ],
    };
  }

  const factor = CROP_STAGE_FACTORS[cropStage] || 1.0;
  const targetMoisture = Math.min(85.0, fieldCapacity * factor);
  const deficitPct = Math.max(0, targetMoisture - currentMoisture);

  // Deferral rule: if rain > 60%
  if (rainProbability48h > 60) {
    return {
      verdict: 'Abhi nahi',
      verdictHi: 'अभी नहीं (Baarish aane ki sambhavna 60%+ hai)',
      liters: 0,
      depthMm: 0,
      pumpHours: 0,
      schedule: [],
      window: 'Agle 48 ghante baad review karein',
      methodNote: 'Baarish ka intezar karein paani bachane ke liye',
      severity: 'info',
      why: [
        `Moisture ${currentMoisture.toFixed(1)}% hai. Target: ${targetMoisture.toFixed(1)}% (fieldCapacity ${fieldCapacity}% x stageFactor ${factor}).`,
        `Rainfall ${rainProbability48h}% (${sourceTag}) — deferring irrigation.`,
      ],
    };
  }

  if (deficitPct < 5.0) {
    return {
      verdict: 'Abhi nahi',
      verdictHi: 'अभी नहीं (Mitti mein kafi naami hai)',
      liters: 0,
      depthMm: 0,
      pumpHours: 0,
      schedule: [],
      window: 'Do din baad check karein',
      methodNote: 'Abhi paani ki zaroorat nahi hai',
      severity: 'success',
      why: [
        `Soil moisture (${currentMoisture.toFixed(1)}%) is optimal relative to crop target (${targetMoisture.toFixed(1)}% = fieldCapacity ${fieldCapacity}% x stageFactor ${factor}).`,
        `No water stress detected for current stage (${cropStage}). Rainfall ${rainProbability48h}% (${sourceTag}).`,
      ],
    };
  }

  // Blueprint formula: depth_mm = deficit_pct / 100 * rootDepth_mm * 0.55
  const rawDepthMm = Number(((deficitPct / 100) * rootDepthMm * 0.55).toFixed(1));
  const cappedDepthMm = Math.min(MAX_SINGLE_IRRIGATION_DEPTH_MM, rawDepthMm);

  // Liters = cappedDepth_mm * area_ha * 10,000 L/mm/ha
  const liters = Math.round(cappedDepthMm * areaHa * 10000);
  const pumpHours = Number((liters / PUMP_RATE_LITERS_PER_HOUR).toFixed(1));

  // Split capped volume into morning sessions of max 3.0 pump hours (05:00-08:00 AM)
  const totalSessions = Math.ceil(pumpHours / MAX_SESSION_PUMP_HOURS);
  const schedule: IrrigationSession[] = [];

  for (let s = 1; s <= totalSessions; s++) {
    const sessionHours = s === totalSessions ? Number((pumpHours - (s - 1) * MAX_SESSION_PUMP_HOURS).toFixed(1)) : MAX_SESSION_PUMP_HOURS;
    const sessionDepth = Number(((cappedDepthMm * sessionHours) / pumpHours).toFixed(1));

    schedule.push({
      day: `Day ${s}`,
      pumpHours: sessionHours,
      depthMm: sessionDepth,
    });
  }

  const firstSessionHours = schedule[0]?.pumpHours ?? pumpHours;
  const firstSessionDepth = schedule[0]?.depthMm ?? cappedDepthMm;

  return {
    verdict: 'Paani dein',
    verdictHi: `Paani dein — Day 1: ${firstSessionHours.toFixed(1)} Ghante Pump (${firstSessionDepth.toFixed(1)} mm)`,
    liters,
    depthMm: cappedDepthMm,
    pumpHours,
    schedule,
    window: 'Aaj subah 05:00 - 08:00 AM (3 hours max per session)',
    methodNote: `Split into ${totalSessions} morning session(s) of max 3.0 hrs each to prevent runoff`,
    severity: 'warning',
    why: [
      `Raw required depth: ${rawDepthMm} mm. Capped single-event depth: ${cappedDepthMm} mm.`,
      `Total volume: ${liters.toLocaleString('en-IN')} L across ${areaHa} ha plot.`,
      `Rainfall 48h: ${rainProbability48h}% (${sourceTag}).`,
    ],
  };
}
