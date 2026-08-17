import React from 'react';
import { GlassCard } from '../ui/GlassCard';
import { StatusBadge } from '../ui/StatusBadge';
import { ConfidenceBar } from '../ui/ConfidenceBar';
import { ReasonList } from './ReasonList';
import { EvidenceList } from './EvidenceList';
import { Button } from '../ui/Button';
import { Recommendation } from '../../../../shared/schemas';
import { Droplet, Sprout, ShieldAlert, TrendingUp, RotateCw, AlertTriangle, Layers } from 'lucide-react';

interface RecommendationCardProps {
  rec: Recommendation;
  onAction?: (rec: Recommendation) => void;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({ rec, onAction }) => {
  const domainIcons: Record<string, any> = {
    irrigation: Droplet,
    nutrient: Layers,
    crop: Sprout,
    risk: ShieldAlert,
    market: TrendingUp,
    rotation: RotateCw,
    soil: AlertTriangle,
  };

  const Icon = domainIcons[rec.domain] || Sprout;

  return (
    <GlassCard className="p-5 space-y-4 border-indigo-500/30 hover:border-indigo-500/50 transition-all">
      {/* Header: Icon + Domain + Severity */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500/20 to-violet-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-300 shrink-0">
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100 leading-snug">{rec.what}</h3>
            <span className="text-[11px] text-agri-muted uppercase font-semibold tracking-wider">
              {rec.domain} Recommendation
            </span>
          </div>
        </div>
        <StatusBadge severity={rec.severity} />
      </div>

      {/* Why Reasons */}
      <ReasonList reasons={rec.why} />

      {/* Evidence Sources */}
      <EvidenceList evidence={rec.basedOn} />

      {/* Confidence */}
      <div className="pt-2 border-t border-indigo-500/15">
        <ConfidenceBar confidence={rec.confidence} />
      </div>

      {/* Action Button */}
      {rec.action && (
        <div className="pt-1">
          <Button
            size="sm"
            onClick={() => onAction && onAction(rec)}
            className="w-full sm:w-auto"
          >
            {rec.action.label}
          </Button>
        </div>
      )}
    </GlassCard>
  );
};
