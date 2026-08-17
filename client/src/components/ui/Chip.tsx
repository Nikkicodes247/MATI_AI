import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface ChipProps {
  label: string;
  icon?: React.ReactNode;
  color?: 'indigo' | 'green' | 'amber' | 'red' | 'blue' | 'purple' | 'slate';
  size?: 'sm' | 'md';
  className?: string;
  onClick?: () => void;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  icon,
  color = 'indigo',
  size = 'md',
  className,
  onClick,
}) => {
  const colorMap = {
    indigo: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
    green: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    amber: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    red: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    blue: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
    purple: 'bg-purple-500/20 text-purple-300 border-purple-300',
    slate: 'bg-slate-700/40 text-slate-300 border-slate-600/40',
  };

  const sizeMap = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-3 py-1 text-sm gap-1.5',
  };

  return (
    <span
      onClick={onClick}
      className={twMerge(
        clsx(
          'inline-flex items-center font-medium rounded-full border backdrop-blur-md transition-colors',
          colorMap[color],
          sizeMap[size],
          onClick && 'cursor-pointer hover:opacity-80',
          className
        )
      )}
    >
      {icon && <span className="inline-flex">{icon}</span>}
      <span>{label}</span>
    </span>
  );
};
