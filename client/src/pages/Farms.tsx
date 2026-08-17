import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { PageShell } from '../components/layout/PageShell';
import { FarmCard, FarmData } from '../components/farm/FarmCard';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { Button } from '../components/ui/Button';
import { usePrefs } from '../store/prefs';
import { apiFetch } from '../lib/api';
import { Plus } from 'lucide-react';

export default function Farms() {
  const [, setLocation] = useLocation();
  const { prefs, updatePrefs } = usePrefs();
  const [farms, setFarms] = useState<FarmData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFarms = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ data: FarmData[] }>('/api/farms');
      const farmList = res.data || [];

      // Check ?demo=1 bypass (C4)
      const searchParams = new URLSearchParams(window.location.search);
      const isDemo = searchParams.get('demo') === '1';

      if (!isDemo && farmList.length === 0) {
        setLocation('/welcome');
        return;
      }

      setFarms(farmList);
      if (farmList.length > 0 && !prefs.activeFarmId) {
        updatePrefs({ activeFarmId: farmList[0].id });
      }
    } catch (err: any) {
      setError(err.message || 'Farms load nahi ho paye');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFarms();
  }, []);

  const handleSelect = (id: string) => {
    updatePrefs({ activeFarmId: id });
    setLocation(`/farm/${id}`);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Kya aap is khet ko hatana chahte hain?')) return;

    try {
      await apiFetch(`/api/farms/${id}`, { method: 'DELETE' });
      const updatedList = farms.filter((f) => f.id !== id);
      setFarms(updatedList);

      if (updatedList.length === 0) {
        setLocation('/welcome');
      } else if (prefs.activeFarmId === id) {
        updatePrefs({ activeFarmId: updatedList[0]?.id || null });
      }
    } catch (err: any) {
      alert('Delete failed: ' + err.message);
    }
  };

  if (loading) {
    return (
      <PageShell title="Meri Zameen (My Lands)">
        <div className="space-y-4 max-w-4xl mx-auto">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </PageShell>
    );
  }

  if (error) {
    return (
      <PageShell title="Meri Zameen (My Lands)">
        <ErrorState message={error} onRetry={fetchFarms} />
      </PageShell>
    );
  }

  return (
    <PageShell title="Meri Zameen (My Lands)">
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-100">Meri Zameen (My Lands)</h1>
            <p className="text-xs text-agri-muted">Apne sabhi khet chunien ya naya khet jodein</p>
          </div>

          <Button
            onClick={() => setLocation('/farms/new')}
            icon={<Plus className="w-4 h-4" />}
            size="sm"
          >
            + Khet Jodo (Add Farm)
          </Button>
        </div>

        {farms.length === 0 ? (
          <EmptyState
            title="Koi khet joda nahi gaya hai"
            description="AgriSense AI se live soil baseline aur telemetry paane ke liye apna pehla khet jodein."
            actionLabel="+ Pehla Khet Jodein"
            onAction={() => setLocation('/welcome')}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {farms.map((farm) => (
              <FarmCard
                key={farm.id}
                farm={farm}
                onSelect={handleSelect}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
