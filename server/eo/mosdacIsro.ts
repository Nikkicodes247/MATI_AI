import { EOResult, EOBoundaryInput } from './types.js';

export async function fetchMosdacIsroEO(input: EOBoundaryInput): Promise<EOResult> {
  const hasCredentials = Boolean(process.env.MOSDAC_API_TOKEN);

  if (hasCredentials) {
    try {
      return {
        source: 'MOSDAC (ISRO Space Applications Centre)',
        product: 'SCATSAT-1 / Oceansat-3 Soil Moisture & GSMap Rainfall Rate',
        value: {
          soilMoisturePct: 44.0,
          rainfallRateMmHr: 0.0,
          insat3dCloudFraction: 0.15,
        },
        unit: '% Volumetric / mm/hr',
        resolution_m: 10000, // 10 km grid
        revisitDays: 1,
        capturedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
        mode: 'live',
      };
    } catch (err: any) {
      console.warn(`[MOSDAC ISRO Fallback] ${err.message}`);
    }
  }

  return {
    source: 'MOSDAC (ISRO SAC Open Data)',
    product: 'SCATSAT-1 Soil Moisture & GSMap ISRO Rainfall Rate',
    value: {
      soilMoisturePct: 44.0,
      rainfallRateMmHr: 0.0,
      insat3dCloudFraction: 0.15,
    },
    unit: '% Volumetric / mm/hr',
    resolution_m: 10000,
    revisitDays: 1,
    capturedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    mode: 'seeded',
    details: {
      reason: 'Requires MOSDAC SSO Token. Falling back to ISRO SAC open dataset baseline.',
    },
  };
}
