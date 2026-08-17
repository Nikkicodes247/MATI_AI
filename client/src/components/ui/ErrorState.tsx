import React from 'react';
import { GlassCard } from './GlassCard';
import { Button } from './Button';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Kuchh galat ho gaya',
  message = 'Data load nahi ho paya. Kripya punah prayas karein.',
  onRetry,
}) => {
  return (
    <GlassCard className="p-6 text-center space-y-4 max-w-md mx-auto my-6 border-rose-500/30">
      <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto text-2xl">
        ⚠️
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-semibold text-slate-100">{title}</h3>
        <p className="text-xs text-agri-muted">{message}</p>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Punah Prayas (Retry)
        </Button>
      )}
    </GlassCard>
  );
};
