import React from 'react';
import { PageShell } from '../components/layout/PageShell';
import { FarmForm } from '../components/farm/FarmForm';

export default function AddFarm() {
  return (
    <PageShell title="Naya Khet Jodo">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Naya Khet Jodo (Add Farm Plot)</h1>
          <p className="text-xs text-agri-muted">
            Apne naye khet ki jankari bhrein taaki AgriSense AI live baseline aur telemetry telemetry seed kar sake
          </p>
        </div>

        {/* REUSABLE FARM FORM COMPONENT (C4) */}
        <FarmForm mode="new" />
      </div>
    </PageShell>
  );
}
