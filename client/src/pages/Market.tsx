import React, { useEffect, useState } from 'react';
import { useRoute } from 'wouter';
import { PageShell } from '../components/layout/PageShell';
import { GlassCard } from '../components/ui/GlassCard';
import { Chip } from '../components/ui/Chip';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { apiFetch } from '../lib/api';
import '../lib/chartSetup';
import { Line, Scatter } from 'react-chartjs-2';
import { TrendingUp, ShoppingBag, Award, Activity } from 'lucide-react';

interface MarketData {
  farmId: string;
  areaHa: number;
  plannedCrop: string;
  marketAnalysis: {
    cropName: string;
    expectedYieldTotalQuintals: number;
    mandiPricePerQuintal: number;
    mspPerQuintal: number;
    mspDeltaPercent: number;
    grossRevenue: number;
    estimatedInputCost: number;
    netMargin: number;
    currency: string;
  };
  currentPriceObj: {
    pricePerQuintal: number;
    mspPerQuintal: number;
    demandIndex: number;
  };
  priceHistory: { month: number; pricePerQuintal: number; mspPerQuintal: number }[];
  alternativesByMargin: {
    cropId: string;
    name: string;
    icon: string;
    mandiPrice: number;
    expectedYieldTHa: number;
    grossRevenue: number;
    estimatedCost: number;
    netMargin: number;
    suitabilityScore: number;
  }[];
}

