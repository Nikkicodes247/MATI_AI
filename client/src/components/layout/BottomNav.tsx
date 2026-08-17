import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { usePrefs } from '../../store/prefs';
import { Home, Droplet, Sprout, ShoppingBag, Menu, X, Cpu, MessageSquareQuote, RotateCw, AlertTriangle, CloudSun, Settings, Bell } from 'lucide-react';

export const BottomNav: React.FC = () => {
  const [location, setLocation] = useLocation();
  const { prefs } = usePrefs();
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const farmId = prefs.activeFarmId || 'f_demo_punjab';

  const navItems = [
    { label: 'Khet', icon: Home, route: '/' },
    { label: 'Mitti', icon: Droplet, route: `/farm/${farmId}/soil` },
    { label: 'Salah', icon: Sprout, route: `/farm/${farmId}` }, // Dashboard triage
    { label: 'Bazaar', icon: ShoppingBag, route: `/farm/${farmId}/market` },
  ];

  const moreItems = [
    { label: 'Crop Planner', icon: Sprout, route: `/farm/${farmId}/crops` },
    { label: 'Nutrients & Dosing', icon: Droplet, route: `/farm/${farmId}/nutrients` },
    { label: 'Smart Irrigation', icon: Droplet, route: `/farm/${farmId}/irrigation` },
    { label: 'IoT Devices', icon: Cpu, route: `/farm/${farmId}/sensors` },
    { label: 'AI Assistant', icon: MessageSquareQuote, route: `/farm/${farmId}/assistant` },
    { label: 'Crop Rotation', icon: RotateCw, route: `/farm/${farmId}/rotation` },
    { label: 'Pest & Disease', icon: AlertTriangle, route: `/farm/${farmId}/risks` },
    { label: 'Climate', icon: CloudSun, route: `/farm/${farmId}/climate` },
    { label: 'Alerts', icon: Bell, route: '/alerts' },
    { label: 'Settings', icon: Settings, route: '/settings' },
  ];

  const isActive = (route: string) => {
    if (route === '/') return location === '/' || location.startsWith('/farms');
    return location === route;
  };

  return (
    <>
      {/* More Sheet Backdrop */}
      {isMoreOpen && (
        <div
          onClick={() => setIsMoreOpen(false)}
          className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity"
        />
      )}

      {/* More Sheet */}
      {isMoreOpen && (
        <div className="md:hidden fixed bottom-16 left-0 right-0 bg-[#12132a] border-t border-indigo-500/20 rounded-t-2xl p-5 z-50 shadow-2xl max-h-[70vh] overflow-y-auto space-y-4 animate-in slide-in-from-bottom">
          <div className="flex items-center justify-between pb-2 border-b border-indigo-500/15">
            <h3 className="text-sm font-bold text-indigo-300 uppercase tracking-wider">All Features</h3>
            <button onClick={() => setIsMoreOpen(false)} className="text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {moreItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.route);
              return (
                <button
                  key={item.route}
                  onClick={() => {
                    setLocation(item.route);
                    setIsMoreOpen(false);
                  }}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-xs font-medium text-left transition-all ${
                    active
                      ? 'bg-indigo-500/20 border-indigo-400 text-indigo-200'
                      : 'bg-slate-900/60 border-indigo-500/10 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#0b0c1b]/90 backdrop-blur-xl border-t border-indigo-500/15 z-40 px-2 flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.route);
          return (
            <button
              key={item.route}
              onClick={() => setLocation(item.route)}
              className={`flex flex-col items-center justify-center w-16 py-1 gap-1 transition-all ${
                active ? 'text-indigo-400 font-bold scale-105' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-medium leading-none">{item.label}</span>
            </button>
          );
        })}

        <button
          onClick={() => setIsMoreOpen(!isMoreOpen)}
          className={`flex flex-col items-center justify-center w-16 py-1 gap-1 transition-all ${
            isMoreOpen ? 'text-indigo-400 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Menu className="w-5 h-5" />
          <span className="text-[11px] font-medium leading-none">More</span>
        </button>
      </nav>
    </>
  );
};
