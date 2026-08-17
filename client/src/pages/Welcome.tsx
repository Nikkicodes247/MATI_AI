import React from 'react';
import { PageShell } from '../components/layout/PageShell';
import { FarmForm } from '../components/farm/FarmForm';
import { Sprout, ShieldCheck } from 'lucide-react';

export default function Welcome() {
  return (
    <PageShell title="Swagat Hai (Welcome to AgriSense AI)">
      <div className="space-y-6 max-w-4xl mx-auto py-2">
        {/* WELCOME HEADER BANNER */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-900/50 via-slate-900/80 to-emerald-900/40 border border-indigo-500/30 space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-300">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-100">
                Swagat Hai AgriSense AI Mein!
              </h1>
              <p className="text-xs text-agri-muted">
                Precision Agriculture & Mandi Intelligence Platform for Indian Farmers
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 pt-2 text-xs text-emerald-400 font-medium">
            <ShieldCheck className="w-4 h-4" />
            <span>Instant Setup — No Password or Session Required. Free & Direct Access.</span>
          </div>
        </div>

        {/* REUSABLE FARM FORM COMPONENT (C1 - C6) */}
        <FarmForm mode="welcome" />
      </div>
    </PageShell>
  );
}