export default function Market() {
  const [, params] = useRoute('/farm/:id/market');
  const farmId = params?.id || 'f_demo_punjab';

  const [data, setData] = useState<MarketData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMarket = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ data: MarketData }>(`/api/farms/${farmId}/market`);
      setData(res.data);
    } catch (err: any) {
      setError(err.message || 'Market data load nahi ho paya');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarket();
  }, [farmId]);

  if (loading) {
    return (
      <PageShell title="Market Intelligence">
        <div className="space-y-4 max-w-4xl mx-auto">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </PageShell>
    );
  }

  if (error || !data) {
    return (
      <PageShell title="Market Intelligence">
        <ErrorState message={error || 'Data missing'} onRetry={fetchMarket} />
      </PageShell>
    );
  }

  const { marketAnalysis, priceHistory, alternativesByMargin, areaHa } = data;
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // B5: 12-Month Price Line Chart Canvas Data
  const priceLineData = {
    labels: priceHistory.map((ph) => monthNames[ph.month - 1]),
    datasets: [
      {
        label: 'Mandi Market Price (₹/Q)',
        data: priceHistory.map((ph) => ph.pricePerQuintal),
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.15)',
        borderWidth: 2.5,
        tension: 0.3,
        fill: true,
        pointRadius: 4,
        pointBackgroundColor: '#818cf8',
      },
      {
        label: 'Govt. MSP Reference (₹/Q)',
        data: priceHistory.map((ph) => ph.mspPerQuintal),
        borderColor: '#34d399',
        borderWidth: 2,
        borderDash: [5, 5],
        pointRadius: 0,
        fill: false,
      },
    ],
  };

  const priceLineOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#cbd5e1', font: { size: 11 } } },
      tooltip: {
        callbacks: {
          label: (ctx: any) => `${ctx.dataset.label}: ₹${ctx.raw}/Quintal`,
          title: (items: any) => `Month: ${items[0].label}`,
        },
      },
    },
    scales: {
      x: { ticks: { color: '#cbd5e1' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: { ticks: { color: '#cbd5e1' }, grid: { color: 'rgba(255,255,255,0.05)' } },
    },
  };

  // B6: Water-vs-Profit Scatter Plot Data (x = Water mm, y = Margin ₹)
  const cropWaterMap: Record<string, number> = {
    wheat: 450,
    rice: 1200,
    maize: 500,
    mustard: 350,
    soybean: 450,
    sugarcane: 1800,
    potato: 500,
    cotton: 700,
    chickpea: 300,
    groundnut: 450,
  };

  const scatterPoints = alternativesByMargin.map((alt) => ({
    x: cropWaterMap[alt.cropId] || 450,
    y: alt.netMargin,
    cropName: alt.name,
    icon: alt.icon,
  }));

  const scatterData = {
    datasets: [
      {
        label: 'Crops (Water Req. vs Net Margin)',
        data: scatterPoints,
        backgroundColor: '#34d399',
        borderColor: '#059669',
        pointRadius: 7,
        pointHoverRadius: 10,
      },
    ],
  };

  const scatterOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: any) => {
            const raw = ctx.raw;
            return `${raw.icon} ${raw.cropName}: Water ${raw.x} mm, Net Margin ₹${raw.y.toLocaleString('en-IN')}`;
          },
        },
      },
    },
    scales: {
      x: {
        title: { display: true, text: 'Water Requirement (mm)', color: '#94a3b8', font: { size: 11 } },
        ticks: { color: '#cbd5e1' },
        grid: { color: 'rgba(255,255,255,0.05)' },
      },
      y: {
        title: { display: true, text: 'Net Profit Margin (₹)', color: '#94a3b8', font: { size: 11 } },
        ticks: { color: '#cbd5e1' },
        grid: { color: 'rgba(255,255,255,0.05)' },
      },
    },
  };

  return (
    <PageShell title="Market Intelligence">
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-100">Bazaar & Mandi (Market Intelligence)</h1>
            <p className="text-xs text-agri-muted">
              Live MSP benchmarks, Mandi prices & margin forecasting for {areaHa} ha plot
            </p>
          </div>
          <Chip label={`Crop: ${data.plannedCrop}`} color="indigo" />
        </div>

        {/* REVENUE & MARGIN FORECAST CARD */}
        <GlassCard className="p-6 border-indigo-500/40 bg-gradient-to-br from-indigo-900/30 via-slate-900/60 to-emerald-900/30 space-y-4 gradient-border">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Production-to-Profit Margin Forecast
              </span>
              <h2 className="text-2xl font-extrabold text-slate-100">{marketAnalysis.cropName}</h2>
              <p className="text-xs text-agri-muted">
                Calculated from {areaHa} ha plot × {marketAnalysis.expectedYieldTotalQuintals} Q total yield @ ₹{marketAnalysis.mandiPricePerQuintal}/Q
              </p>
            </div>

            <div className="text-left sm:text-right p-4 bg-slate-900/80 rounded-2xl border border-emerald-500/30 w-full sm:w-auto">
              <div className="text-xs text-agri-muted font-medium">Estimated Net Profit Margin</div>
              <div className="text-3xl font-black text-emerald-400">
                ₹{marketAnalysis.netMargin.toLocaleString('en-IN')}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                Gross: ₹{marketAnalysis.grossRevenue.toLocaleString('en-IN')} | Cost: ₹{marketAnalysis.estimatedInputCost.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2">
            <div className="p-3 bg-slate-900/60 rounded-xl border border-indigo-500/15">
              <span className="text-agri-muted block">Current Mandi Price</span>
              <span className="text-base font-bold text-indigo-300">
                ₹{marketAnalysis.mandiPricePerQuintal} / Quintal
              </span>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-xl border border-indigo-500/15">
              <span className="text-agri-muted block">Govt. MSP Benchmark</span>
              <span className="text-base font-bold text-slate-200">
                ₹{marketAnalysis.mspPerQuintal} / Quintal
              </span>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-xl border border-indigo-500/15">
              <span className="text-agri-muted block">Mandi vs MSP Delta</span>
              <span className={`text-base font-bold ${marketAnalysis.mspDeltaPercent >= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {marketAnalysis.mspDeltaPercent >= 0
                  ? `+${marketAnalysis.mspDeltaPercent}% Above MSP`
                  : `${marketAnalysis.mspDeltaPercent}% Below MSP`}
              </span>
            </div>
          </div>
        </GlassCard>

        {/* B5: 12-MONTH SEASONAL PRICE TREND LINE CANVAS */}
        <GlassCard className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-400" />
              <h3 className="text-sm font-bold text-slate-200">12-Month Seasonal Mandi Price Trend vs MSP</h3>
            </div>
            <Chip label="Price Feed" color="indigo" size="sm" />
          </div>

          <div className="h-56 w-full pt-2">
            <Line data={priceLineData} options={priceLineOptions} />
          </div>
        </GlassCard>

        {/* B6: WATER-VS-PROFIT SCATTER PLOT CANVAS */}
        <GlassCard className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-200">Water Requirement vs Profit Margin Analysis</h3>
            </div>
            <Chip label="Eco-Profit Efficiency" color="green" size="sm" />
          </div>

          <div className="h-60 w-full pt-2">
            <Scatter data={scatterData} options={scatterOptions} />
          </div>
        </GlassCard>

        {/* ALTERNATIVE CROPS RANKED BY BLUEPRINT COMPOSITE RANK FORMULA */}
        <GlassCard className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-emerald-400" />
              <div>
                <h3 className="text-sm font-bold text-slate-200">
                  Alternative Crops on Your Soil — Blueprint Composite Ranking
                </h3>
                <p className="text-[11px] text-agri-muted">
                  Ranked by 0.6 × Soil Fit + 0.4 × Profit Margin Score
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-indigo-500/20 text-agri-muted">
                  <th className="py-2">Rank & Crop</th>
                  <th className="py-2">Soil Fit</th>
                  <th className="py-2">Mandi Price</th>
                  <th className="py-2">Gross Revenue ({areaHa} ha)</th>
                  <th className="py-2">Est. Net Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-500/10">
                {alternativesByMargin.map((alt, idx) => (
                  <tr
                    key={alt.cropId}
                    className={`hover:bg-slate-800/40 ${
                      alt.cropId === data.plannedCrop ? 'bg-indigo-500/15' : ''
                    }`}
                  >
                    <td className="py-2.5 font-bold text-slate-100 flex items-center gap-2">
                      <span className="text-agri-muted">#{idx + 1}</span>
                      <span>{alt.icon}</span>
                      <span>{alt.name}</span>
                      {alt.cropId === data.plannedCrop && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/30 text-indigo-300">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 font-semibold text-indigo-300">{alt.suitabilityScore}%</td>
                    <td className="py-2.5 text-slate-300">₹{alt.mandiPrice}/Q</td>
                    <td className="py-2.5 text-slate-200">₹{alt.grossRevenue.toLocaleString('en-IN')}</td>
                    <td className="py-2.5 font-extrabold text-emerald-400">
                      ₹{alt.netMargin.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>
    </PageShell>
  );
}
