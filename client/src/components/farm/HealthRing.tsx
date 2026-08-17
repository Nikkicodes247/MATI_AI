import React from 'react';

interface HealthRingProps {
  score: number; // 0-100
  size?: 'sm' | 'md' | 'lg';
}

export const HealthRing: React.FC<HealthRingProps> = ({ score, size = 'md' }) => {
  const clampScore = Math.min(100, Math.max(0, score));

  const getColor = (s: number) => {
    if (s >= 75) return '#34d399'; // Emerald
    if (s >= 55) return '#818cf8'; // Indigo
    if (s >= 35) return '#fbbf24'; // Amber
    return '#f87171'; // Red
  };

  const getVerdict = (s: number) => {
    if (s >= 75) return 'Uttam (Excellent)';
    if (s >= 55) return 'Achha (Good)';
    if (s >= 35) return 'Madhyam (Moderate)';
    return 'Kharab (Poor)';
  };

  const strokeColor = getColor(clampScore);

  const dimMap = {
    sm: { box: 56, stroke: 5, font: 'text-xs font-bold' },
    md: { box: 80, stroke: 7, font: 'text-lg font-bold' },
    lg: { box: 120, stroke: 9, font: 'text-3xl font-extrabold' },
  };

  const d = dimMap[size];
  const radius = (d.box - d.stroke * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampScore / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative inline-flex items-center justify-center" style={{ width: d.box, height: d.box }}>
        <svg width={d.box} height={d.box} className="transform -rotate-90">
          <circle
            cx={d.box / 2}
            cy={d.box / 2}
            r={radius}
            stroke="rgba(99, 102, 241, 0.15)"
            strokeWidth={d.stroke}
            fill="transparent"
          />
          <circle
            cx={d.box / 2}
            cy={d.box / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={d.stroke}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <span className={`absolute ${d.font} text-slate-100`}>{clampScore}</span>
      </div>
      {size !== 'sm' && (
        <span className="text-xs font-medium text-slate-300">{getVerdict(clampScore)}</span>
      )}
    </div>
  );
};
