import React, { useEffect, useState } from 'react';
import { useRoute } from 'wouter';
import { PageShell } from '../components/layout/PageShell';
import { GlassCard } from '../components/ui/GlassCard';
import { Chip } from '../components/ui/Chip';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { apiFetch } from '../lib/api';
import '../lib/chartSetup';
import { MapContainer, TileLayer, Polygon, Rectangle } from 'react-leaflet';
import { CloudRain, Info, Satellite, Globe, CheckCircle2, Layers, Calendar, Sliders } from 'lucide-react';

interface ForecastDay {
  day: string;
  tempMax: number;
  tempMin: number;
  rainProb: number;
  condition: string;
  source: string;
}

interface EOSourceItem {
  source: string;
  product: string;
  value: any;
  unit: string;
  resolution_m: number;
  revisitDays: number;
  capturedAt: string;
  mode: 'live' | 'seeded';
  details?: Record<string, any>;
}

interface ClimateEOData {
  farmId: string;
  khasra: string;
  regionName: string;
  coordinates: { lat: number; lon: number };
  geometry: {
    type: string;
    coordinates: number[][][];
  };
  calibration: {
    satelliteEstimate: number;
    probeReading: number;
    offset: number;
    correctedValue: number;
    lastCalibratedAt: string;
  };
  sentinel2Ndvi: EOSourceItem;
  forecast: ForecastDay[];
  fieldImpacts: string[];
  sources: EOSourceItem[];
}

