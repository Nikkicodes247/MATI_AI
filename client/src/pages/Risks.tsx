import React, { useEffect, useState } from 'react';
import { useRoute } from 'wouter';
import { PageShell } from '../components/layout/PageShell';
import { GlassCard } from '../components/ui/GlassCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { apiFetch } from '../lib/api';
import { AlertTriangle, Eye, ShieldCheck } from 'lucide-react';

interface PestRisk {
  pestName: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  severity: 'info' | 'warning' | 'danger';
  environmentalDrivers: string[];
  preventiveAction: string;
  scoutingInstruction: string;
}

interface RisksData {
  farmId: string;
  cropName: string;
  pestRisks: PestRisk[];
}

export default function Risks() {
  const [, params] = useRoute('/farm/:id/risks');
  const farmId = params?.id || 'f_demo_punjab';

  const [data, setData] = useState<RisksData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    apiFetch<{ data: RisksData }>(`/api/farms/${farmId}/risks`)
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [farmId]);

  if (loading) {
    return (
      <PageShell title="Pest & Disease Risk">
        <Skeleton className="h-44 w-full" />
      </PageShell>
    );
  }

  if (error || !data) {
    return (
      <PageShell title="Pest & Disease Risk">
        <ErrorState message={error || 'Data missing'} />
      </PageShell>
    );
  }

  return (
    <PageShell title="Pest & Disease Risk">
      <div className="space-y-6 max-w-4xl mx-auto">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Keeda & Bimari (Pest & Disease Risk)</h1>
          <p className="text-xs text-agri-muted">
            Early warning triggers based on temperature, humidity and crop growth stage
          </p>
        </div>

        <div className="space-y-3">
          {data.pestRisks.map((p, i) => (
            <GlassCard key={i} className="p-5 space-y-3 border-indigo-500/20">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                  <h3 className="text-base font-bold text-slate-100">{p.pestName}</h3>
                </div>
                <StatusBadge severity={p.severity} label={`Risk: ${p.riskLevel}`} />
              </div>

              <div className="p-3 bg-slate-900/60 rounded-xl space-y-1 text-xs">
                <span className="font-bold text-indigo-300">Environmental Drivers:</span>
                <ul className="list-disc pl-4 text-slate-300">
                  {p.environmentalDrivers.map((d, idx) => (
                    <li key={idx}>{d}</li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 bg-slate-900/80 rounded-xl border border-indigo-500/15">
                  <span className="font-bold text-emerald-400 flex items-center gap-1 mb-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Preventive Action
                  </span>
                  <span className="text-slate-200">{p.preventiveAction}</span>
                </div>
                <div className="p-2.5 bg-slate-900/80 rounded-xl border border-indigo-500/15">
                  <span className="font-bold text-sky-400 flex items-center gap-1 mb-1">
                    <Eye className="w-3.5 h-3.5" /> Field Scouting Instruction
                  </span>
                  <span className="text-slate-200">{p.scoutingInstruction}</span>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
