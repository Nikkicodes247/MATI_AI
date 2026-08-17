import React, { useEffect, useState } from 'react';
import { useRoute } from 'wouter';
import { PageShell } from '../components/layout/PageShell';
import { GlassCard } from '../components/ui/GlassCard';
import { Chip } from '../components/ui/Chip';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { apiFetch } from '../lib/api';
import { RotateCw, Leaf } from 'lucide-react';

interface RotationPlan {
  seasonName: string;
  suggestedCrop: string;
  family: string;
  soilBenefit: string;
  projectedNRecoveryKgHa: number;
  reason: string;
}

interface RotationData {
  farmId: string;
  currentCrop: string;
  currentFamily: string;
  rotationPlan: RotationPlan[];
}

export default function Rotation() {
  const [, params] = useRoute('/farm/:id/rotation');
  const farmId = params?.id || 'f_demo_punjab';

  const [data, setData] = useState<RotationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    apiFetch<{ data: RotationData }>(`/api/farms/${farmId}/rotation`)
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [farmId]);

  if (loading) {
    return (
      <PageShell title="Crop Rotation">
        <Skeleton className="h-44 w-full" />
      </PageShell>
    );
  }

  if (error || !data) {
    return (
      <PageShell title="Crop Rotation">
        <ErrorState message={error || 'Data missing'} />
      </PageShell>
    );
  }

  return (
    <PageShell title="Crop Rotation">
      <div className="space-y-6 max-w-4xl mx-auto">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Fasal Chakra (Crop Rotation Planner)</h1>
          <p className="text-xs text-agri-muted">
            3-season sequencing to defeat mono-cropping and restore Nitrogen naturally
          </p>
        </div>

        <GlassCard className="p-5 border-indigo-500/30 flex items-center justify-between">
          <div>
            <span className="text-xs text-agri-muted">Current Planted Crop</span>
            <h3 className="text-lg font-bold text-slate-100">{data.currentCrop}</h3>
          </div>
          <Chip label={`Family: ${data.currentFamily}`} color="indigo" />
        </GlassCard>

        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <RotateCw className="w-4 h-4 text-emerald-400" />
            <span>Recommended 3-Season Rotation Sequence</span>
          </h3>

          {data.rotationPlan.map((step, idx) => (
            <GlassCard key={idx} className="p-5 space-y-2 border-indigo-500/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                    Step #{idx + 1}
                  </span>
                  <h4 className="text-base font-bold text-slate-100">{step.suggestedCrop}</h4>
                </div>
                <span className="text-xs font-semibold text-emerald-400">
                  +{step.projectedNRecoveryKgHa} kg N/ha credit
                </span>
              </div>

              <div className="p-3 bg-slate-900/60 rounded-xl space-y-1 text-xs">
                <div className="font-semibold text-indigo-300">Soil Benefit: {step.soilBenefit}</div>
                <div className="text-agri-muted">{step.reason}</div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
