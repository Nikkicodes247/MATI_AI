import React, { useState } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { Chip } from '../ui/Chip';
import { Button } from '../ui/Button';
import {
  CheckCircle2,
  Clock,
  Droplets,
  Layers,
  ShieldAlert,
  Calendar,
  Sparkles,
  TrendingUp,
  CheckCircle,
} from 'lucide-react';

interface DailyTask {
  id: string;
  category: 'irrigation' | 'fertilizer' | 'pest' | 'general';
  title: string;
  titleHi: string;
  description: string;
  scheduleWindow: string;
  metricDetail?: string;
  isDone: boolean;
}

interface DailyCropTaskTrackerProps {
  farmId: string;
  cropName: string;
  cropStage: string;
  areaHa: number;
  moistureVal: number;
  onIrrigationDone?: () => void;
  onFertilizerDone?: () => void;
}

export const DailyCropTaskTracker: React.FC<DailyCropTaskTrackerProps> = ({
  farmId,
  cropName,
  cropStage,
  areaHa,
  moistureVal,
  onIrrigationDone,
  onFertilizerDone,
}) => {
  const [tasks, setTasks] = useState<DailyTask[]>([
    {
      id: 'task-irrigation',
      category: 'irrigation',
      title: `Smart Irrigation Run (Day 1 Session)`,
      titleHi: `सिंचाई: 3.0 घंटे ट्यूब-वेल रन (11.3 mm पानी)`,
      description: `Soil moisture level is ${moistureVal}% (target 65%). Run 5 HP tube-well for 3.0 hours to deliver 11.3 mm water depth on ${areaHa} ha plot.`,
      scheduleWindow: '05:00 AM - 08:00 AM',
      metricDetail: '3.0 Pump Hours (12,400 Litres)',
      isDone: false,
    },
    {
      id: 'task-fertilizer',
      category: 'fertilizer',
      title: `Nitrogen Top Dressing (Urea Application)`,
      titleHi: `खाद: 85.7 kg यूरिया छिड़काव`,
      description: `Nitrogen deficit detected (58 mg/kg vs 80 mg/kg target). Apply 85.7 kg Urea (107 g/m²) across the ${areaHa} ha plot before morning irrigation.`,
      scheduleWindow: 'Morning Before Irrigation',
      metricDetail: '85.7 kg Urea (107 g/m²)',
      isDone: false,
    },
    {
      id: 'task-pest',
      category: 'pest',
      title: `Yellow Rust & Weed Scouting`,
      titleHi: `कीट जांच: पीले रतुआ और खरपतवार की निगरानी`,
      description: `High humidity window met for 3 days at tillering stage. Inspect lower leaves for yellow powdery spots and broadleaf weeds.`,
      scheduleWindow: 'Evening Inspection (04:00 - 06:00 PM)',
      metricDetail: 'Tillering Stage Patrol',
      isDone: false,
    },
  ]);

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const nextState = !t.isDone;
          if (nextState) {
            if (t.category === 'irrigation' && onIrrigationDone) onIrrigationDone();
            if (t.category === 'fertilizer' && onFertilizerDone) onFertilizerDone();
          }
          return { ...t, isDone: nextState };
        }
        return t;
      })
    );
  };

  const completedCount = tasks.filter((t) => t.isDone).length;
  const progressPct = Math.round((completedCount / tasks.length) * 100);

  // 7-Day Crop Milestone Schedule
  const cropMilestones = [
    { day: 'Day 1-10', stage: 'Sowing & Germination', task: 'Basal Dose: Single Super Phosphate (SSP) & MOP', status: 'completed' },
    { day: 'Day 15-22', stage: 'Crown Root Initiation (CRI)', task: '1st Irrigation + Nitrogen Split Dose #1', status: 'completed' },
    { day: 'Day 25-45', stage: 'Tillering Stage (Active)', task: '2nd Irrigation (6 Sessions) + Urea Top Dressing (85.7 kg)', status: 'current' },
    { day: 'Day 50-65', stage: 'Jointing & Stem Elongation', task: 'Micronutrient Zinc Sulphate Spray (0.5%)', status: 'upcoming' },
    { day: 'Day 70-85', stage: 'Flowering & Boot Stage', task: '3rd Critical Irrigation + Fungicide Check', status: 'upcoming' },
    { day: 'Day 90-110', stage: 'Grain Filling & Maturity', task: 'Pre-harvest Water Cessation & Yield Estimation', status: 'upcoming' },
  ];

  return (
    <div className="space-y-6">
      {/* SECTION 1: TODAY'S EVERYDAY TASK TRACKER BANNER */}
      <GlassCard className="p-6 border-indigo-500/30 bg-gradient-to-br from-slate-900/90 via-indigo-950/40 to-slate-900/90 space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <h2 className="text-lg font-extrabold text-slate-100">
                Aaj Ka Daily Crop Tracker (Today's Tasks)
              </h2>
            </div>
            <p className="text-xs text-agri-muted mt-0.5">
              Live automated everyday schedule for <strong className="text-indigo-300">{cropName}</strong> at {cropStage} stage ({areaHa} ha)
            </p>
          </div>

          {/* Progress Ring / Percentage Badge */}
          <div className="flex items-center gap-3 p-2.5 bg-slate-900/80 rounded-2xl border border-indigo-500/20">
            <div className="text-right">
              <div className="text-xs text-agri-muted font-medium">Daily Progress</div>
              <div className="text-lg font-black text-emerald-400">
                {completedCount} / {tasks.length} Done ({progressPct}%)
              </div>
            </div>
            <div className="w-10 h-10 rounded-full border-4 border-emerald-500/20 border-t-emerald-400 flex items-center justify-center text-xs font-bold text-emerald-300">
              {progressPct}%
            </div>
          </div>
        </div>

        {/* TASK CARDS LIST */}
        <div className="space-y-3">
          {tasks.map((task) => {
            const isIrrigation = task.category === 'irrigation';
            const isFertilizer = task.category === 'fertilizer';

            return (
              <div
                key={task.id}
                className={`p-4 rounded-2xl border transition-all space-y-3 ${
                  task.isDone
                    ? 'bg-emerald-500/10 border-emerald-500/40 opacity-90'
                    : isIrrigation
                    ? 'bg-sky-950/30 border-sky-500/30'
                    : isFertilizer
                    ? 'bg-purple-950/30 border-purple-500/30'
                    : 'bg-amber-950/30 border-amber-500/30'
                }`}
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2.5 rounded-xl text-lg shrink-0 ${
                        task.isDone
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : isIrrigation
                          ? 'bg-sky-500/20 text-sky-300'
                          : isFertilizer
                          ? 'bg-purple-500/20 text-purple-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {isIrrigation ? <Droplets className="w-5 h-5" /> : isFertilizer ? <Layers className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-100">{task.titleHi}</h3>
                        {task.isDone ? (
                          <Chip label="Kiya Gaya ✓ (Completed)" color="green" size="sm" />
                        ) : (
                          <Chip label="Pending Today" color="amber" size="sm" />
                        )}
                      </div>
                      <p className="text-xs text-slate-300">{task.description}</p>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant={task.isDone ? 'outline' : 'primary'}
                    onClick={() => toggleTask(task.id)}
                    icon={<CheckCircle2 className="w-4 h-4" />}
                    className="w-full sm:w-auto shrink-0"
                  >
                    {task.isDone ? 'Mark Pending' : isIrrigation ? 'Paani Diya (Done ✓)' : isFertilizer ? 'Khaad Dala (Done ✓)' : 'Check Kiya (Done ✓)'}
                  </Button>
                </div>

                <div className="flex flex-wrap items-center justify-between text-[11px] pt-2 border-t border-white/10 text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Time Window: <strong className="text-slate-200">{task.scheduleWindow}</strong></span>
                  </div>
                  {task.metricDetail && (
                    <div className="font-semibold text-indigo-300">
                      Requirement: {task.metricDetail}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* SECTION 2: CROP STAGE DAY-BY-DAY GROWTH SCHEDULE TIMELINE */}
      <GlassCard className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="text-sm font-bold text-slate-100">
                {cropName} Crop Lifecycle & Advisory Schedule
              </h3>
              <p className="text-[11px] text-agri-muted">
                Everyday stage milestones derived from ICAR / PAU agricultural guidelines
              </p>
            </div>
          </div>
          <Chip label={`Stage: ${cropStage}`} color="indigo" size="sm" />
        </div>

        <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-indigo-500/30">
          {cropMilestones.map((m, idx) => (
            <div key={idx} className="relative flex items-start justify-between gap-4 group">
              {/* Timeline Dot */}
              <div
                className={`absolute -left-6 top-1 w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                  m.status === 'completed'
                    ? 'bg-emerald-500 border-emerald-400 text-white'
                    : m.status === 'current'
                    ? 'bg-indigo-500 border-indigo-400 animate-ping'
                    : 'bg-slate-900 border-slate-600'
                }`}
              />

              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-200">{m.day}: {m.stage}</span>
                  {m.status === 'current' && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-300 font-bold border border-indigo-500/40">
                      Active Now (Abhi Ka Stage)
                    </span>
                  )}
                  {m.status === 'completed' && (
                    <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-0.5">
                      <CheckCircle className="w-3 h-3" /> Done
                    </span>
                  )}
                </div>
                <p className="text-xs text-agri-muted">{m.task}</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};