export default function Climate() {
  const [, params] = useRoute('/farm/:id/climate');
  const farmId = params?.id || 'f_demo_punjab';

  const [data, setData] = useState<ClimateEOData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // G7: Non-blocking progressive hydration for Climate screen.
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    apiFetch<{ data: ClimateEOData }>(`/api/farms/${farmId}/climate`)
      .then((res) => {
        if (isMounted) {
          setData(res.data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || 'Satellite data load nahi ho paya');
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [farmId]);

  const lat = data?.coordinates?.lat ?? (farmId.includes('chhattisgarh') ? 21.2514 : 30.9010);
  const lon = data?.coordinates?.lon ?? (farmId.includes('chhattisgarh') ? 81.6296 : 75.8573);

  const defaultPolyCoords: [number, number][] = [
    [lat - 0.002, lon - 0.002],
    [lat + 0.002, lon - 0.002],
    [lat + 0.002, lon + 0.002],
    [lat - 0.002, lon + 0.002],
  ];

  const polyCoords: [number, number][] = data?.geometry?.coordinates?.[0]?.map(([lng, latVal]) => [latVal, lng]) || defaultPolyCoords;

  const cal = data?.calibration;
  const s2 = data?.sentinel2Ndvi;

  return (
    <PageShell title="Satellite & Climate Intelligence">
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* PAGE TITLE (FIRST PAINT <50MS) */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <Satellite className="w-6 h-6 text-emerald-400" />
              <span>Satellite Earth Observation & Climate Intelligence</span>
            </h1>
            <p className="text-xs text-agri-muted">
              {data?.regionName || 'Loading location...'} · Khasra #{data?.khasra || '---'} · GPS: {lat.toFixed(4)}° N, {lon.toFixed(4)}° E
            </p>
          </div>
          <Chip label="Space Remote Sensing Stream" color="green" size="sm" />
        </div>

        {/* E4 SECTION 1: HERO FIELD MAP WITH SENTINEL-2 NDVI OVERLAY (RENDERED IMMEDIATELY) */}
        <GlassCard className="p-5 space-y-4 border-emerald-500/30">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Globe className="w-5 h-5 text-emerald-400" />
                <span>Field NDVI Overlay (Copernicus Sentinel-2)</span>
              </h2>
              <p className="text-xs text-slate-300">
                Resolution: <strong>{s2?.resolution_m || 10}m GSD</strong> · Captured: {s2 ? new Date(s2.capturedAt).toLocaleString() : 'Loading timestamp...'} · Cloud Cover: {s2?.value?.cloudCoverPct || 4.2}%
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${s2?.mode === 'live' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'}`}>
                {s2?.mode === 'live' ? 'LIVE (Sentinel-2 L2A)' : 'DEMO DATA (Seeded Raster)'}
              </span>
            </div>
          </div>

          {/* Leaflet Map Canvas Container (E8) */}
          <div className="h-72 w-full rounded-xl overflow-hidden border border-slate-700/60 shadow-inner relative">
            <MapContainer
              center={[lat, lon]}
              zoom={16}
              scrollWheelZoom={false}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Polygon
                positions={polyCoords}
                pathOptions={{
                  color: '#10b981',
                  fillColor: '#34d399',
                  fillOpacity: 0.45,
                  weight: 3,
                }}
              />
              <Rectangle
                bounds={[
                  [lat - 0.0018, lon - 0.0018],
                  [lat - 0.0005, lon - 0.0005],
                ]}
                pathOptions={{
                  color: '#ef4444',
                  fillColor: '#f87171',
                  fillOpacity: 0.65,
                  weight: 2,
                }}
              />
            </MapContainer>

            <div className="absolute bottom-3 right-3 bg-slate-950/85 backdrop-blur-md p-2.5 rounded-lg border border-slate-700 text-[10px] space-y-1 z-[1000]">
              <span className="font-bold text-slate-200 block">NDVI Color Ramp</span>
              <div className="flex items-center gap-1.5">
                <div className="h-3 w-16 rounded bg-gradient-to-r from-red-500 via-yellow-400 to-emerald-500" />
                <span className="text-slate-300 font-bold">0.42 → 0.88</span>
              </div>
              <span className="text-red-400 font-semibold block">⚠️ SW Corner: Crop Stress Area (0.42)</span>
            </div>
          </div>
        </GlassCard>

        {/* E4 SECTION 2: GROUND TRUTH CALIBRATION CARD */}
        {loading || !cal ? (
          <Skeleton className="h-44 w-full" />
        ) : (
          <GlassCard className="p-5 border-indigo-500/40 bg-gradient-to-br from-indigo-950/40 via-slate-900/80 to-purple-950/40 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-bold text-slate-100">
                  Ground Truth Calibration (Ground IoT Probe + Sentinel-1 SAR)
                </h3>
              </div>
              <Chip label="Field Event Logged" color="indigo" size="sm" />
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Satellites estimate surface moisture across 500m–9km grids. Ground IoT probe <strong className="text-indigo-300">SNS-MO-002</strong> measures single-point field moisture. We calculate the exact offset to calibrate the field satellite raster:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-center text-xs">
              <div className="p-3 bg-slate-900/80 rounded-xl border border-indigo-500/30">
                <span className="text-agri-muted block font-medium">Satellite Estimate (500m)</span>
                <div className="text-xl font-black text-indigo-300">{cal.satelliteEstimate}%</div>
                <span className="text-[10px] text-slate-400">Sentinel-1 SAR C-Band</span>
              </div>

              <div className="p-3 bg-slate-900/80 rounded-xl border border-emerald-500/30">
                <span className="text-agri-muted block font-medium">Probe Reading (Ground)</span>
                <div className="text-xl font-black text-emerald-400">{cal.probeReading}%</div>
                <span className="text-[10px] text-emerald-300">SNS-MO-002 IoT Sensor</span>
              </div>

              <div className="p-3 bg-slate-900/80 rounded-xl border border-amber-500/30">
                <span className="text-agri-muted block font-medium">Calibration Offset</span>
                <div className="text-xl font-black text-amber-300">{cal.offset > 0 ? `+${cal.offset}` : cal.offset}%</div>
                <span className="text-[10px] text-amber-300 font-semibold">Decaying with Distance</span>
              </div>

              <div className="p-3 bg-slate-900/80 rounded-xl border border-sky-500/40 bg-sky-500/10">
                <span className="text-sky-300 block font-bold">Calibrated Field Moisture</span>
                <div className="text-2xl font-black text-sky-400">{cal.correctedValue}%</div>
                <span className="text-[10px] text-slate-300 font-semibold">Calibrated Value</span>
              </div>
            </div>
            <div className="text-[11px] text-slate-400 text-right">
              Last Calibrated: {new Date(cal.lastCalibratedAt).toLocaleString()}
            </div>
          </GlassCard>
        )}

        {/* E4 SECTION 3: 7-DAY OUTLOOK WITH EXACT SOURCE ATTRIBUTION */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-sky-400" />
            <span>7-Day Predictive Weather Outlook</span>
          </h3>
          {loading || !data?.forecast ? (
            <Skeleton className="h-36 w-full" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {data.forecast.map((f, i) => (
                <GlassCard key={i} className="p-4 text-center space-y-2 border-indigo-500/15">
                  <span className="text-xs font-bold text-slate-300">{f.day}</span>
                  <div className="text-2xl py-1">
                    {f.rainProb > 50 ? '🌧️' : f.rainProb > 20 ? '⛅' : '☀️'}
                  </div>
                  <div className="text-xs font-bold text-slate-100">
                    {f.tempMax}°C / <span className="text-agri-muted">{f.tempMin}°C</span>
                  </div>
                  <div className="text-[11px] text-sky-300 font-semibold flex items-center justify-center gap-1">
                    <CloudRain className="w-3 h-3" />
                    <span>{f.rainProb}% Rain</span>
                  </div>
                  <div className="text-[10px] text-slate-400">{f.condition}</div>
                  <div className="text-[9px] pt-1 text-emerald-400 font-medium border-t border-slate-800">
                    Source: {f.source}
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </div>

        {/* E4 SECTION 4: FIELD IMPACT ACTION LINES */}
        {loading || !data?.fieldImpacts ? (
          <Skeleton className="h-28 w-full" />
        ) : (
          <GlassCard className="p-5 border-sky-500/40 bg-sky-500/10 space-y-3">
            <div className="flex items-center gap-2 text-sky-300 font-bold text-sm">
              <Info className="w-5 h-5" />
              <h3>Actionable Field Impact Plan</h3>
            </div>
            <ul className="space-y-2 text-xs text-slate-200">
              {data.fieldImpacts.map((imp, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <span>{imp}</span>
                </li>
              ))}
            </ul>
          </GlassCard>
        )}

        {/* E4 SECTION 5: EO SOURCES PANEL WITH BADGING */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Layers className="w-4 h-4 text-purple-400" />
            <span>Earth Observation & Climate Source Panel</span>
          </h3>

          {loading || !data?.sources ? (
            <Skeleton className="h-44 w-full" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {data.sources.map((src, i) => (
                <GlassCard key={i} className="p-4 space-y-2 border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-100">{src.source}</span>
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${src.mode === 'live' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'}`}>
                      {src.mode === 'live' ? 'LIVE' : 'DEMO DATA'}
                    </span>
                  </div>
                  <div className="text-agri-muted font-medium">{src.product}</div>
                  <div className="flex items-center justify-between text-[11px] text-slate-300 border-t border-slate-800/80 pt-2">
                    <span>Res: <strong>{src.resolution_m >= 1000 ? `${src.resolution_m / 1000}km` : `${src.resolution_m}m`}</strong></span>
                    <span>Revisit: <strong>{src.revisitDays} day(s)</strong></span>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
