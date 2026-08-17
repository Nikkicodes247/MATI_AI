import React from 'react';
import { Severity } from '../../../../shared/schemas';

interface StatusBadgeProps {
  severity: Severity;
  label?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ severity, label }) => {
  const map = {
    info: { color: 'bg-sky-500/20 text-sky-300 border-sky-500/40', defaultLabel: 'Jaankari (Info)' },
    success: { color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40', defaultLabel: 'Uttam (Optimal)' },
    warning: { color: 'bg-amber-500/20 text-amber-300 border-amber-500/40', defaultLabel: 'Chetavani (Warning)' },
    danger: { color: 'bg-rose-500/20 text-rose-300 border-rose-500/40', defaultLabel: 'Khatra (Critical)' },
  };

  const current = map[severity] || map.info;

  return (
    <span className={`px-2.5 py-0.5 text-xs font-medium rounded-md border ${current.color}`}>
      {label || current.defaultLabel}
    </span>
  );
};
