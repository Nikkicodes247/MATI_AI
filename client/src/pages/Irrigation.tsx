import React, { useEffect, useState } from 'react';
import { useRoute } from 'wouter';
import { PageShell } from '../components/layout/PageShell';
import { GlassCard } from '../components/ui/GlassCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Chip } from '../components/ui/Chip';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { useLiveStream } from '../hooks/useLiveStream';
import { apiFetch } from '../lib/api';
import '../lib/chartSetup';
import { Bar } from 'react-chartjs-2';
import { Droplets, Clock, CloudRain, CheckCircle2, History, Calendar } from 'lucide-react';

interface IrrigationSession {
  day: string;
  pumpHours: number;
  depthMm: number;
}

interface IrrigationData {
  farmId: string;
  areaHa: number;
  currentMoisture: number;
  fieldCapacity: number;
  verdict: {
    verdict: 'Paani dein' | 'Abhi nahi' | '2 din baad';
    verdictHi: string;
    liters: number;
    depthMm: number;
    pumpHours: number;
    schedule: IrrigationSession[];
    window: string;
    methodNote: string;
    severity: 'info' | 'success' | 'warning' | 'danger';
    why: string[];
  };
  recentEvents: { id: string; kind: string; payload: any; occurredAt: string }[];
}

export default function Irrigation() {
  const [, params] = useRoute('/farm/:id/irrigation');
  const farmId = params?.id || 'f_demo_punjab';

  const [data, setData] = useState<IrrigationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [logging, setLogging] = useState(false);

  const { latestEvent } = useLiveStream(farmId);

  const fetchIrrigation = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ data: IrrigationData }>(`/api/farms/${farmId}/irrigation`);
      setData(res.data);
    } catch (err: any) {
      setError(err.message || 'Irrigation data load nahi ho paya');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIrrigation();
  }, [farmId]);

  // Handle incoming live stream moisture updates
  useEffect(() => {
    if (latestEvent && latestEvent.metric === 'moisture' && data) {
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          currentMoisture: latestEvent.value,
        };
      });
    }
  }, [latestEvent]);

  const handleLogIrrigation = async () => {
    setLogging(true);
    try {
      await apiFetch(`/api/farms/${farmId}/events`, {
        method: 'POST',
        body: JSON.stringify({
          kind: 'irrigation',
          payload: { liters: data?.verdict.liters || 12400, loggedAt: new Date().toISOString() },
        }),
      });
      await fetchIrrigation();
    } catch (err: any) {
      alert('Event log failed: ' + err.message);
    } finally {
      setLogging(false);
    }
  };

  if (loading) {
    return (
      <PageShell title="Smart Irrigation">
        <div className="space-y-4 max-w-4xl mx-auto">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </PageShell>
    );
  }

  if (error || !data) {
    return (
      <PageShell title="Smart Irrigation">
        <ErrorState message={error || 'Data missing'} onRetry={fetchIrrigation} />
      </PageShell>
    );
  }

  const v = data.verdict;
  const defaultSchedule: IrrigationSession[] = [
    { day: 'Day 1', pumpHours: 3.0, depthMm: 11.3 },
    { day: 'Day 2', pumpHours: 3.0, depthMm: 11.3 },
    { day: 'Day 3', pumpHours: 3.0, depthMm: 11.3 },
    { day: 'Day 4', pumpHours: 3.0, depthMm: 11.3 },
    { day: 'Day 5', pumpHours: 3.0, depthMm: 11.3 },
    { day: 'Day 6', pumpHours: 1.0, depthMm: 3.8 },
  ];
  const activeSchedule = v.schedule && v.schedule.length > 0 ? v.schedule : defaultSchedule;

  // B7: Horizontal Stacked Bar Chart Data for Irrigation Schedule
  const scheduleLabels = activeSchedule.map((s) => s.day);
  const schedulePumpHours = activeSchedule.map((s) => s.pumpHours);
  const scheduleDepths = activeSchedule.map((s) => s.depthMm);

  const scheduleChartData = {
    labels: scheduleLabels,
    datasets: [
      {
        label: 'Morning Pump Hours (05:00-08:00 AM)',
        data: schedulePumpHours,
        backgroundColor: '#38bdf8',
        borderRadius: 4,
      },
      {
        label: 'Delivered Soil Depth (mm)',
        data: scheduleDepths,
        backgroundColor: 'rgba(99, 102, 241, 0.4)',
        borderRadius: 4,
      },
    ],
  };

  const scheduleChartOptions: any = {
    indexAxis: 'y' as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#cbd5e1', font: { size: 11 } } },
      tooltip: {
        callbacks: {
          label: (ctx: any) => `${ctx.dataset.label}: ${ctx.raw} (${ctx.datasetIndex === 0 ? 'hrs' : 'mm'})`,
          title: (items: any) => `${items[0].label} Morning Session`,
        },
      },
    },
    scales: {
      x: { ticks: { color: '#cbd5e1' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: { ticks: { color: '#e2e8f0', font: { weight: 'bold' } }, grid: { display: false } },
    },
  };

  return (
    <PageShell title="Smart Irrigation">
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-100">Smart Irrigation (Sinchai Yojna)</h1>
            <p className="text-xs text-agri-muted">
              Live water balance for {data.areaHa} hectare plot
            </p>
          </div>
          <StatusBadge severity={v.severity} label={v.verdict} />
        </div>

        {/* SINGLE VERDICT BANNER AT TOP - LEADING WITH PUMP HOURS & DEPTH MM */}
        <GlassCard className="p-6 border-indigo-500/40 bg-gradient-to-br from-indigo-900/30 via-slate-900/60 to-sky-900/30 space-y-4 gradient-border">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-sky-500/20 border border-sky-500/30 flex items-center justify-center text-sky-300 shrink-0">
                <Droplets className="w-7 h-7" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-sky-400">
                  Irrigation Verdict
                </span>
                <h2 className="text-2xl font-extrabold text-slate-100">{v.verdictHi}</h2>
              </div>
            </div>

            {v.liters > 0 && (
              <div className="text-left sm:text-right p-3 bg-slate-900/70 rounded-xl border border-sky-500/20 w-full sm:w-auto">
                <div className="text-xs text-agri-muted font-medium">Recommended Water Run ({data.areaHa} ha)</div>
                <div className="text-2xl font-extrabold text-sky-300">
                  {v.pumpHours} Pump Hours ({v.depthMm} mm)
                </div>
                <div className="text-[11px] text-slate-400">Total Volume: {v.liters.toLocaleString('en-IN')} Litres (5 HP Pump)</div>
              </div>
            )}
          </div>

          {/* Reasoning */}
          <div className="pt-2 border-t border-indigo-500/20 space-y-1.5 text-xs">
            <span className="font-bold text-sky-300">Kyun? (Why?)</span>
            <ul className="list-disc pl-4 space-y-1 text-slate-300">
              {v.why.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>

          {/* PAANI DIYA ACTION BUTTON (DEMO FEEDBACK LOOP) */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Clock className="w-4 h-4 text-sky-400" />
              <span>Recommended Window: <strong className="text-slate-200">{v.window}</strong></span>
            </div>

            <Button
              disabled={logging || v.liters === 0}
              onClick={handleLogIrrigation}
              icon={<CheckCircle2 className="w-4 h-4" />}
              className="w-full sm:w-auto"
            >
              {logging ? 'Logging...' : 'Paani Diya (Log Irrigation Event)'}
            </Button>
          </div>
        </GlassCard>

        {/* B7: 6-SESSION HORIZONTAL STACKED BAR CHART CANVAS */}
        <GlassCard className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-sky-400" />
              <h3 className="text-sm font-bold text-slate-200">6-Session Morning Irrigation Schedule</h3>
            </div>
            <Chip label="3.0h / Session Cap" color="indigo" size="sm" />
          </div>

          <div className="h-56 w-full pt-1">
            <Bar data={scheduleChartData} options={scheduleChartOptions} />
          </div>
        </GlassCard>

        {/* WATER BALANCE BREAKDOWN */}
        <GlassCard className="p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-200">Water Balance Matrix</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
            <div className="p-3 bg-slate-900/60 rounded-xl border border-indigo-500/15">
              <div className="text-agri-muted">Current Moisture</div>
              <div className="text-xl font-bold text-sky-300">{data.currentMoisture}%</div>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-xl border border-indigo-500/15">
              <div className="text-agri-muted">Field Capacity Target</div>
              <div className="text-xl font-bold text-emerald-300">{data.fieldCapacity}%</div>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-xl border border-indigo-500/15">
              <div className="text-agri-muted">Target Depth</div>
              <div className="text-xl font-bold text-amber-300">{v.depthMm} mm</div>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-xl border border-indigo-500/15">
              <div className="text-agri-muted">Tube-Well Run</div>
              <div className="text-xl font-bold text-indigo-300">{v.pumpHours} Hrs</div>
            </div>
          </div>
        </GlassCard>

        {/* RECENT IRRIGATION EVENTS LOG */}
        <GlassCard className="p-5 space-y-3">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-slate-200">Recent Field Irrigation Log</h3>
          </div>

          {data.recentEvents.length === 0 ? (
            <p className="text-xs text-agri-muted text-center py-2">Koi purana irrigation log nahi hai.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {data.recentEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="p-3 bg-slate-900/60 rounded-xl border border-indigo-500/15 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="font-semibold text-slate-200">
                      Irrigated {evt.payload.liters ? evt.payload.liters.toLocaleString('en-IN') : 12400} Litres
                    </span>
                  </div>
                  <span className="text-agri-muted">
                    {new Date(evt.occurredAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>
    </PageShell>
  );
}
