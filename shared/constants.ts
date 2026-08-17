export const AREA_UNITS = {
  hectare: { label: 'Hectare (ha)', toHa: 1.0, fromHa: 1.0 },
  acre: { label: 'Acre', toHa: 0.404686, fromHa: 2.47105 },
  bigha: { label: 'Bigha (Pucca)', toHa: 0.2529, fromHa: 3.9536 },
} as const;

export type AreaUnit = keyof typeof AREA_UNITS;

export const MOISTURE_BANDS = [
  { min: 5, max: 20, label: 'DRY-', color: '#f87171' },
  { min: 20, max: 40, label: 'DRY+', color: '#fb923c' },
  { min: 40, max: 60, label: 'NOR', color: '#34d399' },
  { min: 60, max: 80, label: 'WET-', color: '#60a5fa' },
  { min: 80, max: 95, label: 'WET+', color: '#a78bfa' },
] as const;

export function getMoistureBand(val: number) {
  if (val < 20) return 'DRY-';
  if (val < 40) return 'DRY+';
  if (val < 60) return 'NOR';
  if (val < 80) return 'WET-';
  return 'WET+';
}
