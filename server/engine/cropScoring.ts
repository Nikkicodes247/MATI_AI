export interface CropScoreInput {
  ph: number;
  moisture: number;
  n: number;
  p: number;
  k: number;
  soilType: string;
  previousCropId?: string;
}

export interface CropCandidate {
  id: string;
  name: string;
  nameHi: string;
  icon: string;
  season: string;
  phOptMin: number;
  phOptMax: number;
  moistureOpt: number;
  targetN: number;
  targetP: number;
  targetK: number;
  waterMm: number;
  yieldTHaMax: number;
  soilTypes: string[]; // JSON parsed
}

export interface CropRecommendationResult {
  cropId: string;
  name: string;
  nameHi: string;
  icon: string;
  suitabilityScore: number;
  rank: number;
  expectedYieldTHa: number;
  expectedRevenuePerHa: number;
  why: string[];
  risks: string[];
}

function calculateTriangularFit(val: number, optMin: number, optMax: number, tol = 1.5): number {
  if (val >= optMin && val <= optMax) return 1.0;
  if (val < optMin) {
    return Math.max(0, 1.0 - (optMin - val) / tol);
  }
  return Math.max(0, 1.0 - (val - optMax) / tol);
}

export function scoreCrops(
  candidates: CropCandidate[],
  input: CropScoreInput,
  prices: Record<string, number> // cropId -> pricePerQuintal
): CropRecommendationResult[] {
  const { ph, moisture, n, p, k, soilType, previousCropId } = input;

  const results: CropRecommendationResult[] = candidates.map((c) => {
    const phFit = calculateTriangularFit(ph, c.phOptMin, c.phOptMax, 1.5);
    const moistureFit = calculateTriangularFit(moisture, c.moistureOpt - 10, c.moistureOpt + 10, 25);
    const nFit = calculateTriangularFit(n, c.targetN - 20, c.targetN + 20, 40);

    const soilTypeFit = c.soilTypes.includes(soilType) ? 1.0 : 0.6;
    const seasonFit = 1.0; // Current season alignment

    let suitability = Math.round(
      (0.3 * phFit + 0.25 * moistureFit + 0.25 * nFit + 0.1 * soilTypeFit + 0.1 * seasonFit) * 100
    );

    const why: string[] = [];
    const risks: string[] = [];

    // Mono-cropping penalty
    if (previousCropId && previousCropId === c.id) {
      suitability = Math.max(10, suitability - 15);
      risks.push(`Mono-cropping penalty (-15%): Same crop (${c.name}) grown last season.`);
    }

    if (phFit > 0.8) why.push(`Soil pH (${ph}) matches ${c.name}'s optimal range (${c.phOptMin}-${c.phOptMax}).`);
    if (nFit > 0.7) why.push(`Nitrogen (${n} mg/kg) is well-aligned with target (${c.targetN} mg/kg).`);
    if (soilTypeFit === 1.0) why.push(`${soilType} soil is ideal for ${c.name}.`);

    if (moisture < c.moistureOpt - 15) {
      risks.push(`Moisture (${moisture}%) is lower than ideal (${c.moistureOpt}%); requires irrigation.`);
    }

    const pricePerQ = prices[c.id] || 2200;
    const yieldTHa = Number(((c.yieldTHaMax + 3.0) / 2).toFixed(1));
    const revenueHa = Math.round(yieldTHa * 10 * pricePerQ); // 1 tonne = 10 quintals

    return {
      cropId: c.id,
      name: c.name,
      nameHi: c.nameHi,
      icon: c.icon,
      suitabilityScore: suitability,
      rank: 0,
      expectedYieldTHa: yieldTHa,
      expectedRevenuePerHa: revenueHa,
      why,
      risks,
    };
  });

  // Sort by suitability descending
  results.sort((a, b) => b.suitabilityScore - a.suitabilityScore);
  results.forEach((r, idx) => (r.rank = idx + 1));

  return results;
}
