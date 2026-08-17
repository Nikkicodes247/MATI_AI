import React from 'react';

interface ConfidenceBarProps {
  confidence: number; // 0 to 1
  label?: string;
}

export const ConfidenceBar: React.FC<ConfidenceBarProps> = ({
  confidence,
  label = 'Bharosa (Confidence)',
}) => {
  const percentage = Math.round(Math.min(1, Math.max(0, confidence)) * 100);

  return (
    <div className="flex items-center gap-3 text-xs w-full">
      <span className="text-agri-muted font-medium shrink-0">{label}:</span>
      <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="font-semibold text-slate-200 shrink-0">{percentage}%</span>
    </div>
  );
};
