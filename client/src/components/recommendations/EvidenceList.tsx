import React from 'react';
import { Evidence } from '../../../../shared/schemas';

interface EvidenceListProps {
  evidence: Evidence[];
}

export const EvidenceList: React.FC<EvidenceListProps> = ({ evidence }) => {
  if (!evidence || evidence.length === 0) return null;

  return (
    <div className="space-y-1.5 text-xs">
      <span className="font-bold text-indigo-300 uppercase tracking-wider text-[10px]">Kis Data Se? (Evidence)</span>
      <div className="flex flex-wrap gap-2">
        {evidence.map((e, idx) => {
          const valStr = String(e.value);
          const unitStr = e.unit ? String(e.unit).trim() : '';
          const alreadyHasUnit = unitStr && valStr.toLowerCase().includes(unitStr.toLowerCase());
          const displayStr = alreadyHasUnit ? valStr : unitStr ? `${valStr} ${unitStr}` : valStr;

          return (
            <div
              key={idx}
              className="px-2.5 py-1 bg-slate-900/60 border border-indigo-500/20 rounded-lg text-[11px] text-slate-300 flex items-center gap-1.5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
              <span className="font-semibold text-slate-200">{e.label}:</span>
              <span>{displayStr}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
