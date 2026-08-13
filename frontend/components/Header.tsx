'use client';

import React from 'react';
import { Bot, Shield, Terminal } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  title: string;
  description?: string;
}

export const Header: React.FC<HeaderProps> = ({ title, description }) => {
  const { user } = useAuth();

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30">
      <div>
        <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
          {title}
        </h1>
        {description && <p className="text-xs text-slate-400 font-medium">{description}</p>}
      </div>

      <div className="flex items-center gap-3">
        {/* Environment mode pill */}
        <div className="hidden sm:flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold px-2.5 py-1 rounded-full">
          <Terminal className="w-3.5 h-3.5" />
          <span>Dev Simulator Active</span>
        </div>

        {/* User Pill */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">
          <Shield className="w-3.5 h-3.5 text-indigo-400" />
          <span className="text-xs font-semibold text-slate-200">{user?.role || 'ADMIN'}</span>
        </div>
      </div>
    </header>
  );
};
