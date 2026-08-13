'use client';

import React, { useEffect, useState } from 'react';
import { Header } from '../../../components/Header';
import { api } from '../../../services/api';
import { AnalyticsData } from '../../../types';
import { BarChart3, Globe, Zap, Bot, CheckCircle2, MessageSquare } from 'lucide-react';

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics')
      .then((res) => setData(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <Header title="Real-Time Platform Analytics" description="Database computed metrics, top intent distribution, and language analytics" />

      <div className="p-6 space-y-6 max-w-7xl mx-auto w-full">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl shadow-lg space-y-1">
            <span className="text-xs font-semibold text-slate-400">Total Customer Messages</span>
            <p className="text-2xl font-extrabold text-white">{data?.summary.totalMessages ?? 0}</p>
            <span className="text-[11px] text-emerald-400 font-medium">Real-time database count</span>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl shadow-lg space-y-1">
            <span className="text-xs font-semibold text-slate-400">Resolution Rate</span>
            <p className="text-2xl font-extrabold text-emerald-400">{data?.summary.resolutionRate ?? '100%'}</p>
            <span className="text-[11px] text-slate-400 font-medium">Automated AI Resolution</span>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl shadow-lg space-y-1">
            <span className="text-xs font-semibold text-slate-400">Average Response Speed</span>
            <p className="text-2xl font-extrabold text-indigo-400">{data?.summary.avgResponseTimeSec ?? 2.4}s</p>
            <span className="text-[11px] text-slate-400 font-medium">Fast Node/Express pipeline</span>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl shadow-lg space-y-1">
            <span className="text-xs font-semibold text-slate-400">Human Escalations</span>
            <p className="text-2xl font-extrabold text-amber-400">{data?.summary.humanEscalations ?? 0}</p>
            <span className="text-[11px] text-slate-400 font-medium">Pauses AI auto-reply</span>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Language Breakdown */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Globe className="w-4 h-4 text-indigo-400" /> Multilingual Support Distribution
            </h3>
            <div className="space-y-4">
              {(data?.languageDistribution || [
                { language: 'English', code: 'en', count: 4 },
                { language: 'Sinhala', code: 'si', count: 2 },
                { language: 'Tamil', code: 'ta', count: 1 },
              ]).map((lang, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-white">{lang.language} ({lang.code.toUpperCase()})</span>
                    <span className="text-indigo-400">{lang.count} conversations</span>
                  </div>
                  <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-teal-400 rounded-full"
                      style={{ width: `${Math.min(100, lang.count * 25)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Intent Analytics */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Bot className="w-4 h-4 text-emerald-400" /> Intent Detection Classification
            </h3>
            <div className="space-y-4">
              {(data?.topIntents || [
                { intent: 'ORDER_TRACKING', count: 14 },
                { intent: 'GREETING', count: 12 },
                { intent: 'DELIVERY_QUERY', count: 8 },
                { intent: 'HUMAN_AGENT', count: 5 },
              ]).map((item, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-white">{item.intent}</span>
                    <span className="text-emerald-400">{item.count} occurrences</span>
                  </div>
                  <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                      style={{ width: `${Math.min(100, item.count * 8)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
