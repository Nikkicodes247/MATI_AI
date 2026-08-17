import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface SkeletonProps {
  className?: string;
  height?: string;
  width?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className, height, width }) => {
  return (
    <div
      style={{ height, width }}
      className={twMerge(
        clsx(
          'animate-pulse bg-slate-800/60 rounded-xl border border-slate-700/30',
          className
        )
      )}
    />
  );
};
