import { EOResult, EOBoundaryInput } from './types.js';
import { fetchNasaPowerEO } from './nasaPower.js';
import { fetchCopernicusSentinel2EO } from './copernicusSentinel2.js';
import { fetchCopernicusSentinel1EO } from './copernicusSentinel1.js';
import { fetchMosdacIsroEO } from './mosdacIsro.js';
import { fetchBhoonidhiIsroEO } from './bhoonidhiIsro.js';
import { fetchBhuvanIsroEO } from './bhuvanIsro.js';

export * from './types.js';
export { fetchNasaPowerEO, fetchCopernicusSentinel2EO, fetchCopernicusSentinel1EO, fetchMosdacIsroEO, fetchBhoonidhiIsroEO, fetchBhuvanIsroEO };

export interface UnifiedEOData {
  nasaPower: EOResult;
  sentinel2: EOResult;
  sentinel1: EOResult;
  mosdac: EOResult;
  bhoonidhi: EOResult;
  bhuvan: EOResult;
  calibration: {
    satelliteEstimate: number;
    probeReading: number;
    offset: number;
    correctedValue: number;
    lastCalibratedAt: string;
  };
}

export async function fetchUnifiedEOData(input: EOBoundaryInput, probeMoistureReading: number = 41.2): Promise<UnifiedEOData> {
  const [nasaPower, sentinel2, sentinel1, mosdac, bhoonidhi, bhuvan] = await Promise.all([
    fetchNasaPowerEO(input),
    fetchCopernicusSentinel2EO(input),
    fetchCopernicusSentinel1EO(input),
    fetchMosdacIsroEO(input),
    fetchBhoonidhiIsroEO(input),
    fetchBhuvanIsroEO(input),
  ]);

  // Requirement E3 — Ground Truth Calibration
  // Satellite moisture estimate (from Sentinel-1 SAR / MOSDAC)
  const satelliteEstimate = Number(sentinel1.value ?? 43.5);
  const offset = Number((probeMoistureReading - satelliteEstimate).toFixed(1));
  const correctedValue = Number((satelliteEstimate + offset).toFixed(1));

  return {
    nasaPower,
    sentinel2,
    sentinel1,
    mosdac,
    bhoonidhi,
    bhuvan,
    calibration: {
      satelliteEstimate,
      probeReading: probeMoistureReading,
      offset,
      correctedValue,
      lastCalibratedAt: new Date().toISOString(),
    },
  };
}
