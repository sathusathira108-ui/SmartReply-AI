'use client';

import React, { useEffect, useState } from 'react';
import { Header } from '../../../components/Header';
import { api } from '../../../services/api';
import { ShieldCheck, Bot, PhoneCall, Sliders, Database, RefreshCw, Zap } from 'lucide-react';

interface StatusDetail {
  status: 'CONNECTED' | 'CONFIGURED' | 'CONFIGURED_NOT_VERIFIED' | 'NOT_CONFIGURED' | 'ERROR';
}

interface IntegrationStatus {
  database: StatusDetail;
  groq: StatusDetail;
  whatsapp: StatusDetail;
  socket: StatusDetail;
}

export default function SettingsPage() {
  const [status, setStatus] = useState<IntegrationStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/settings/integration-status');
      setStatus(res.data);
    } catch (err) {
      setError('Failed to fetch integration status from backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const getStatusBadgeClass = (statusStr: string) => {
    switch (statusStr) {
      case 'CONNECTED':
      case 'CONFIGURED':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30';
      case 'CONFIGURED_NOT_VERIFIED':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/30';
      case 'NOT_CONFIGURED':
        return 'bg-slate-800 text-slate-400 border border-slate-700';
      case 'ERROR':
      default:
        return 'bg-rose-500/10 text-rose-400 border border-rose-500/30';
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <Header title="Platform Settings & Configuration" description="Environment status, API security, and integration metrics" />

      <div className="p-6 space-y-6 max-w-4xl mx-auto w-full">
        {/* Security Alert Banner */}
        <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl flex items-start gap-4">
          <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <h3 className="font-bold text-white text-sm">Strict Zero-Trust Security Enforced</h3>
            <p className="text-slate-300">
              API secrets, Meta WhatsApp permanent tokens, JWT secret keys, and database credentials are stored strictly inside server environment variables. Secrets are masked and never transmitted to the browser client.
            </p>
          </div>
        </div>

        {/* Integration Status Cards */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">System Integration Status</h3>
            <button
              onClick={fetchStatus}
              disabled={loading}
              className="py-1 px-3 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Status
            </button>
          </div>

          {error && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-xl">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {/* Database Config */}
            <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-xl shadow-xl space-y-3 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Database className="w-4 h-4 text-indigo-400" /> PostgreSQL
                </h4>
                <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${getStatusBadgeClass(status?.database.status || 'ERROR')}`}>
                  {status ? status.database.status : 'LOADING'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400">
                Verifies database connection by querying PostgreSQL directly.
              </p>
            </div>

            {/* Groq Config */}
            <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-xl shadow-xl space-y-3 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Bot className="w-4 h-4 text-emerald-400" /> Groq AI
                </h4>
                <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${getStatusBadgeClass(status?.groq.status || 'ERROR')}`}>
                  {status ? status.groq.status : 'LOADING'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400">
                Verifies Groq connection status with configured keys.
              </p>
            </div>

            {/* Meta WhatsApp Cloud API Config */}
            <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-xl shadow-xl space-y-3 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <PhoneCall className="w-4 h-4 text-teal-400" /> WhatsApp
                </h4>
                <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${getStatusBadgeClass(status?.whatsapp.status || 'ERROR')}`}>
                  {status ? status.whatsapp.status.replace(/_/g, ' ') : 'LOADING'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400">
                Validates verify token and phone registration details.
              </p>
            </div>

            {/* Socket.IO Config */}
            <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-xl shadow-xl space-y-3 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-400" /> Socket.IO
                </h4>
                <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${getStatusBadgeClass(status?.socket.status || 'ERROR')}`}>
                  {status ? status.socket.status : 'LOADING'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400">
                Ensures real-time connection status of background engines.
              </p>
            </div>
          </div>
        </div>

        {/* Business Profile Settings */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <Sliders className="w-4 h-4 text-amber-400" /> Business Support Operating Rules
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Default Support Language</label>
              <input
                type="text"
                disabled
                value="Auto-Detect (English, Sinhala, Tamil)"
                className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-300 font-medium"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Human Agent Transfer Rule</label>
              <input
                type="text"
                disabled
                value="Explicit Request OR Low Confidence"
                className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-300 font-medium"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
