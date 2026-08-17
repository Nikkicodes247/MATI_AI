// Soil Health Pure Functions (Phase 9 & 3.5 rules)

export function getPHStatus(ph: number): { label: string; severity: 'info' | 'success' | 'warning' | 'danger' } {
  if (ph < 5.5) return { label: 'Teevra Amliya (Strongly Acidic)', severity: 'danger' };
  if (ph < 6.0) return { label: 'Amliya (Acidic)', severity: 'warning' };
  if (ph > 8.0) return { label: 'Teevra Kshariya (Strongly Alkaline)', severity: 'danger' };
  if (ph > 7.5) return { label: 'Kshariya (Alkaline)', severity: 'warning' };
  return { label: 'Samanaya (Neutral / Optimal 6.0-7.5)', severity: 'success' };
}

export function getMoistureStatus(moisture: number): { label: string; severity: 'info' | 'success' | 'warning' | 'danger' } {
  if (moisture < 20) return { label: 'Ati Shushk (Very Dry)', severity: 'danger' };
  if (moisture < 35) return { label: 'Shushk (Dry — Urgent Water)', severity: 'danger' };
  if (moisture < 50) return { label: 'Kam Naami (Dry — Needs Water)', severity: 'warning' };
  if (moisture > 80) return { label: 'Ati Geela (Waterlogged)', severity: 'danger' };
  if (moisture > 75) return { label: 'Geela (Wet)', severity: 'warning' };
  return { label: 'Kafi Naami (Optimal Moisture)', severity: 'success' };
}

export function getFertilityStatus(fertility: number): { label: string; severity: 'info' | 'success' | 'warning' | 'danger' } {
  if (fertility < 40) return { label: 'Kam Urvarak (Low Fertility)', severity: 'warning' };
  if (fertility > 70) return { label: 'Uchha Urvarak (High Fertility)', severity: 'success' };
  return { label: 'Madhyam Urvarak (Medium Fertility)', severity: 'info' };
}

export function getAQIStatus(aqi: number): { label: string; severity: 'info' | 'success' | 'warning' | 'danger' } {
  if (aqi <= 50) return { label: 'Achhi Hawa (Good)', severity: 'success' };
  if (aqi <= 100) return { label: 'Samanaya Hawa (Satisfactory)', severity: 'info' };
  if (aqi <= 200) return { label: 'Madhyam Hawa (Moderate)', severity: 'warning' };
  return { label: 'Kharab Hawa (Poor / Severe)', severity: 'danger' };
}

// Blueprint formula: fertility 40 / moisture 30 / pH band 30
export function computeOverallHealth(ph: number, moisture: number, fertility: number): number {
  let phBonus = 20;
  if (ph >= 6.0 && ph <= 7.5) phBonus = 30;
  else if (ph >= 5.5 && ph <= 8.0) phBonus = 20;
  else phBonus = 10;

  const moistureScore = (Math.min(moisture, 75) / 75) * 30;
  const fertScore = (Math.min(fertility, 100) / 100) * 40;

  return Math.round(phBonus + moistureScore + fertScore);
}

export function getHealthScoreBand(score: number): { band: string; severity: 'info' | 'success' | 'warning' | 'danger' } {
  if (score >= 75) return { band: 'Uttam (Optimal / High Health)', severity: 'success' };
  if (score >= 55) return { band: 'Samanaya (Moderate Health)', severity: 'info' };
  if (score >= 35) return { band: 'Kharab (Poor Health)', severity: 'warning' };
  return { band: 'Ati Kharab (Critical / Severe Degraded)', severity: 'danger' };
}
