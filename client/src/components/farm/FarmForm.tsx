import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { GlassCard } from '../ui/GlassCard';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { STATES_DATA, DistrictOption } from '../../lib/locationData';
import { apiFetch } from '../../lib/api';
import { MapPin, Sprout, CheckCircle2, ShieldCheck, AlertCircle } from 'lucide-react';

interface FarmFormProps {
  onSuccess?: (farmId: string) => void;
  mode?: 'onboarding' | 'welcome' | 'new';
}

export function FarmForm({ onSuccess, mode = 'new' }: FarmFormProps) {
  const [, setLocation] = useLocation();

  // Form State Values (G3: Retained across submissions)
  const [khasra, setKhasra] = useState('Kh. 1247');
  const [selectedState, setSelectedState] = useState('Punjab');
  const [selectedDistrict, setSelectedDistrict] = useState('Ludhiana');
  const [activeRegionKey, setActiveRegionKey] = useState('punjab_indogangetic');

  const [availableDistricts, setAvailableDistricts] = useState<DistrictOption[]>([]);
  const [area, setArea] = useState('0.8');
  const [areaUnit, setAreaUnit] = useState<'hectare' | 'acre' | 'bigha'>('hectare');
  const [currentCrop, setCurrentCrop] = useState('wheat');
  const [nickname, setNickname] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // Live soil & crop targets
  const [regionBaseline, setRegionBaseline] = useState({
    key: 'punjab_indogangetic',
    name: 'Punjab (Indo-Gangetic Plain)',
    soilType: 'Alluvial',
    ph: 7.8,
    moisture: 52,
    fertility: 75,
  });

  const [cropTarget, setCropTarget] = useState({
    name: 'Wheat (Gehun)',
    targetN: 80,
    targetP: 60,
    targetK: 60,
  });

  // Handle State Change -> Cascade Districts & Update Region Key (S1 & S2)
  useEffect(() => {
    if (!selectedState) {
      setAvailableDistricts([]);
      setSelectedDistrict('');
      return;
    }
    const matchState = STATES_DATA.find((s) => s.state === selectedState);
    if (matchState) {
      setAvailableDistricts(matchState.districts);
      const defaultDist = matchState.districts[0]?.name || '';
      setSelectedDistrict((prev) => {
        const distExists = matchState.districts.some((d) => d.name === prev);
        return distExists ? prev : defaultDist;
      });
      const matchDist = matchState.districts.find((d) => d.name === selectedDistrict);
      setActiveRegionKey(matchDist?.regionKey || matchState.defaultRegionKey);
    }
  }, [selectedState]);

  // Handle District Change -> Update Region Key (S1 & S2)
  useEffect(() => {
    if (!selectedDistrict || !selectedState) return;
    const matchState = STATES_DATA.find((s) => s.state === selectedState);
    if (matchState) {
      const matchDist = matchState.districts.find((d) => d.name === selectedDistrict);
      setActiveRegionKey(matchDist ? matchDist.regionKey : matchState.defaultRegionKey);
    }
  }, [selectedDistrict, selectedState]);

  // Live Soil Baseline Preview Fetch
  useEffect(() => {
    const fetchPreviews = async () => {
      try {
        const [regionsRes, cropsRes] = await Promise.all([
          apiFetch<{ data: any[] }>('/api/regions'),
          apiFetch<{ data: any[] }>('/api/crops'),
        ]);

        const reg = regionsRes.data?.find((r) => r.key === activeRegionKey);
        if (reg) {
          setRegionBaseline({
            key: reg.key,
            name: reg.name,
            soilType: reg.soilType,
            ph: reg.basePH,
            moisture: reg.baseMoisture,
            fertility: reg.baseFertility,
          });
        }

        const crp = cropsRes.data?.find((c) => c.id === currentCrop) || cropsRes.data?.[0];
        if (crp) {
          setCropTarget({
            name: crp.name,
            targetN: crp.targetN,
            targetP: crp.targetP,
            targetK: crp.targetK,
          });
        }
      } catch (err) {
        // Fallback silently
      }
    };
    fetchPreviews();
  }, [activeRegionKey, currentCrop]);

  // Format Validation Rules (G3: Client Validation)
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    const khasraClean = khasra.trim();
    if (!khasraClean) {
      newErrors.khasra = 'Khasra / Gata number zaroori hai (Required)';
    } else if (!/^[a-zA-Z0-9/\-\.\s]{1,25}$/.test(khasraClean)) {
      newErrors.khasra = 'Khasra number max 25 chars (letters, numbers, dots, slashes, hyphens)';
    }

    if (!selectedState) {
      newErrors.state = 'State chunna zaroori hai (State required)';
    }

    if (!selectedDistrict) {
      newErrors.district = 'District chunna zaroori hai (District required)';
    }

    const numArea = parseFloat(area);
    if (isNaN(numArea) || numArea <= 0 || numArea > 1000) {
      newErrors.area = 'Plot area 0 se bada aur 1000 se kam hona chahiye (0.1 - 1000)';
    }

    if (!currentCrop) {
      newErrors.crop = 'Fasal chunna zaroori hai (Crop required)';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const res = await apiFetch<{ data: { id: string } }>('/api/farms', {
        method: 'POST',
        body: JSON.stringify({
          nickname: nickname.trim() || `Khet ${khasra.trim()}`,
          khasra: khasra.trim(),
          regionKey: activeRegionKey,
          areaHa: parseFloat(area),
          areaUnitPref: areaUnit,
          currentCropId: currentCrop === 'fallow' ? 'wheat' : currentCrop,
        }),
      });

      const farmId = res.data.id;
      if (onSuccess) {
        onSuccess(farmId);
      } else {
        setLocation(`/farm/${farmId}`);
      }
    } catch (err: any) {
      console.error('❌ POST /api/farms client error:', err);
      setErrors({ form: err.message || 'Khet save karne mein takleef hui. Kripya punah koshish karein.' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* G3: VISIBLE ERROR BANNER */}
      {errors.form && (
        <div className="p-4 rounded-xl bg-rose-500/20 border border-rose-500/50 text-xs font-semibold text-rose-200 flex items-center gap-2 shadow-lg">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>⚠️ {errors.form}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* FORM INPUTS COLUMN */}
        <GlassCard className="md:col-span-2 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-indigo-400" />
            <span>Khet Ki Jankari (Land & Location Setup)</span>
          </h2>

          {/* FIELD 1: Khasra / Gata Number */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 block">
              1. Khasra / Gata Number <span className="text-rose-400">*</span>
            </label>
            <Input
              value={khasra}
              onChange={(e) => setKhasra(e.target.value)}
              placeholder="e.g. Kh. 1247 or 402/19"
              className={errors.khasra ? 'border-rose-500/80 bg-rose-500/10 focus:border-rose-500' : ''}
            />
            {errors.khasra && <p className="text-[11px] text-rose-400 font-medium">{errors.khasra}</p>}
          </div>

          {/* FIELD 2 & 3: Cascading State & District Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* FIELD 2: State */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300 block">
                2. Rajya (State) <span className="text-rose-400">*</span>
              </label>
              <Select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                options={[
                  { label: '-- Select State --', value: '' },
                  ...STATES_DATA.map((s) => ({ label: `${s.state} (${s.stateHi})`, value: s.state })),
                ]}
                className={errors.state ? 'border-rose-500/80 bg-rose-500/10 focus:border-rose-500' : ''}
              />
              {errors.state && <p className="text-[11px] text-rose-400 font-medium">{errors.state}</p>}
            </div>

            {/* FIELD 3: District */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300 block">
                3. Zila (District) <span className="text-rose-400">*</span>
              </label>
              <Select
                disabled={!selectedState}
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                options={[
                  { label: selectedState ? '-- Select District --' : '-- Pehle State Chunein --', value: '' },
                  ...availableDistricts.map((d) => ({ label: d.name, value: d.name })),
                ]}
                className={errors.district ? 'border-rose-500/80 bg-rose-500/10 focus:border-rose-500' : ''}
              />
              {errors.district && <p className="text-[11px] text-rose-400 font-medium">{errors.district}</p>}
            </div>
          </div>

          {/* FIELD 4 & Unit: Plot Area */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 block">
              4. Khet Ka Raqba (Plot Area & Unit) <span className="text-rose-400">*</span>
            </label>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                step="0.1"
                min="0.1"
                max="1000"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="0.8"
                className={`flex-1 ${errors.area ? 'border-rose-500/80 bg-rose-500/10' : ''}`}
              />
              <div className="flex bg-slate-900/80 p-1 rounded-xl border border-slate-700/60 shrink-0 text-xs font-bold">
                {(['hectare', 'acre', 'bigha'] as const).map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => setAreaUnit(unit)}
                    className={`px-3 py-1.5 rounded-lg capitalize transition-all ${
                      areaUnit === unit ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {unit}
                  </button>
                ))}
              </div>
            </div>
            {errors.area && <p className="text-[11px] text-rose-400 font-medium">{errors.area}</p>}
          </div>

          {/* FIELD 5: Current Crop */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 block flex items-center gap-1">
              <Sprout className="w-3.5 h-3.5 text-emerald-400" />
              <span>5. Vartaman Fasal (Current Crop)</span>
              <span className="text-rose-400">*</span>
            </label>
            <Select
              value={currentCrop}
              onChange={(e) => setCurrentCrop(e.target.value)}
              options={[
                { label: '🌾 Wheat (Gehun) — Rabi', value: 'wheat' },
                { label: '🌾 Paddy / Rice (Dhan) — Kharif', value: 'rice' },
                { label: '🌽 Maize (Makka) — Kharif/Rabi', value: 'maize' },
                { label: '🟡 Mustard (Sarson) — Rabi', value: 'mustard' },
                { label: '🌾 Sugarcane (Ganna) — Annual', value: 'sugarcane' },
                { label: '🌱 Cotton (Kapas) — Kharif', value: 'cotton' },
                { label: '🟢 Chickpea (Chana) — Rabi', value: 'chickpea' },
                { label: '🟢 Soybean — Kharif', value: 'soybean' },
                { label: '🥔 Potato (Aloo) — Rabi', value: 'potato' },
                { label: '🧱 Khali Hai (Fallow Plot)', value: 'fallow' },
              ]}
              className={errors.crop ? 'border-rose-500/80 bg-rose-500/10' : ''}
            />
            {errors.crop && <p className="text-[11px] text-rose-400 font-medium">{errors.crop}</p>}
          </div>

          {/* FIELD 6: Nickname */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 block">
              6. Khet Ka Naam (Farm Nickname - Optional)
            </label>
            <Input
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="e.g. Purvi Khet or Tubewell Waala Khet"
            />
          </div>

          <div className="pt-2">
            <Button type="submit" disabled={submitting} size="lg" className="w-full font-bold">
              {submitting
                ? 'Khet Joda Jaa Raha Hai...'
                : mode === 'onboarding' || mode === 'welcome'
                ? 'AgriSense AI Platform Par Chalein ➔'
                : 'Naya Khet Jodein ➔'}
            </Button>
          </div>
        </GlassCard>

        {/* SIDE PREVIEW PANEL */}
        <div className="space-y-4">
          <GlassCard className="p-5 border-emerald-500/30 bg-emerald-950/10 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Live Soil Profile Preview</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3 bg-slate-900/70 rounded-xl border border-slate-700/60 space-y-1">
                <span className="text-agri-muted block">Regional Baseline ({selectedState || 'Punjab'})</span>
                <div className="text-sm font-bold text-slate-100">{regionBaseline.name}</div>
                <div className="text-[11px] text-emerald-300 font-medium">Soil: {regionBaseline.soilType}</div>
                <div className="text-[10px] text-slate-400 pt-1 border-t border-slate-800 flex justify-between">
                  <span>pH {regionBaseline.ph}</span>
                  <span>Moisture {regionBaseline.moisture}%</span>
                  <span>Fertility {regionBaseline.fertility}%</span>
                </div>
              </div>

              <div className="p-3 bg-slate-900/70 rounded-xl border border-slate-700/60 space-y-1">
                <span className="text-agri-muted block">Crop Nutrient Targets ({cropTarget.name})</span>
                <div className="text-[11px] font-semibold text-indigo-300">
                  N: {cropTarget.targetN} | P: {cropTarget.targetP} | K: {cropTarget.targetK} mg/kg
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </form>
  );
}
