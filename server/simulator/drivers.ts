// Physics-shaped drivers for realistic soil telemetry simulation (Phase 12.3)

export function getEvaporationRate(temp: number, soilType: string): number {
  // Higher temp -> faster evaporation (% / hour)
  const baseRate = temp > 30 ? 0.8 : temp > 22 ? 0.5 : 0.3;
  const soilFactor = soilType.includes('Sandy') ? 1.3 : soilType.includes('Black') ? 0.7 : 1.0;
  return (baseRate * soilFactor) / 24; // per 15-min step equivalent
}

export function getCropUptake(cropStage?: string): number {
  switch (cropStage) {
    case 'sowing':
      return 0.05 / 24;
    case 'vegetative':
    case 'tillering':
      return 0.3 / 24;
    case 'flowering':
      return 0.5 / 24;
    case 'maturity':
      return 0.1 / 24;
    default:
      return 0.2 / 24;
  }
}

export function getDiurnalTemp(baseTemp: number, date: Date): number {
  const hour = date.getHours() + date.getMinutes() / 60;
  return baseTemp + 5.5 * Math.sin((2 * Math.PI * (hour - 6)) / 24);
}
