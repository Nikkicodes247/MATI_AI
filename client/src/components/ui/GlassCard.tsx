import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  gradientBorder?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className,
  gradientBorder = false,
  ...props
}) => {
  return (
    <div
      className={twMerge(
        clsx(
          'glass-card p-4 sm:p-5 text-slate-100 transition-all duration-200',
          gradientBorder && 'border-indigo-500/40 shadow-lg shadow-indigo-500/10',
          className
        )
      )}
      {...props}
    >
      {children}
    </div>
  );
};
