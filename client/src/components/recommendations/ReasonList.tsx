import React from 'react';

interface ReasonListProps {
  reasons: string[];
}

export const ReasonList: React.FC<ReasonListProps> = ({ reasons }) => {
  if (!reasons || reasons.length === 0) return null;

  return (
    <div className="space-y-1 text-xs">
      <span className="font-bold text-indigo-300 uppercase tracking-wider text-[10px]">Kyun? (Why?)</span>
      <ul className="space-y-1 pl-4 list-disc text-slate-300">
        {reasons.map((r, i) => (
          <li key={i} className="leading-relaxed">{r}</li>
        ))}
      </ul>
    </div>
  );
};
