'use client';

import React, { useState } from 'react';
import { Send, Bot, Terminal, RefreshCw, Sparkles, CheckCircle2, User, Phone } from 'lucide-react';
import { api } from '../services/api';

export const SimulatorWidget: React.FC = () => {
  const [customerPhone, setCustomerPhone] = useState('+94771234567');
  const [customerName, setCustomerName] = useState('Kasun Perera');
  const [text, setText] = useState('Hi, where is my order ORD1025?');
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const presetMessages = [
    { label: '📦 Track Order ORD1025', text: 'Hi, where is my order ORD1025?' },
    { label: '🙋 Human Agent Request', text: 'I need to speak with a human support agent representative.' },
    { label: '🇱🇰 Sinhala Query', text: 'ආයුබෝවන්, මගේ ඇණවුම කොහේද?' },
    { label: '💳 Payment FAQ', text: 'What payment methods do you accept?' },
    { label: '🔄 Return Policy', text: 'How do I return a damaged product?' },
  ];

  const handleSimulate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!text.trim() || !customerPhone.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await api.post('/dev/simulate-message', {
        customerPhone,
        customerName,
        text,
      });

      setLastResult(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to execute simulated message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              WhatsApp Message Simulator
              <span className="text-[10px] uppercase font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full">
                Production Pipeline
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Simulates incoming customer messages through the identical pipeline used by Meta Webhook.
            </p>
          </div>
        </div>
      </div>

      {/* Preset Quick Chips */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-400">Quick Test Prompts:</label>
        <div className="flex flex-wrap gap-2">
          {presetMessages.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setText(preset.text)}
              className="text-xs font-medium bg-slate-800 hover:bg-indigo-600/30 hover:border-indigo-500/40 text-slate-300 hover:text-white border border-slate-700 px-3 py-1.5 rounded-lg transition-all"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSimulate} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Customer Phone</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Customer Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">Simulated Incoming WhatsApp Message</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500 resize-none font-mono"
            placeholder="Type customer message here..."
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" /> Processing through AI Pipeline...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" /> Dispatch Simulated Message
            </>
          )}
        </button>
      </form>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-xl">
          {error}
        </div>
      )}

      {/* Pipeline Output Inspection */}
      {lastResult && (
        <div className="bg-slate-950 border border-emerald-500/30 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Pipeline Execution Result
            </span>
            <span className="text-[10px] text-slate-500 font-mono">{lastResult.simulationId}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-500 block">Intent</span>
              <span className="font-bold text-amber-400">{lastResult.result?.detectedIntent || 'N/A'}</span>
            </div>
            <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-500 block">Language</span>
              <span className="font-bold text-indigo-400 uppercase">{lastResult.result?.detectedLanguage || 'EN'}</span>
            </div>
            <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-500 block">Mode</span>
              <span className="font-bold text-emerald-400">{lastResult.result?.mode}</span>
            </div>
            <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-500 block">Escalated</span>
              <span className="font-bold text-white">{lastResult.result?.escalated ? 'YES' : 'NO'}</span>
            </div>
          </div>

          <div>
            <span className="text-xs font-semibold text-slate-400 block mb-1">Generated Response:</span>
            <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs text-emerald-300 font-sans whitespace-pre-wrap">
              {lastResult.result?.replyText || 'No reply text returned.'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
