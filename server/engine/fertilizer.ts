export interface FertilizerRecommendationInput {
  currentN: number;
  currentP: number;
  currentK: number;
  targetN: number;
  targetP: number;
  targetK: number;
  ph: number;
  areaHa: number;
  cropName: string;
}

export interface FertilizerDosePlan {
  product: string;
  nutrient: 'N' | 'P' | 'K' | 'lime' | 'gypsum';
  plotKg: number;
  gramsPerSqm: number;
  splitSchedule: string;
  timing: string;
  estimatedCost: number;
  reason: string;
  isOverApplied?: boolean;
}

export function computeFertilizerDose(input: FertilizerRecommendationInput): FertilizerDosePlan[] {
  const { currentN, currentP, currentK, targetN, targetP, targetK, ph, areaHa, cropName } = input;
  const plans: FertilizerDosePlan[] = [];

  // 1. pH Gating check
  if (ph < 5.5) {
    const limeKgHa = (5.8 - ph) * 800; // Lime requirement approx
    const limePlotKg = Number((limeKgHa * areaHa).toFixed(1));
    plans.push({
      product: 'Agricultural Lime (Chuna)',
      nutrient: 'lime',
      plotKg: limePlotKg,
      gramsPerSqm: Number((limeKgHa / 10).toFixed(1)),
      splitSchedule: '100% Basal application before sowing',
      timing: 'At field preparation (5-7 days before planting)',
      estimatedCost: Math.round(limePlotKg * 12),
      reason: `Soil pH (${ph}) is strongly acidic (<5.5). Lime neutralizes acidity so nutrients can be absorbed.`,
    });
  } else if (ph > 8.0) {
    const gypsumKgHa = (ph - 7.5) * 600;
    const gypsumPlotKg = Number((gypsumKgHa * areaHa).toFixed(1));
    plans.push({
      product: 'Agricultural Gypsum',
      nutrient: 'gypsum',
      plotKg: gypsumPlotKg,
      gramsPerSqm: Number((gypsumKgHa / 10).toFixed(1)),
      splitSchedule: '100% Broadcast before irrigation',
      timing: 'Immediately before first watering',
      estimatedCost: Math.round(gypsumPlotKg * 8),
      reason: `Soil pH (${ph}) is alkaline (>8.0). Gypsum improves phosphorus availability and soil structure.`,
    });
  }

  // 2. Nitrogen (Urea 46%)
  const deficitN = Math.max(0, targetN - currentN);
  if (deficitN > 0) {
    const kgNHa = deficitN * 2.24;
    const ureaKgHa = kgNHa / 0.46;
    const plotKg = Number((ureaKgHa * areaHa).toFixed(1));
    plans.push({
      product: 'Urea (46-0-0)',
      nutrient: 'N',
      plotKg,
      gramsPerSqm: Number((ureaKgHa / 10).toFixed(1)),
      splitSchedule: '50% Basal at sowing, 50% Top-dress at tillering',
      timing: 'First split today, second split in 21 days',
      estimatedCost: Math.round(plotKg * 6.5),
      reason: `Nitrogen is ${currentN.toFixed(1)} mg/kg vs ${targetN} mg/kg target for ${cropName}. Deficit is ${deficitN.toFixed(1)} mg/kg.`,
    });
  } else if (currentN > targetN * 1.2) {
    plans.push({
      product: 'Hold Nitrogen',
      nutrient: 'N',
      plotKg: 0,
      gramsPerSqm: 0,
      splitSchedule: 'Skip current Nitrogen dose',
      timing: 'Immediate',
      estimatedCost: 0,
      reason: `Nitrogen (${currentN.toFixed(1)} mg/kg) exceeds target (${targetN} mg/kg) by >20%. Excessive N degrades soil and increases pest vulnerability.`,
      isOverApplied: true,
    });
  }

  // 3. Phosphorus (DAP 46% P2O5)
  const deficitP = Math.max(0, targetP - currentP);
  if (deficitP > 0) {
    const kgPHa = deficitP * 2.24;
    const dapKgHa = kgPHa / 0.46;
    const plotKg = Number((dapKgHa * areaHa).toFixed(1));
    plans.push({
      product: 'DAP (18-46-0)',
      nutrient: 'P',
      plotKg,
      gramsPerSqm: Number((dapKgHa / 10).toFixed(1)),
      splitSchedule: '100% Basal placement near root zone',
      timing: 'At sowing or root zone placement',
      estimatedCost: Math.round(plotKg * 27.0),
      reason: `Phosphorus is ${currentP.toFixed(1)} mg/kg vs ${targetP} mg/kg target for ${cropName}.`,
    });
  }

  // 4. Potassium (MOP 60% K2O)
  const deficitK = Math.max(0, targetK - currentK);
  if (deficitK > 0) {
    const kgKHa = deficitK * 2.24;
    const mopKgHa = kgKHa / 0.60;
    const plotKg = Number((mopKgHa * areaHa).toFixed(1));
    plans.push({
      product: 'MOP (0-0-60)',
      nutrient: 'K',
      plotKg,
      gramsPerSqm: Number((mopKgHa / 10).toFixed(1)),
      splitSchedule: '100% Basal application',
      timing: 'At field prep or early vegetative stage',
      estimatedCost: Math.round(plotKg * 34.0),
      reason: `Potassium is ${currentK.toFixed(1)} mg/kg vs ${targetK} mg/kg target for ${cropName}.`,
    });
  }

  return plans;
}
