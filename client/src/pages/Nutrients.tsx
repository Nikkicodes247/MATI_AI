import React, { useEffect, useState } from 'react';
import { useRoute } from 'wouter';
import { PageShell } from '../components/layout/PageShell';
import { GlassCard } from '../components/ui/GlassCard';
import { Chip } from '../components/ui/Chip';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { apiFetch } from '../lib/api';
import '../lib/chartSetup';
import { Bar, Radar, Line } from 'react-chartjs-2';
import { Layers, Activity, TrendingUp } from 'lucide-react';

interface DosePlan {
  product: string;
  nutrient: string;
  plotKg: number;
  gramsPerSqm: number;
  splitSchedule: string;
  timing: string;
  estimatedCost: number;
  reason: string;
  isOverApplied?: boolean;
}

interface NutrientsData {
  farmId: string;
  plannedCrop: string;
  areaHa: number;
  currentNPK: { n: number; p: number; k: number };
  targetNPK: { n: number; p: number; k: number };
  dosePlans: DosePlan[];
  radarProfile: { axis: string; current: number; target: number }[];
}

export default function Nutrients() {
  const [, params] = useRoute('/farm/:id/nutrients');
  const farmId = params?.id || 'f_demo_punjab';

  const [data, setData] = useState<NutrientsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [appliedPlans, setAppliedPlans] = useState<Record<number, boolean>>({});

  const fetchNutrients = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ data: NutrientsData }>(`/api/farms/${farmId}/nutrients`);
      setData(res.data);
    } catch (err: any) {
      setError(err.message || 'Nutrients data load nahi ho paya');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNutrients();
  }, [farmId]);

  const toggleApplied = (idx: number) => {
    setAppliedPlans((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  if (loading) {
    return (
      <PageShell title="Nutrients & Dosing">
        <div className="space-y-4 max-w-4xl mx-auto">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </PageShell>
    );
  }

  if (error || !data) {
    return (
      <PageShell title="Nutrients & Dosing">
        <ErrorState message={error || 'Data missing'} onRetry={fetchNutrients} />
      </PageShell>
    );
  }

  const { currentNPK, targetNPK, plannedCrop, areaHa, dosePlans, radarProfile } = data;

  // B3: Horizontal Bar Chart Canvas Options & Data
  const horizontalBarData = {
    labels: ['Nitrogen (N)', 'Phosphorus (P)', 'Potassium (K)'],
    datasets: [
      {
        label: 'Current Level (mg/kg)',
        data: [currentNPK.n, currentNPK.p, currentNPK.k],
        backgroundColor: ['#6366f1', '#a855f7', '#f59e0b'],
        borderRadius: 6,
      },
      {
        label: 'Target Requirement (mg/kg)',
        data: [targetNPK.n, targetNPK.p, targetNPK.k],
        backgroundColor: 'rgba(226, 232, 240, 0.2)',
        borderColor: '#cbd5e1',
        borderWidth: 1.5,
        borderRadius: 6,
      },
    ],
  };

  const horizontalBarOptions: any = {
    indexAxis: 'y' as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#cbd5e1', font: { size: 11 } } },
      tooltip: {
        callbacks: {
          label: (ctx: any) => `${ctx.dataset.label}: ${ctx.raw} mg/kg`,
        },
      },
    },
    scales: {
      x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: { ticks: { color: '#e2e8f0', font: { weight: 'bold' } }, grid: { display: false } },
    },
  };

  // B3: Radar Chart Canvas Data
  const radarLabels = radarProfile.map((r) => r.axis);
  const radarCurrentData = radarProfile.map((r) => Math.round(r.current));
  const radarTargetData = radarProfile.map((r) => Math.round(r.target));

  const radarChartData = {
    labels: radarLabels,
    datasets: [
      {
        label: 'Current Soil Profile',
        data: radarCurrentData,
        backgroundColor: 'rgba(99, 102, 241, 0.25)',
        borderColor: '#6366f1',
        borderWidth: 2,
        pointBackgroundColor: '#6366f1',
      },
      {
        label: `${plannedCrop} Optimal Target`,
        data: radarTargetData,
        backgroundColor: 'rgba(52, 211, 153, 0.15)',
        borderColor: '#34d399',
        borderWidth: 1.5,
        borderDash: [4, 4],
        pointBackgroundColor: '#34d399',
      },
    ],
  };

  const radarChartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#cbd5e1', font: { size: 11 } } },
      tooltip: {
        callbacks: {
          label: (ctx: any) => `${ctx.dataset.label}: ${ctx.raw}% fit`,
        },
      },
    },
    scales: {
      r: {
        angleLines: { color: 'rgba(255,255,255,0.1)' },
        grid: { color: 'rgba(255,255,255,0.1)' },
        pointLabels: { color: '#cbd5e1', font: { size: 10 } },
        ticks: { display: false },
        suggestedMin: 0,
        suggestedMax: 100,
      },
    },
  };

  // B4: 8-Week N/P/K Small Multiples Data
  const weeks8 = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'];
  const nTrendData = [42, 45, 48, 52, 55, 54, 56, currentNPK.n];
  const pTrendData = [65, 64, 63, 62, 62, 61, 62, currentNPK.p];
  const kTrendData = [90, 88, 87, 86, 85, 86, 85, currentNPK.k];

  const makeSmallMultiple = (label: string, data: number[], color: string, targetVal: number) => ({
    data: {
      labels: weeks8,
      datasets: [
        {
          label: `${label} (mg/kg)`,
          data,
          borderColor: color,
          backgroundColor: `${color}20`,
          borderWidth: 2,
          tension: 0.3,
          fill: true,
          pointRadius: 2,
        },
        {
          label: 'Target',
          data: Array(8).fill(targetVal),
          borderColor: 'rgba(255,255,255,0.3)',
          borderWidth: 1,
          borderDash: [3, 3],
          pointRadius: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx: any) => `${ctx.dataset.label}: ${ctx.raw} mg/kg`,
            title: (items: any) => `Week: ${items[0].label}`,
          },
        },
      },
      scales: {
        x: { display: true, ticks: { color: '#94a3b8', font: { size: 9 } } },
        y: { display: true, ticks: { color: '#94a3b8', font: { size: 9 } } },
      },
    },
  });

  return (
    <PageShell title="Nutrients & Dosing">
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-slate-100">Khaad & Dose (Nutrients & Dosing)</h1>
            <p className="text-xs text-agri-muted">
              Targeted for <strong className="text-indigo-300">{plannedCrop}</strong> on {areaHa} hectare plot
            </p>
          </div>
          <Chip label={`Planned Crop: ${plannedCrop}`} color="indigo" />
        </div>

        {/* B3: HORIZONTAL N/P/K BAR CHART CANVAS WITH OPTIMAL OVERLAY */}
        <GlassCard className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200">Soil N-P-K Levels vs Optimal Target</h3>
            <Chip label="RS485 NPK Probe Feed" color="indigo" size="sm" />
          </div>

          <div className="h-52 w-full">
            <Bar data={horizontalBarData} options={horizontalBarOptions} />
          </div>
        </GlassCard>

        {/* B3: RADAR CHART CANVAS REPLACING TEXT SUMMARY */}
        <GlassCard className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200">6-Axis Soil Profile Balance Radar Chart</h3>
            <Chip label="Multivariate Fit" color="purple" size="sm" />
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <Radar data={radarChartData} options={radarChartOptions} />
          </div>
        </GlassCard>

        {/* B4: 8-WEEK N/P/K TREND SMALL-MULTIPLES CANVASES */}
        <GlassCard className="p-5 space-y-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-slate-200">8-Week N-P-K Trend Small-Multiples</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Nitrogen Small Multiple */}
            <div className="p-3 bg-slate-900/60 rounded-xl border border-indigo-500/20 space-y-2">
              <div className="flex justify-between text-xs font-semibold text-indigo-300">
                <span>Nitrogen (N)</span>
                <span>{currentNPK.n} / {targetNPK.n} mg/kg</span>
              </div>
              <div className="h-28 w-full">
                <Line {...makeSmallMultiple('N', nTrendData, '#6366f1', targetNPK.n)} />
              </div>
            </div>

            {/* Phosphorus Small Multiple */}
            <div className="p-3 bg-slate-900/60 rounded-xl border border-purple-500/20 space-y-2">
              <div className="flex justify-between text-xs font-semibold text-purple-300">
                <span>Phosphorus (P)</span>
                <span>{currentNPK.p} / {targetNPK.p} mg/kg</span>
              </div>
              <div className="h-28 w-full">
                <Line {...makeSmallMultiple('P', pTrendData, '#a855f7', targetNPK.p)} />
              </div>
            </div>

            {/* Potassium Small Multiple */}
            <div className="p-3 bg-slate-900/60 rounded-xl border border-amber-500/20 space-y-2">
              <div className="flex justify-between text-xs font-semibold text-amber-300">
                <span>Potassium (K)</span>
                <span>{currentNPK.k} / {targetNPK.k} mg/kg</span>
              </div>
              <div className="h-28 w-full">
                <Line {...makeSmallMultiple('K', kTrendData, '#f59e0b', targetNPK.k)} />
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Dose Plan Cards */}
        <div className="space-y-3">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            <span>Fertilizer Dose Plan (Calculated for {areaHa} ha Plot)</span>
          </h3>

          {dosePlans.length === 0 ? (
            <GlassCard className="p-6 text-center text-sm text-agri-muted">
              ✅ Soil NPK levels are balanced. No extra fertilizer required today.
            </GlassCard>
          ) : (
            <div className="space-y-3">
              {dosePlans.map((plan, idx) => {
                const isApplied = appliedPlans[idx];
                return (
                  <GlassCard
                    key={idx}
                    className={`p-5 space-y-3 border-indigo-500/25 ${
                      plan.isOverApplied ? 'border-rose-500/40 bg-rose-500/10' : ''
                    } ${isApplied ? 'opacity-60 bg-emerald-500/10 border-emerald-500/30' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-base font-bold text-slate-100">{plan.product}</h4>
                          {plan.isOverApplied && (
                            <Chip label="Over-Application Warning" color="red" size="sm" />
                          )}
                          {isApplied && <Chip label="Applied ✓" color="green" size="sm" />}
                        </div>
                        <p className="text-xs text-agri-muted">{plan.reason}</p>
                      </div>

                      {plan.plotKg > 0 && (
                        <div className="text-right shrink-0">
                          <div className="text-xl font-extrabold text-indigo-300">
                            {plan.plotKg} kg
                          </div>
                          <div className="text-[11px] text-agri-muted">{plan.gramsPerSqm} g/m²</div>
                        </div>
                      )}
                    </div>

                    {plan.plotKg > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs p-3 bg-slate-900/60 rounded-xl">
                        <div>
                          <span className="text-agri-muted block">Split Schedule:</span>
                          <span className="font-medium text-slate-200">{plan.splitSchedule}</span>
                        </div>
                        <div>
                          <span className="text-agri-muted block">Timing:</span>
                          <span className="font-medium text-slate-200">{plan.timing}</span>
                        </div>
                        <div>
                          <span className="text-agri-muted block">Estimated Cost:</span>
                          <span className="font-semibold text-emerald-400">₹{plan.estimatedCost}</span>
                        </div>
                      </div>
                    )}

                    <div className="pt-1 flex justify-end">
                      <Button
                        size="sm"
                        variant={isApplied ? 'outline' : 'primary'}
                        onClick={() => toggleApplied(idx)}
                      >
                        {isApplied ? 'Mark as Pending' : 'Mark as Applied'}
                      </Button>
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
