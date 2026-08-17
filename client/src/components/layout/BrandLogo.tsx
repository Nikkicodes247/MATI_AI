import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md' }) => {
  const containerSizeMap = {
    sm: 'gap-2',
    md: 'gap-2.5',
    lg: 'gap-3.5',
  };

  const logoImgSizeMap = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  const textSizeMap = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-3xl',
  };

  return (
    <div className={`font-extrabold flex items-center ${containerSizeMap[size]} tracking-tight select-none`}>
      {/* MATiAi Shield Sprout Logo Image */}
      <div className={`relative ${logoImgSizeMap[size]} rounded-xl overflow-hidden shadow-md shadow-emerald-500/25 border border-emerald-400/40 bg-slate-900 group`}>
        <img
          src="/logo.jpg"
          alt="MATiAi Logo"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-xl pointer-events-none" />
      </div>

      {/* MATiAi Brand Typography */}
      <div className={`flex items-baseline ${textSizeMap[size]}`}>
        <span className="text-slate-100 font-black tracking-tight">MATi</span>
        <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-400 bg-clip-text text-transparent font-black">
          Ai
        </span>
      </div>
    </div>
  );
};
