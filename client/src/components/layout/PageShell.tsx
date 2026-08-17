import React from 'react';
import { AppHeader } from './AppHeader';
import { BottomNav } from './BottomNav';
import { Sidebar } from './Sidebar';

interface PageShellProps {
  children: React.ReactNode;
  title?: string;
  showBack?: boolean;
}

export const PageShell: React.FC<PageShellProps> = ({ children, title, showBack }) => {
  return (
    <div className="min-h-screen bg-[#0b0c1b] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        <AppHeader title={title} showBack={showBack} />
        <main className="flex-1 pt-16 pb-24 md:pb-8 px-4 sm:px-6 max-w-5xl w-full mx-auto space-y-6">
          {children}
        </main>
        <BottomNav />
      </div>
    </div>
  );
};
