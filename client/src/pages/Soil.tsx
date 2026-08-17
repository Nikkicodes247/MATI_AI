import React, { useEffect, useState } from 'react';
import { useRoute } from 'wouter';
import { PageShell } from '../components/layout/PageShell';
import { GlassCard } from '../components/ui/GlassCard';
import { HealthRing } from '../components/farm/HealthRing';
import { SensorCard } from '../components/sensors/SensorCard';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { apiFetch } from '../lib/api';
import { Severity } from '../../../shared/schemas';

interface SoilData {
  farmId: string;
  healthScore: number;
  statuses: {
    ph: { label: string; severity: Severity };
    moisture: { label: string; severity: Severity };
    fertility: { label: string; severity: Severity };
    aqi: { label: string; severity: Severity };
  };
  currentMetrics: {
    ph: number;
    moisture: number;
    fertility: number;
    aqi: number;
    temp: number;
    organicMatter: number;
  };
  treatmentPlan: {
    title: string;
    product: string;
    plotKg: number;
    gramsPerSqm: number;
    reason: string;
  } | null;
}

export default function Soil() {
  const [, params] = useRoute('/farm/:id/soil');
  const farmId = params?.id || 'f_demo_punjab';

  const [data, setData] = useState<SoilData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSoil = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ data: SoilData }>(`/api/farms/${farmId}/soil`);
      setData(res.data);
    } catch (err: any) {
      setError(err.message || 'Soil data load nahi ho paya');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSoil();
  }, [farmId]);

  if (loading) {
    return (
      <PageShell title="Soil Intelligence">
        <div className="space-y-4 max-w-4xl mx-auto">
          <Skeleton className="h-40 w-full" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </PageShell>
    );
  }

  if (error || !data) {
    return (
      <PageShell title="Soil Intelligence">
        <ErrorState message={error || 'Data missing'} onRetry={fetchSoil} />
      </PageShell>
    );
  }

  return (
    <PageShell title="Soil Intelligence">
      <div className="space-y-6 max-w-4xl mx-auto">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Mitti Vishleshan (Soil Intelligence)</h1>
          <p className="text-xs text-agri-muted">Live sensor measurements and soil treatment guidance</p>
        </div>

        {/* Health Ring & Factors */}
        <GlassCard className="p-6 flex flex-col sm:flex-row items-center justify-between gap-6 gradient-border">
          <div className="space-y-2 text-center sm:text-left">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              Soil Health Index
            </span>
            <h2 className="text-2xl font-bold text-slate-100">{data.healthScore} / 100</h2>
            <p className="text-xs text-agri-muted max-w-md">
              Evaluates pH balance (30%), moisture ratio (30%), and NPK fertility index (40%).
            </p>
          </div>
          <HealthRing score={data.healthScore} size="lg" />
        </GlassCard>

        {/* Soil Treatment Plan Card (lime/gypsum) when pH out of band */}
        {data.treatmentPlan && (
          <GlassCard className="p-5 border-amber-500/40 bg-amber-500/10 space-y-3">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
              <span>⚠️</span>
              <h3>{data.treatmentPlan.title}</h3>
            </div>
            <p className="text-xs text-slate-200">{data.treatmentPlan.reason}</p>
            <div className="p-3 bg-slate-900/80 rounded-xl flex items-center justify-between text-xs">
              <div>
                <div className="text-agri-muted">Recommended Product</div>
                <div className="font-bold text-indigo-300">{data.treatmentPlan.product}</div>
              </div>
              <div className="text-right">
                <div className="text-agri-muted">Plot Dose</div>
                <div className="font-extrabold text-amber-300">
                  {data.treatmentPlan.plotKg} kg ({data.treatmentPlan.gramsPerSqm} g/m²)
                </div>
              </div>
            </div>
          </GlassCard>
        )}

        {/* 4 SensorCards */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-200">Sensor Deep Dive (Tap card for trend)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SensorCard
              title="Soil pH Level"
              value={data.currentMetrics.ph}
              unit="pH"
              status={data.statuses.ph}
              optimalRange="6.0 – 7.5 pH"
              history={[7.4, 7.5, 7.6, 7.8, 7.7, 7.8, data.currentMetrics.ph]}
            />
            <SensorCard
              title="Soil Moisture Ratio"
              value={data.currentMetrics.moisture}
              unit="%"
              status={data.statuses.moisture}
              optimalRange="40% – 60% (NOR)"
              history={[58, 54, 49, 46, 43, 41, data.currentMetrics.moisture]}
            />
            <SensorCard
              title="Fertility Index"
              value={data.currentMetrics.fertility}
              unit="%"
              status={data.statuses.fertility}
              optimalRange="50% – 80%"
              history={[70, 72, 74, 75, 73, 75, data.currentMetrics.fertility]}
            />
            <SensorCard
              title="Soil Temperature"
              value={data.currentMetrics.temp}
              unit="°C"
              status={{ label: 'Diurnal Normal', severity: 'info' }}
              optimalRange="20°C – 30°C"
              history={[22, 23, 26, 28, 27, 25, data.currentMetrics.temp]}
            />
          </div>
        </div>

        {/* Secondary Tiles: Organic Matter & AQI */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <GlassCard className="p-4 space-y-1">
            <div className="text-xs text-agri-muted font-medium">Organic Matter (Modelled Estimate)</div>
            <div className="text-xl font-bold text-emerald-300">{data.currentMetrics.organicMatter}%</div>
            <div className="text-[11px] text-slate-400">Derived from fertility and historical soil profile</div>
          </GlassCard>

          <GlassCard className="p-4 space-y-1">
            <div className="text-xs text-agri-muted font-medium">Air Quality Index (MQ-135)</div>
            <div className="text-xl font-bold text-sky-300">{data.currentMetrics.aqi} AQI</div>
            <div className="text-[11px] text-slate-400">{data.statuses.aqi.label}</div>
          </GlassCard>
        </div>
      </div>
    </PageShell>
  );
}
