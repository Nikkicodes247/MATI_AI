import React, { useEffect, useState } from 'react';
import { PageShell } from '../components/layout/PageShell';
import { GlassCard } from '../components/ui/GlassCard';
import { RecommendationCard } from '../components/recommendations/RecommendationCard';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { apiFetch } from '../lib/api';
import { Recommendation } from '../../../shared/schemas';
import { Bell } from 'lucide-react';

export default function Alerts() {
  const [alerts, setAlerts] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAlerts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ data: Recommendation[] }>('/api/alerts');
      setAlerts(res.data || []);
    } catch (err: any) {
      setError(err.message || 'Alerts load nahi ho paye');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  return (
    <PageShell title="Alerts Centre">
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <Bell className="w-5 h-5 text-indigo-400" />
              <span>Alerts Centre (Triage)</span>
            </h1>
            <p className="text-xs text-agri-muted">All active farm action alerts grouped by priority</p>
          </div>
          <span className="text-xs font-bold text-indigo-400">{alerts.length} active alerts</span>
        </div>

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-44 w-full" />
            <Skeleton className="h-44 w-full" />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={fetchAlerts} />
        ) : alerts.length === 0 ? (
          <GlassCard className="p-8 text-center text-sm text-agri-muted">
            ✅ Koi active alert nahi hai. Sabhi khet swasth hain!
          </GlassCard>
        ) : (
          <div className="space-y-4">
            {alerts.map((rec) => (
              <RecommendationCard key={rec.id} rec={rec} />
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
