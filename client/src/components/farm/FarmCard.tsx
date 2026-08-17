import React from 'react';
import { GlassCard } from '../ui/GlassCard';
import { Chip } from '../ui/Chip';
import { HealthRing } from './HealthRing';
import { Trash2, ChevronRight, AlertCircle } from 'lucide-react';

export interface FarmData {
  id: string;
  nickname: string;
  khasra: string;
  regionKey: string;
  regionName: string;
  soilType: string;
  areaHa: number;
  areaUnitPref: string;
  healthScore: number;
  alertCount: number;
}

interface FarmCardProps {
  farm: FarmData;
  onSelect: (id: string) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  isSelected?: boolean;
}

export const FarmCard: React.FC<FarmCardProps> = ({
  farm,
  onSelect,
  onDelete,
  isSelected = false,
}) => {
  return (
    <GlassCard
      onClick={() => onSelect(farm.id)}
      gradientBorder={isSelected}
      className="cursor-pointer hover:border-indigo-500/50 hover:bg-slate-900/80 transition-all flex flex-col justify-between space-y-4 group"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-100 group-hover:text-indigo-300 transition-colors">
              {farm.nickname}
            </h3>
            {isSelected && (
              <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-full bg-indigo-500/30 text-indigo-300 border border-indigo-500/40">
                Active
              </span>
            )}
          </div>
          <p className="text-xs text-agri-muted">
            {farm.regionName} · {farm.soilType}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Chip label={`Khasra #${farm.khasra}`} color="purple" size="sm" />
            <Chip label={`${farm.areaHa} ha`} color="indigo" size="sm" />
            {farm.alertCount > 0 && (
              <Chip
                label={`${farm.alertCount} alert`}
                icon={<AlertCircle className="w-3 h-3 text-rose-400" />}
                color="red"
                size="sm"
              />
            )}
          </div>
        </div>

        <HealthRing score={farm.healthScore} size="sm" />
      </div>

      <div className="pt-3 border-t border-indigo-500/15 flex items-center justify-between text-xs text-slate-400">
        <button
          onClick={(e) => onDelete(farm.id, e)}
          className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors flex items-center gap-1"
          title="Delete Farm"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Hatao</span>
        </button>
        <span className="flex items-center gap-1 font-medium text-indigo-400 group-hover:translate-x-1 transition-transform">
          <span>Khet Dekhein</span>
          <ChevronRight className="w-4 h-4" />
        </span>
      </div>
    </GlassCard>
  );
};
