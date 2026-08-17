import React, { useEffect, useState } from 'react';
import { useRoute, useLocation } from 'wouter';
import { PageShell } from '../components/layout/PageShell';
import { GlassCard } from '../components/ui/GlassCard';
import { Chip } from '../components/ui/Chip';
import { HealthRing } from '../components/farm/HealthRing';
import { RecommendationCard } from '../components/recommendations/RecommendationCard';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { useLiveStream } from '../hooks/useLiveStream';
import { useT } from '../i18n/useT';
import { apiFetch } from '../lib/api';
import { Recommendation } from '../../../shared/schemas';
import { getPHStatus, getMoistureStatus, getFertilityStatus, getHealthScoreBand } from '../../../server/engine/soilHealth';
import '../lib/chartSetup';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Droplet,
  Sprout,
  Layers,
  ShoppingBag,
  Cpu,
  Activity,
  ArrowRight,
  Satellite,
  BarChart2,
} from 'lucide-react';

interface FarmDetail {
  id: string;
  nickname: string;
  khasra: string;
  regionKey: string;
  areaHa: number;
  currentCropId: string;
  plannedCropId: string;
  cropStage: string;
  healthScore: number;
  region: {
    name: string;
    soilType: string;
    fieldCapacity: number;
  };
  latestReadings: Record<string, { value: number; capturedAt: string }>;
}

