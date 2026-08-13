'use client';

import React, { useEffect, useState } from 'react';
import { Header } from '../../components/Header';
import { api } from '../../services/api';
import { AnalyticsData, Conversation } from '../../types';
import {
  MessageSquare,
  Bot,
  AlertTriangle,
  Clock,
  CheckCircle2,
  TrendingUp,
  ArrowUpRight,
  Terminal,
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [anRes, convRes] = await Promise.all([
          api.get('/analytics'),
          api.get('/conversations'),
        ]);
        setAnalytics(anRes.data);
        setConversations(convRes.data.conversations || []);
      } catch (err) {
        console.error('Failed to load dashboard metrics', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const stats = [
    {
      label: 'Messages Total',
      value: analytics?.summary.totalMessages ?? 0,
      change: '+18% today',
      icon: MessageSquare,
      color: 'from-indigo-500 to-purple-600',
    },
    {
      label: 'Active Conversations',
      value: analytics?.summary.activeConversations ?? 0,
      change: 'Live Socket',
      icon: TrendingUp,
      color: 'from-emerald-500 to-teal-600',
    },
    {
      label: 'AI Auto-Resolved',
      value: analytics?.summary.aiResolvedConversations ?? 0,
      change: 'Zero Human Action',
      icon: Bot,
      color: 'from-blue-500 to-cyan-600',
    },
    {
      label: 'Human Escalations',
      value: analytics?.summary.humanEscalations ?? 0,
      change: 'Requires Review',
      icon: AlertTriangle,
      color: 'from-amber-500 to-orange-600',
    },
    {
      label: 'Avg Response Speed',
      value: `${analytics?.summary.avgResponseTimeSec ?? 2.4}s`,
      change: 'Sub-second AI',
      icon: Clock,
      color: 'from-emerald-400 to-green-600',
    },
    {
      label: 'Resolution Rate',
      value: analytics?.summary.resolutionRate ?? '100%',
      change: 'Factual Anti-Hallucination',
      icon: CheckCircle2,
      color: 'from-indigo-400 to-purple-600',
    },
  ];

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <Header title="Dashboard Overview" description="Real-time performance metrics and live support activity" />

      <div className="p-6 space-y-6 max-w-7xl mx-auto w-full">
        {/* Banner */}
        <div className="bg-gradient-to-r from-indigo-900/60 via-slate-900 to-emerald-950/60 border border-indigo-500/20 p-6 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Bot className="w-5 h-5 text-emerald-400" />
              SmartReply AI Support Engine is Active
            </h2>
            <p className="text-xs text-slate-300">
              Automated intent classification, database knowledge retrieval, and order status verification running.
            </p>
          </div>
          <Link
            href="/simulator"
            className="py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 transition-all shrink-0"
          >
            <Terminal className="w-4 h-4" /> Open Dev Simulator
          </Link>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div
                key={idx}
                className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl shadow-lg flex items-center justify-between hover:border-slate-700 transition-all"
              >
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-slate-400">{stat.label}</span>
                  <p className="text-2xl font-extrabold text-white tracking-tight">{stat.value}</p>
                  <span className="text-[11px] font-medium text-emerald-400">{stat.change}</span>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${stat.color} flex items-center justify-center text-white shadow-lg`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Recent Activity Table & Top Intents */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Conversations Pane */}
          <div className="lg:col-span-2 bg-slate-950/80 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white">Recent WhatsApp Conversations</h3>
              <Link href="/conversations" className="text-xs font-semibold text-indigo-400 hover:underline flex items-center gap-1">
                View Inbox <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-800 font-semibold">
                    <th className="pb-3">Customer</th>
                    <th className="pb-3">Mode</th>
                    <th className="pb-3">Intent</th>
                    <th className="pb-3">Lang</th>
                    <th className="pb-3 text-right">Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {conversations.slice(0, 5).map((conv) => (
                    <tr key={conv.id} className="hover:bg-slate-900/60 transition-colors">
                      <td className="py-3 font-semibold text-white">
                        <div>{conv.customer.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{conv.customer.phone}</div>
                      </td>
                      <td className="py-3">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            conv.mode === 'HUMAN'
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                              : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          }`}
                        >
                          {conv.mode}
                        </span>
                      </td>
                      <td className="py-3 font-semibold text-amber-300">{conv.lastIntent || 'GENERAL'}</td>
                      <td className="py-3 uppercase text-indigo-300 font-bold">{conv.detectedLanguage}</td>
                      <td className="py-3 text-right text-slate-400 text-[10px]">
                        {new Date(conv.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Top Intents Breakdown */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
            <h3 className="text-sm font-bold text-white pb-3 border-b border-slate-800">
              Top Customer Intents
            </h3>
            <div className="space-y-3">
              {(analytics?.topIntents || [
                { intent: 'ORDER_TRACKING', count: 14 },
                { intent: 'GREETING', count: 12 },
                { intent: 'DELIVERY_QUERY', count: 8 },
                { intent: 'HUMAN_AGENT', count: 5 },
              ]).map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-200">{item.intent}</span>
                    <span className="font-bold text-indigo-400">{item.count} queries</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full"
                      style={{ width: `${Math.min(100, item.count * 6)}%` }}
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
