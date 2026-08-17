export interface EOResult<T = any> {
  source: string;
  product: string;
  value: T;
  unit: string;
  resolution_m: number;
  revisitDays: number;
  capturedAt: string;
  mode: 'live' | 'seeded';
  details?: Record<string, any>;
}

export interface EOBoundaryInput {
  lat: number;
  lon: number;
  startDate?: string;
  endDate?: string;
}
