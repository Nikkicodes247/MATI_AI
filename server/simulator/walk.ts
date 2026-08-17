// Constrained random walk (Phase 12.3)

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function gaussianNoise(stdDev = 0.2): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v) * stdDev;
}

export function nextMoisture(
  current: number,
  evap: number,
  uptake: number,
  rainEvent = 0,
  irrigationEvent = 0
): number {
  const noise = gaussianNoise(0.15);
  const delta = -evap - uptake + rainEvent + irrigationEvent + noise;
  return clamp(current + delta, 5.0, 95.0);
}

export function nextPH(current: number, limeEvent = 0): number {
  const drift = (Math.random() - 0.5) * 0.01;
  return clamp(current + drift + limeEvent, 4.0, 9.5);
}

export function nextNutrient(current: number, fertStep = 0, uptake = 0.02): number {
  const noise = gaussianNoise(0.1);
  return clamp(current - uptake + fertStep + noise, 5.0, 250.0);
}
