import React from 'react';
import { GlassCard } from './GlassCard';
import { Button } from './Button';
import { Chip } from './Chip';

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'AI se Mitti ki Smart Dekhbhal',
  description = 'Mitti ki dekhbhal shuru karne ke liye apna pehla khet jodein',
  actionLabel = '+ Khet Jodo',
  onAction,
}) => {
  return (
    <GlassCard className="p-8 text-center flex flex-col items-center justify-center space-y-6 max-w-xl mx-auto my-6">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500/20 to-violet-500/20 border border-indigo-500/30 flex items-center justify-center text-3xl">
        🌱
      </div>

      <div className="space-y-2">
        <h2 className="text-xl font-bold text-slate-100">{title}</h2>
        <p className="text-sm text-agri-muted max-w-md">{description}</p>
      </div>

      {onAction && (
        <Button onClick={onAction} size="lg" className="w-full sm:w-auto px-8">
          {actionLabel}
        </Button>
      )}

      <div className="pt-4 border-t border-indigo-500/15 w-full">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Chip label="IoT Sensors" color="indigo" size="sm" />
          <Chip label="AI Analysis" color="purple" size="sm" />
          <Chip label="Crop Advisor" color="green" size="sm" />
          <Chip label="NPK Monitor" color="blue" size="sm" />
        </div>
      </div>
    </GlassCard>
  );
};