export default function Dashboard() {
  const [, params] = useRoute('/farm/:id');
  const [, setLocation] = useLocation();
  const { t } = useT();

  const farmId = params?.id || 'f_demo_punjab';

  const [farm, setFarm] = useState<FarmDetail | null>(null);
  const [recs, setRecs] = useState<Recommendation[]>([]);
  const [loadingFarm, setLoadingFarm] = useState(true);
  const [loadingRecs, setLoadingRecs] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { latestEvent, status: streamStatus } = useLiveStream(farmId);

  // G7: Non-blocking progressive hydration. Load farm details immediately (<50ms first paint).
  useEffect(() => {
    let isMounted = true;
    setLoadingFarm(true);
    setError(null);

    // 1. Fetch farm details immediately
    apiFetch<{ data: FarmDetail }>(`/api/farms/${farmId}`)
      .then((res) => {
        if (isMounted) {
          setFarm(res.data);
          setLoadingFarm(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || 'Dashboard data load nahi ho paya');
          setLoadingFarm(false);
        }
      });

    // 2. Fetch recommendations progressively in background
    setLoadingRecs(true);
    apiFetch<{ data: Recommendation[] }>(`/api/farms/${farmId}/recommendations`)
      .then((res) => {
        if (isMounted) {
          setRecs(res.data || []);
          setLoadingRecs(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoadingRecs(false);
      });

    return () => {
      isMounted = false;
    };
  }, [farmId]);

  useEffect(() => {
    if (latestEvent && farm) {
      setFarm((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          latestReadings: {
            ...prev.latestReadings,
            [latestEvent.metric]: {
              value: latestEvent.value,
              capturedAt: latestEvent.capturedAt,
            },
          },
        };
      });
    }
  }, [latestEvent]);

  const handleAction = (rec: Recommendation) => {
    if (rec.action?.route) {
      setLocation(rec.action.route);
    }
  };

  if (loadingFarm) {
    return (
      <PageShell title="Dashboard">
        <div className="space-y-6 max-w-4xl mx-auto">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </PageShell>
    );
  }

  if (error || !farm) {
    return (
      <PageShell title="Dashboard">
        <ErrorState message={error || 'Farm details available nahi hain'} onRetry={() => setLocation(`/farm/${farmId}`)} />
      </PageShell>
    );
  }

  const phVal = farm.latestReadings?.ph?.value ?? 7.89;
  const moistureVal = farm.latestReadings?.moisture?.value ?? 41.2;
  const fertVal = farm.latestReadings?.fertility?.value ?? 68;

  const nVal = farm.latestReadings?.n?.value ?? 52.0;
  const pVal = farm.latestReadings?.p?.value ?? 44.0;
  const kVal = farm.latestReadings?.k?.value ?? 68.0;

  const phStatus = getPHStatus(phVal);
  const moistureStatus = getMoistureStatus(moistureVal);
  const fertilityStatus = getFertilityStatus(fertVal);
  const healthBand = getHealthScoreBand(farm.healthScore);

  const healthGaugeData = {
    labels: ['Health Score', 'Gap'],
    datasets: [
      {
        data: [farm.healthScore, 100 - farm.healthScore],
        backgroundColor: ['#10b981', 'rgba(255,255,255,0.08)'],
        borderWidth: 0,
        circumference: 240,
        rotation: 240,
      },
    ],
  };

  const healthGaugeOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '78%',
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: any) => `Score: ${ctx.raw}/100`,
        },
      },
    },
  };

  const hours24 = Array.from({ length: 24 }, (_, i) => `${i}:00`);
  const moistureData24 = Array.from({ length: 24 }, (_, i) => {
    const val = 52.0 - i * 0.45 + Math.sin(i / 2) * 0.8;
    return Number(Math.max(38, val).toFixed(1));
  });

  const moistureSparklineData = {
    labels: hours24,
    datasets: [
      {
        label: 'Soil Moisture (%)',
        data: moistureData24,
        borderColor: '#38bdf8',
        backgroundColor: 'rgba(56, 189, 248, 0.15)',
        borderWidth: 2,
        pointRadius: (ctx: any) => (ctx.dataIndex === 18 ? 5 : 0),
        pointBackgroundColor: (ctx: any) => (ctx.dataIndex === 18 ? '#f59e0b' : '#38bdf8'),
        tension: 0.3,
        fill: true,
      },
      {
        label: 'Target (65%)',
        data: Array(24).fill(65),
        borderColor: 'rgba(52, 211, 153, 0.4)',
        borderWidth: 1,
        borderDash: [3, 3],
        pointRadius: 0,
        fill: false,
      },
    ],
  };

  const moistureSparklineOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: any) => `${ctx.dataset.label}: ${ctx.raw}%`,
          title: (items: any) => `Time: ${items[0].label}`,
        },
      },
    },
    scales: {
      x: { display: false },
      y: { display: false, min: 30, max: 80 },
    },
  };

  const npkBarData = {
    labels: ['Nitrogen (N)', 'Phosphorus (P)', 'Potassium (K)'],
    datasets: [
      {
        label: 'Current Level (mg/kg)',
        data: [nVal, pVal, kVal],
        backgroundColor: ['rgba(59, 130, 246, 0.85)', 'rgba(168, 85, 247, 0.85)', 'rgba(245, 158, 11, 0.85)'],
        borderRadius: 6,
      },
      {
        label: 'Target Requirement',
        data: [80, 60, 60],
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        borderRadius: 6,
      },
    ],
  };

  const npkBarOptions: any = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: any) => `${ctx.dataset.label}: ${ctx.raw} mg/kg`,
        },
      },
    },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
      y: { grid: { display: false }, ticks: { color: '#e2e8f0', font: { size: 11 } } },
    },
  };

  const modules = [
    { label: 'Soil Intelligence', icon: Droplet, route: `/farm/${farmId}/soil`, color: 'from-blue-500/20 to-indigo-500/20 text-blue-400' },
    { label: 'Crop Planner', icon: Sprout, route: `/farm/${farmId}/crops`, color: 'from-emerald-500/20 to-lime-500/20 text-emerald-400' },
    { label: 'Nutrients & Dosing', icon: Layers, route: `/farm/${farmId}/nutrients`, color: 'from-purple-500/20 to-violet-500/20 text-purple-400' },
    { label: 'Smart Irrigation', icon: Droplet, route: `/farm/${farmId}/irrigation`, color: 'from-sky-500/20 to-cyan-500/20 text-sky-400' },
    { label: 'Market Intelligence', icon: ShoppingBag, route: `/farm/${farmId}/market`, color: 'from-amber-500/20 to-orange-500/20 text-amber-400' },
    { label: 'IoT Devices', icon: Cpu, route: `/farm/${farmId}/sensors`, color: 'from-indigo-500/20 to-purple-500/20 text-indigo-400' },
  ];

  return (
    <PageShell title={farm.nickname}>
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* BLOCK 1: FARM IDENTITY BAR (ABOVE FOLD - FIRST PAINT <50MS) */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 glass-card">
          <div className="space-y-0.5">
            <h1 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <span>{farm.nickname}</span>
              <Chip label={`Khasra #${farm.khasra}`} color="purple" size="sm" />
            </h1>
            <p className="text-xs text-agri-muted">
              {farm.region?.name || 'Punjab'} · {farm.region?.soilType || 'Alluvial'} · {farm.areaHa} ha
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/15 border border-emerald-500/30 rounded-full text-xs font-semibold text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{streamStatus === 'connected' ? 'Live Telemetry' : 'Demo Stream'}</span>
            </span>
          </div>
        </div>

        {/* BLOCK 2: FARM HEALTH SCORE & RADIAL GAUGE (ABOVE FOLD - FIRST PAINT <50MS) */}
        <GlassCard className="p-6 flex flex-col sm:flex-row items-center justify-between gap-6 gradient-border">
          <div className="space-y-3 text-center sm:text-left">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              Overall Soil Vitality Index
            </span>
            <h2 className="text-2xl font-bold text-slate-100">{healthBand.band}</h2>
            <p className="text-xs text-agri-muted max-w-md">
              Score ({farm.healthScore}/100) calculated using blueprint weights: Fertility (40%) + Moisture (30%) + pH Band (30%).
            </p>

            <div className="space-y-1.5 pt-1 text-xs max-w-xs">
              <div className="flex justify-between text-slate-300 text-[11px]">
                <span>Fertility Weight (40%)</span>
                <span className="font-bold text-purple-300">{fertVal}%</span>
              </div>
              <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500 rounded-full" style={{ width: `${fertVal}%` }} />
              </div>

              <div className="flex justify-between text-slate-300 text-[11px]">
                <span>Moisture Weight (30%)</span>
                <span className="font-bold text-sky-300">{moistureVal}%</span>
              </div>
              <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-sky-500 rounded-full" style={{ width: `${moistureVal}%` }} />
              </div>
            </div>
          </div>

          <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
            <Doughnut data={healthGaugeData} options={healthGaugeOptions} />
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-black text-slate-100">{farm.healthScore}</span>
              <span className="text-[10px] text-agri-muted uppercase font-bold">Health Score</span>
            </div>
          </div>
        </GlassCard>

        {/* BLOCK 3: AAJ KA KAAM (PROGRESSIVELY HYDRATED BACKGROUND FETCH) */}
        <div id="aaj-ka-kaam-section" className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-400" />
              <span>Aaj Ka Kaam (Today's Actions)</span>
            </h3>
            <span className="text-xs font-semibold text-indigo-400">{recs.length} recommendations</span>
          </div>

          {loadingRecs ? (
            <div className="space-y-3">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : recs.length === 0 ? (
            <GlassCard className="p-6 text-center text-sm text-agri-muted">
              ✅ Aaj koi zaroori kaam nahi hai. Khet swasth hai.
            </GlassCard>
          ) : (
            <div className="space-y-3">
              {recs.slice(0, 4).map((rec) => (
                <RecommendationCard key={rec.id} rec={rec} onAction={handleAction} />
              ))}
            </div>
          )}
        </div>

        {/* BELOW THE FOLD CHARTS SECTION */}
        <div className="space-y-4 pt-2">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-emerald-400" />
            <span>Triage Field Analytics</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <GlassCard
              onClick={() => setLocation(`/farm/${farmId}/nutrients`)}
              className="p-4 cursor-pointer hover:border-purple-500/40 transition-all space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">NPK Nutrient Deficit Bars</span>
                <Chip label="Tap for Dosing" color="purple" size="sm" />
              </div>
              <div className="h-36 w-full pt-1">
                <Bar data={npkBarData} options={npkBarOptions} />
              </div>
            </GlassCard>

            <GlassCard
              onClick={() => setLocation(`/farm/${farmId}/climate`)}
              className="p-4 cursor-pointer hover:border-emerald-500/40 transition-all space-y-2 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Satellite className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-slate-200">Sentinel-2 NDVI Overlay</span>
                </div>
                <Chip label="DEMO DATA" color="indigo" size="sm" />
              </div>

              <div className="p-3 bg-slate-900/80 rounded-xl border border-emerald-500/30 flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[11px] text-agri-muted block">Sentinel-2 10m Scene</span>
                  <div className="text-lg font-black text-emerald-400">0.74 NDVI</div>
                  <span className="text-[10px] text-emerald-300 font-semibold">Healthy Canopy Vigor</span>
                </div>
                <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-emerald-500 via-amber-500 to-red-500 flex items-center justify-center border border-slate-700 shadow-inner">
                  <span className="text-[9px] font-black text-slate-950 bg-white/80 px-1 rounded">MAP</span>
                </div>
              </div>
              <div className="text-[11px] text-indigo-300 text-right font-semibold">Tap to view Satellite & Climate map ➔</div>
            </GlassCard>
          </div>
        </div>

        {/* BLOCK 4: LIVE FIELD METRICS STRIP */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-200">Live Field Metrics</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div
              onClick={() => setLocation(`/farm/${farmId}/soil`)}
              className="p-3.5 glass-tile hover:border-purple-500/40 cursor-pointer space-y-1 transition-all"
            >
              <div className="text-[11px] font-semibold text-slate-400">pH Level</div>
              <div className="text-xl font-bold text-purple-300">{phVal}</div>
              <div className="text-[10px] text-agri-muted">{phStatus.label}</div>
            </div>

            <div
              onClick={() => setLocation(`/farm/${farmId}/irrigation`)}
              className="p-3.5 glass-tile hover:border-sky-500/40 cursor-pointer space-y-1 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="text-[11px] font-semibold text-slate-400">Soil Moisture</div>
                <div className="text-xl font-bold text-sky-300">{moistureVal}%</div>
                <div className="text-[10px] text-agri-muted">{moistureStatus.label} (Target 65%)</div>
              </div>
              <div className="h-10 w-full mt-2 pt-1">
                <Line data={moistureSparklineData} options={moistureSparklineOptions} />
              </div>
            </div>

            <div
              onClick={() => setLocation(`/farm/${farmId}/nutrients`)}
              className="p-3.5 glass-tile hover:border-purple-500/40 cursor-pointer space-y-1 transition-all"
            >
              <div className="text-[11px] font-semibold text-slate-400">Soil Fertility Index</div>
              <div className="text-xl font-bold text-purple-300">{fertVal}%</div>
              <div className="text-[10px] text-agri-muted">{fertilityStatus.label}</div>
            </div>

            <div
              onClick={() => setLocation(`/farm/${farmId}/climate`)}
              className="p-3.5 glass-tile hover:border-amber-500/40 cursor-pointer space-y-1 transition-all"
            >
              <div className="text-[11px] font-semibold text-slate-400">Temp / Air Quality</div>
              <div className="text-xl font-bold text-amber-300">24°C / 68 AQI</div>
              <div className="text-[10px] text-agri-muted">Clear & Satisfactory</div>
            </div>
          </div>
        </div>

        {/* BLOCK 5: MODULE ACCESS GRID */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-200">Intelligence Modules</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {modules.map((mod) => {
              const Icon = mod.icon;
              return (
                <div
                  key={mod.label}
                  onClick={() => setLocation(mod.route)}
                  className="p-4 glass-tile hover:border-indigo-500/50 cursor-pointer flex items-center justify-between group transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl bg-gradient-to-br ${mod.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-semibold text-slate-200 group-hover:text-white">
                      {mod.label}
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
