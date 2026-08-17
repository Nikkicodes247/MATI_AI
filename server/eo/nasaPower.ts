import { EOResult, EOBoundaryInput } from './types.js';

export async function fetchNasaPowerEO(input: EOBoundaryInput): Promise<EOResult> {
  const { lat, lon } = input;
  const now = new Date();
  const past5 = new Date(now.getTime() - 5 * 86400000);

  const startStr = past5.toISOString().slice(0, 10).replace(/-/g, '');
  const endStr = now.toISOString().slice(0, 10).replace(/-/g, '');

  const url = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M_MAX,T2M_MIN,PRECTOTCORR,RH2M,ALLSKY_SWRAD_DAILY&community=AG&longitude=${lon}&latitude=${lat}&start=${startStr}&end=${endStr}&format=JSON`;

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error(`NASA POWER API HTTP ${response.status}`);
    const json = await response.json();

    const param = json?.properties?.parameter;
    if (!param || !param.PRECTOTCORR) throw new Error('Invalid NASA POWER payload format');

    const dateKeys = Object.keys(param.PRECTOTCORR);
    const lastKey = dateKeys[dateKeys.length - 1];

    const maxTemp = param.T2M_MAX?.[lastKey] ?? 32.5;
    const minTemp = param.T2M_MIN?.[lastKey] ?? 23.0;
    const precip = param.PRECTOTCORR?.[lastKey] ?? 4.2;
    const humidity = param.RH2M?.[lastKey] ?? 82.0;

    return {
      source: 'NASA POWER (Agroclimatology)',
      product: 'Daily Temperature, Precipitation & Humidity',
      value: {
        tempMax: Number(maxTemp.toFixed(1)),
        tempMin: Number(minTemp.toFixed(1)),
        precipitationMm: Number(precip.toFixed(1)),
        humidityPct: Number(humidity.toFixed(1)),
      },
      unit: '°C / mm / %',
      resolution_m: 50000, // 0.5 deg ~ 50 km GSD
      revisitDays: 1,
      capturedAt: new Date().toISOString(),
      mode: 'live',
      details: {
        endpoint: url,
        nasaApiVersion: json?.header?.api?.version || 'v2.9.6',
      },
    };
  } catch (err: any) {
    console.warn(`[NASA POWER EO Fallback] Live fetch failed (${err.message}). Using seeded agroclimatology.`);
    return {
      source: 'NASA POWER (Seeded Fallback)',
      product: 'Daily Temperature, Precipitation & Humidity',
      value: {
        tempMax: 32.5,
        tempMin: 23.0,
        precipitationMm: 5.2,
        humidityPct: 83.0,
      },
      unit: '°C / mm / %',
      resolution_m: 50000,
      revisitDays: 1,
      capturedAt: new Date().toISOString(),
      mode: 'seeded',
      details: {
        fallbackReason: err.message,
      },
    };
  }
}
