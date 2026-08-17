import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  className,
  disabled,
  ...props
}) => {
  const variantMap = {
    primary:
      'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/25 hover:from-indigo-600 hover:to-violet-700 active:scale-[0.98]',
    secondary:
      'bg-slate-800/80 text-slate-100 border border-indigo-500/30 hover:bg-slate-700/80 active:scale-[0.98]',
    outline:
      'border border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/10 active:scale-[0.98]',
    danger:
      'bg-rose-600 text-white hover:bg-rose-700 shadow-md shadow-rose-600/25 active:scale-[0.98]',
    ghost: 'text-slate-300 hover:bg-slate-800/50 hover:text-white',
  };

  const sizeMap = {
    sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
    md: 'px-4 py-2 text-sm rounded-xl gap-2 font-medium',
    lg: 'px-6 py-3 text-base rounded-xl gap-2.5 font-semibold',
  };

  return (
    <button
      disabled={disabled}
      className={twMerge(
        clsx(
          'inline-flex items-center justify-center transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-[#0b0c1b]',
          variantMap[variant],
          sizeMap[size],
          disabled && 'opacity-50 cursor-not-allowed active:scale-100 hover:from-indigo-500 hover:to-violet-600',
          className
        )
      )}
      {...props}
    >
      {icon && <span className="inline-flex">{icon}</span>}
      {children}
    </button>
  );
};
