import React, { useState } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { StatusBadge } from '../ui/StatusBadge';
import { Severity } from '../../../../shared/schemas';
import { ChevronDown, ChevronUp, TrendingUp } from 'lucide-react';
import '../../lib/chartSetup';
import { Line } from 'react-chartjs-2';

interface SensorCardProps {
  title: string;
  value: string | number;
  unit: string;
  status: { label: string; severity: Severity };
  optimalRange: string;
  history?: number[];
  icon?: React.ReactNode;
}

export const SensorCard: React.FC<SensorCardProps> = ({
  title,
  value,
  unit,
  status,
  optimalRange,
  history = [6.8, 7.0, 7.1, 7.2, 7.1, 7.3, 7.2, 7.4, 7.5, 7.6, 7.8, 7.89],
  icon,
}) => {
  const [expanded, setExpanded] = useState(false);

  // Generate 48h timeline labels
  const labels48h = Array.from({ length: history.length }, (_, i) => `-${(history.length - 1 - i) * 4}h`);

  const chartData = {
    labels: labels48h,
    datasets: [
      {
        label: `${title} (${unit})`,
        data: history,
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.15)',
        borderWidth: 2,
        tension: 0.3,
        fill: true,
        pointRadius: 2,
        pointHoverRadius: 5,
      },
    ],
  };

  const chartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: any) => `${title}: ${ctx.raw} ${unit}`,
          title: (items: any) => `Time: ${items[0].label} (48h History)`,
        },
      },
    },
    scales: {
      x: { display: true, ticks: { color: '#94a3b8', font: { size: 9 } } },
      y: { display: true, ticks: { color: '#94a3b8', font: { size: 9 } } },
    },
  };

  return (
    <GlassCard
      onClick={() => setExpanded(!expanded)}
      className="p-4 cursor-pointer hover:border-indigo-500/50 transition-all space-y-3"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {icon && <div className="text-indigo-400 text-base">{icon}</div>}
          <span className="text-xs font-bold text-slate-300">{title}</span>
        </div>
        <StatusBadge severity={status.severity} label={status.label} />
      </div>

      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-extrabold text-slate-100">{value}</span>
          <span className="text-xs text-agri-muted font-medium">{unit}</span>
        </div>
        <button className="text-slate-400 hover:text-white transition-colors">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Expanded 48h Chart.js Line Canvas (B2) */}
      {expanded && (
        <div className="pt-3 border-t border-indigo-500/15 space-y-3 animate-in fade-in duration-200">
          <div className="flex items-center justify-between text-xs text-agri-muted">
            <span>Optimal Range: <strong className="text-slate-200">{optimalRange}</strong></span>
            <span className="flex items-center gap-1 text-emerald-400 font-medium">
              <TrendingUp className="w-3 h-3" />
              48h Trend Active
            </span>
          </div>

          <div className="h-32 w-full pt-1">
            <Line data={chartData} options={chartOptions} />
          </div>
        </div>
      )}
    </GlassCard>
  );
};
