import React, { useEffect, useState } from 'react';
import { useRoute } from 'wouter';
import { PageShell } from '../components/layout/PageShell';
import { GlassCard } from '../components/ui/GlassCard';
import { Chip } from '../components/ui/Chip';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { useLiveStream, LiveReadingEvent } from '../hooks/useLiveStream';
import { apiFetch } from '../lib/api';
import '../lib/chartSetup';
import { Line } from 'react-chartjs-2';
import { Cpu, BatteryCharging, Signal, Wifi, Terminal } from 'lucide-react';

interface DeviceItem {
  id: string;
  kind: string;
  label: string;
  unit: string;
  status: 'online' | 'offline' | 'fault';
  battery: number;
  signal: number;
  lastSeen?: string;
  latestReading?: { value: number; unit: string; capturedAt: string } | null;
}

interface DevicesData {
  farmId: string;
  stats: {
    totalDevices: number;
    onlineCount: number;
    offlineCount: number;
    avgBattery: number;
    avgSignal: number;
  };
  devices: DeviceItem[];
}

export default function Sensors() {
  const [, params] = useRoute('/farm/:id/sensors');
  const farmId = params?.id || 'f_demo_punjab';

  const [data, setData] = useState<DevicesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [logEntries, setLogEntries] = useState<LiveReadingEvent[]>([]);

  const { latestEvent, status: streamStatus } = useLiveStream(farmId);

  const fetchDevices = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ data: DevicesData }>(`/api/farms/${farmId}/devices`);
      setData(res.data);
    } catch (err: any) {
      setError(err.message || 'Devices load nahi ho paye');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, [farmId]);

  // Handle live incoming readings for the scrolling ingestion log
  useEffect(() => {
    if (latestEvent) {
      setLogEntries((prev) => [latestEvent, ...prev.slice(0, 49)]);

      // Update device value live
      if (data && latestEvent.deviceId) {
        setData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            devices: prev.devices.map((d) => {
              if (d.id === latestEvent.deviceId) {
                return {
                  ...d,
                  status: 'online',
                  latestReading: {
                    value: latestEvent.value,
                    unit: latestEvent.unit,
                    capturedAt: latestEvent.capturedAt,
                  },
                };
              }
              return d;
            }),
          };
        });
      }
    }
  }, [latestEvent]);

  if (loading) {
    return (
      <PageShell title="IoT Devices">
        <div className="space-y-4 max-w-5xl mx-auto">
          <Skeleton className="h-24 w-full" />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-36 w-full" />
          </div>
        </div>
      </PageShell>
    );
  }

  if (error || !data) {
    return (
      <PageShell title="IoT Devices">
        <ErrorState message={error || 'Data missing'} onRetry={fetchDevices} />
      </PageShell>
    );
  }

  const { stats, devices } = data;

  // Helper for generating sparkline data per device card (B8)
  const getDeviceSparkline = (device: DeviceItem) => {
    const isOffline = device.status === 'offline';
    const baseVal = Number(device.latestReading?.value ?? 50);
    const mockPoints = isOffline
      ? Array(12).fill(0)
      : Array.from({ length: 12 }, (_, i) => Number((baseVal + Math.sin(i) * 1.5).toFixed(1)));

    return {
      labels: Array.from({ length: 12 }, (_, i) => `-${(12 - i) * 10}m`),
      datasets: [
        {
          label: `${device.label} (${device.unit})`,
          data: mockPoints,
          borderColor: isOffline ? '#94a3b8' : '#818cf8',
          backgroundColor: isOffline ? 'transparent' : 'rgba(129, 140, 248, 0.15)',
          borderWidth: 1.5,
          tension: 0.3,
          fill: !isOffline,
          pointRadius: 0,
        },
      ],
    };
  };

  const sparklineOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: any) => `${ctx.dataset.label}: ${ctx.raw}`,
          title: (items: any) => `Time: ${items[0].label}`,
        },
      },
    },
    scales: {
      x: { display: false },
      y: { display: false },
    },
  };

  return (
    <PageShell title="IoT Device Fleet">
      <div className="space-y-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-100">IoT Hardware Fleet</h1>
            <p className="text-xs text-agri-muted">
              Live field sensor status, telemetry stream & ingestion logs
            </p>
          </div>
          <Chip
            label={streamStatus === 'connected' ? 'SSE Live Stream Active' : 'Connecting Stream...'}
            color="green"
          />
        </div>

        {/* NETWORK STATUS BAR */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <GlassCard className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-agri-muted font-medium">Total Sensors</div>
              <div className="text-xl font-bold text-slate-100">{stats.totalDevices} Devices</div>
            </div>
          </GlassCard>

          <GlassCard className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
              <Wifi className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-agri-muted font-medium">Online Fleet</div>
              <div className="text-xl font-bold text-emerald-400">
                {stats.onlineCount} / {stats.totalDevices}
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center">
              <BatteryCharging className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-agri-muted font-medium">Avg Battery</div>
              <div className="text-xl font-bold text-amber-300">{stats.avgBattery}%</div>
            </div>
          </GlassCard>

          <GlassCard className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center">
              <Signal className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-agri-muted font-medium">Avg Signal</div>
              <div className="text-xl font-bold text-purple-300">{stats.avgSignal}%</div>
            </div>
          </GlassCard>
        </div>

        {/* DEVICE GRID + SCROLLING INGESTION LOG (DESKTOP SIDE-BY-SIDE) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Device Cards Grid with Sparkline Canvas on Every Card (B8) */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {devices.map((d) => (
              <GlassCard
                key={d.id}
                className={`p-4 space-y-3 transition-all flex flex-col justify-between ${
                  d.status === 'offline' ? 'opacity-60 bg-slate-900/40 border-slate-700/40' : 'hover:border-indigo-500/40'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-100">{d.id}</span>
                        {d.status === 'online' ? (
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-rose-500" />
                        )}
                      </div>
                      <p className="text-[11px] text-agri-muted">{d.label}</p>
                    </div>
                    <Chip
                      label={d.status}
                      color={d.status === 'online' ? 'green' : 'red'}
                      size="sm"
                    />
                  </div>

                  <div className="p-3 bg-slate-900/70 rounded-xl flex items-baseline justify-between">
                    <span className="text-[11px] text-agri-muted">Live Reading</span>
                    {d.latestReading ? (
                      <span className="text-lg font-bold text-indigo-300">
                        {d.latestReading.value} {d.latestReading.unit}
                      </span>
                    ) : (
                      <span className="text-xs text-rose-400 font-semibold">Sensor Offline</span>
                    )}
                  </div>

                  {/* B8 Sparkline Canvas */}
                  <div className="h-10 w-full pt-1">
                    <Line data={getDeviceSparkline(d)} options={sparklineOptions} />
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-agri-muted pt-2 border-t border-indigo-500/10">
                  <span>Battery: <strong className="text-slate-300">{d.battery}%</strong></span>
                  <span>Signal: <strong className="text-slate-300">{d.signal}%</strong></span>
                </div>
              </GlassCard>
            ))}
          </div>

          {/* Real-time Telemetry Ingestion Log Panel */}
          <GlassCard className="lg:col-span-1 p-4 space-y-3 flex flex-col h-full max-h-[500px]">
            <div className="flex items-center gap-2 pb-2 border-b border-indigo-500/15 shrink-0">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                Telemetry Ingestion Log
              </h3>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 font-mono text-[11px] pr-1">
              {logEntries.length === 0 ? (
                <div className="text-agri-muted text-center py-8">
                  Listening for POST /api/ingest telemetry ticks...
                </div>
              ) : (
                logEntries.map((log, idx) => (
                  <div
                    key={idx}
                    className="p-2 bg-slate-900/90 rounded-lg border border-indigo-500/15 space-y-0.5"
                  >
                    <div className="flex items-center justify-between text-emerald-400">
                      <span>POST /api/ingest</span>
                      <span className="text-[10px] text-slate-500">
                        {new Date(log.capturedAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="text-slate-300">
                      {log.metric}: <strong className="text-indigo-300">{log.value} {log.unit}</strong>
                    </div>
                    {log.deviceId && <div className="text-[10px] text-slate-500">Device: {log.deviceId}</div>}
                  </div>
                ))
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </PageShell>
  );
}
