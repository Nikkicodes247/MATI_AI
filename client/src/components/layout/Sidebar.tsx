import React from 'react';
import { useLocation } from 'wouter';
import { usePrefs } from '../../store/prefs';
import { BrandLogo } from './BrandLogo';
import {
  Home,
  LayoutDashboard,
  Droplet,
  Sprout,
  ShoppingBag,
  Cpu,
  MessageSquareQuote,
  RotateCw,
  AlertTriangle,
  CloudSun,
  Bell,
  Settings,
  PlusCircle,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const [location, setLocation] = useLocation();
  const { prefs } = usePrefs();

  const farmId = prefs.activeFarmId || 'f_demo_punjab';

  const menuSections = [
    {
      title: 'Farms',
      items: [
        { label: 'Mere Khet (Farms)', icon: Home, route: '/' },
        { label: '+ Add Farm', icon: PlusCircle, route: '/farms/new' },
      ],
    },
    {
      title: 'Farm Intelligence',
      items: [
        { label: 'Dashboard', icon: LayoutDashboard, route: `/farm/${farmId}` },
        { label: 'Soil Intelligence', icon: Droplet, route: `/farm/${farmId}/soil` },
        { label: 'Crop Planner', icon: Sprout, route: `/farm/${farmId}/crops` },
        { label: 'Nutrients & Dosing', icon: Droplet, route: `/farm/${farmId}/nutrients` },
        { label: 'Smart Irrigation', icon: Droplet, route: `/farm/${farmId}/irrigation` },
        { label: 'Market Intelligence', icon: ShoppingBag, route: `/farm/${farmId}/market` },
        { label: 'IoT Devices', icon: Cpu, route: `/farm/${farmId}/sensors` },
        { label: 'AI Assistant', icon: MessageSquareQuote, route: `/farm/${farmId}/assistant` },
      ],
    },
    {
      title: 'Advisory & Climate (P1)',
      items: [
        { label: 'Crop Rotation', icon: RotateCw, route: `/farm/${farmId}/rotation` },
        { label: 'Pest & Disease Risk', icon: AlertTriangle, route: `/farm/${farmId}/risks` },
        { label: 'Climate Outlook', icon: CloudSun, route: `/farm/${farmId}/climate` },
      ],
    },
    {
      title: 'System',
      items: [
        { label: 'Alerts', icon: Bell, route: '/alerts' },
        { label: 'Settings', icon: Settings, route: '/settings' },
      ],
    },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 fixed top-0 bottom-0 left-0 bg-[#0c0d21] border-r border-indigo-500/15 z-30 p-4 space-y-6 overflow-y-auto">
      <div className="pt-2 px-2">
        <BrandLogo size="md" />
      </div>

      <nav className="flex-1 space-y-6">
        {menuSections.map((sec, idx) => (
          <div key={idx} className="space-y-1.5">
            <h4 className="px-3 text-[11px] font-bold text-indigo-400/80 uppercase tracking-wider">
              {sec.title}
            </h4>
            {sec.items.map((item) => {
              const Icon = item.icon;
              const active = location === item.route;
              return (
                <button
                  key={item.route}
                  onClick={() => setLocation(item.route)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                    active
                      ? 'bg-indigo-600/25 border border-indigo-500/40 text-indigo-200 font-semibold shadow-md shadow-indigo-500/10'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-indigo-400' : 'text-slate-500'}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
};
