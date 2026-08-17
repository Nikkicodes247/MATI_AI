import React, { useEffect, useState } from 'react';
import { useRoute } from 'wouter';
import { PageShell } from '../components/layout/PageShell';
import { GlassCard } from '../components/ui/GlassCard';
import { Chip } from '../components/ui/Chip';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { DailyCropTaskTracker } from '../components/crops/DailyCropTaskTracker';
import { apiFetch } from '../lib/api';
import { Sprout, CheckCircle2, Calendar } from 'lucide-react';

interface CropRank {
  cropId: string;
  name: string;
  nameHi: string;
  icon: string;
  suitabilityScore: number;
  rank: number;
  expectedYieldTHa: number;
  expectedRevenuePerHa: number;
  why: string[];
  risks: string[];
}

interface CropsData {
  farmId: string;
  areaHa: number;
  currentPlannedCropId: string;
  topRecommendation: CropRank;
  rankedCrops: CropRank[];
  calendar: { Kharif: string[]; Rabi: string[]; Zaid: string[] };
  waterVsProfit: { cropId: string; name: string; waterMm: number; expectedRevenue: number; suitabilityScore: number }[];
}

export default function Crops() {
  const [, params] = useRoute('/farm/:id/crops');
  const farmId = params?.id || 'f_demo_punjab';

  const [data, setData] = useState<CropsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCropId, setSelectedCropId] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  const fetchCrops = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ data: CropsData }>(`/api/farms/${farmId}/crops`);
      setData(res.data);
      setSelectedCropId(res.data.currentPlannedCropId);
    } catch (err: any) {
      setError(err.message || 'Crop data load nahi ho paya');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCrops();
  }, [farmId]);

  const handleSelectCrop = async (cropId: string) => {
    setUpdating(true);
    try {
      await apiFetch(`/api/farms/${farmId}`, {
        method: 'PATCH',
        body: JSON.stringify({ plannedCropId: cropId }),
      });
      setSelectedCropId(cropId);
      if (data) {
        setData({ ...data, currentPlannedCropId: cropId });
      }
    } catch (err: any) {
      alert('Crop update failed: ' + err.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <PageShell title="Crop Planner & Everyday Schedule">
        <div className="space-y-4 max-w-4xl mx-auto">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </PageShell>
    );
  }

  if (error || !data) {
    return (
      <PageShell title="Crop Planner & Everyday Schedule">
        <ErrorState message={error || 'Data missing'} onRetry={fetchCrops} />
      </PageShell>
    );
  }

  const top = data.topRecommendation;

  return (
    <PageShell title="Crop Planner & Everyday Schedule">
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-100">Fasal Yojna & Daily Schedule (Crop Planner)</h1>
            <p className="text-xs text-agri-muted">
              Soil suitability ranking & everyday task schedule for {data.areaHa} hectare plot
            </p>
          </div>
        </div>

        {/* EVERYDAY CROP SCHEDULE & TASK TRACKER */}
        <DailyCropTaskTracker
          farmId={farmId}
          cropName="Wheat (Gehun)"
          cropStage="tillering"
          areaHa={data.areaHa}
          moistureVal={41.2}
        />

        {/* TOP BANNER: SINGLE RECOMMENDED CROP */}
        {top && (
          <GlassCard className="p-6 border-indigo-500/40 bg-gradient-to-br from-indigo-900/30 via-slate-900/60 to-purple-900/30 space-y-4 gradient-border">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-3xl shrink-0">
                  {top.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                      #1 Top AI Recommendation
                    </span>
                    <Chip label={`${top.suitabilityScore}% Fit`} color="green" size="sm" />
                  </div>
                  <h2 className="text-2xl font-extrabold text-slate-100">{top.name}</h2>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <div className="text-xs text-agri-muted font-medium">Est. Plot Revenue ({data.areaHa} ha)</div>
                <div className="text-xl font-extrabold text-emerald-400">
                  ₹{Math.round(top.expectedRevenuePerHa * data.areaHa).toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-slate-400">Expected Yield: {top.expectedYieldTHa} t/ha</div>
              </div>
            </div>

            {/* Why section */}
            <div className="pt-2 border-t border-indigo-500/20 space-y-1.5 text-xs">
              <span className="font-bold text-indigo-300">Kyun? (Why this crop?)</span>
              <ul className="list-disc pl-4 space-y-1 text-slate-300">
                {top.why.map((reason, i) => (
                  <li key={i}>{reason}</li>
                ))}
              </ul>
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                size="sm"
                disabled={updating || selectedCropId === top.cropId}
                onClick={() => handleSelectCrop(top.cropId)}
                icon={<CheckCircle2 className="w-4 h-4" />}
              >
                {selectedCropId === top.cropId ? 'Current Planned Crop ✓' : 'Set as Planned Crop'}
              </Button>
            </div>
          </GlassCard>
        )}

        {/* RANKED CROPS LIST */}
        <GlassCard className="p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-200">All Suitable Crops (Ranked by Soil & Profit Fit)</h3>
          <div className="space-y-3">
            {data.rankedCrops.map((crop) => {
              const isSelected = selectedCropId === crop.cropId;
              return (
                <div
                  key={crop.cropId}
                  className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-indigo-500/15 border-indigo-500/40'
                      : 'bg-slate-900/60 border-indigo-500/15 hover:border-indigo-500/30'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{crop.icon}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-100">{crop.name}</span>
                        <Chip label={`${crop.suitabilityScore}% Fit`} color={crop.suitabilityScore > 75 ? 'green' : 'amber'} size="sm" />
                      </div>
                      <p className="text-xs text-agri-muted">
                        Yield: {crop.expectedYieldTHa} t/ha · Est. Rev: ₹{Math.round(crop.expectedRevenuePerHa * data.areaHa).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant={isSelected ? 'outline' : 'primary'}
                    disabled={updating || isSelected}
                    onClick={() => handleSelectCrop(crop.cropId)}
                  >
                    {isSelected ? 'Active Crop ✓' : 'Select Crop'}
                  </Button>
                </div>
              );
            })}
          </div>
        </GlassCard>

        {/* SEASONAL CALENDAR */}
        <GlassCard className="p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-slate-200">Regional Cropping Seasons (Punjab)</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-slate-900/60 rounded-xl border border-indigo-500/15 space-y-1">
              <span className="font-bold text-emerald-300 block">Kharif (Monsoon)</span>
              <span className="text-agri-muted block">Jun - Oct</span>
              <span className="text-slate-200">{data.calendar.Kharif.join(', ')}</span>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-xl border border-indigo-500/15 space-y-1">
              <span className="font-bold text-indigo-300 block">Rabi (Winter - Active)</span>
              <span className="text-agri-muted block">Nov - Apr</span>
              <span className="text-slate-200">{data.calendar.Rabi.join(', ')}</span>
            </div>
            <div className="p-3 bg-slate-900/60 rounded-xl border border-indigo-500/15 space-y-1">
              <span className="font-bold text-amber-300 block">Zaid (Summer)</span>
              <span className="text-agri-muted block">Mar - Jun</span>
              <span className="text-slate-200">{data.calendar.Zaid.join(', ')}</span>
            </div>
          </div>
        </GlassCard>
      </div>
    </PageShell>
  );
}
