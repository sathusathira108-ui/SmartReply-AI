'use client';

import React from 'react';
import { Conversation } from '../types';
import {
  User,
  Phone,
  Globe,
  Bot,
  UserCheck,
  Package,
  Calendar,
  Tag,
  ToggleLeft,
  ToggleRight,
  Send,
} from 'lucide-react';
import { api } from '../services/api';

interface CustomerSidebarProps {
  conversation: Conversation | null;
  onModeChange: () => void;
}

export const CustomerSidebar: React.FC<CustomerSidebarProps> = ({ conversation, onModeChange }) => {
  if (!conversation) {
    return (
      <aside className="w-80 bg-slate-950 border-l border-slate-800 p-6 flex items-center justify-center text-slate-500 text-sm">
        Select a conversation to view customer details
      </aside>
    );
  }

  const { customer, mode, detectedLanguage, lastIntent } = conversation;
  const isHumanMode = mode === 'HUMAN';

  const toggleTakeover = async () => {
    try {
      if (isHumanMode) {
        await api.post(`/conversations/${conversation.id}/enable-ai`);
      } else {
        await api.post(`/conversations/${conversation.id}/takeover`);
      }
      onModeChange();
    } catch (err) {
      console.error('Failed to toggle conversation mode', err);
    }
  };

  return (
    <aside className="w-80 bg-slate-950 border-l border-slate-800 flex flex-col justify-between h-full overflow-y-auto">
      <div className="p-5 space-y-6">
        {/* Customer Header */}
        <div className="text-center pb-5 border-b border-slate-800/80">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold mx-auto mb-3 shadow-lg shadow-indigo-500/20">
            {customer.name ? customer.name.charAt(0) : 'C'}
          </div>
          <h2 className="text-base font-bold text-white tracking-tight">{customer.name}</h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5 flex items-center justify-center gap-1">
            <Phone className="w-3 h-3 text-emerald-400" /> {customer.phone}
          </p>
        </div>

        {/* Control Card (AI / Human Mode Toggle) */}
        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-2">
              {isHumanMode ? (
                <UserCheck className="w-4 h-4 text-amber-400" />
              ) : (
                <Bot className="w-4 h-4 text-emerald-400" />
              )}
              Control Mode
            </span>
            <span
              className={`text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full border ${
                isHumanMode
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              }`}
            >
              {isHumanMode ? 'Human Agent' : 'AI Automated'}
            </span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            {isHumanMode
              ? 'AI auto-reply is currently paused. Agent can type and dispatch WhatsApp messages directly.'
              : 'AI is automatically replying to customer queries based on verified database knowledge.'}
          </p>

          <button
            onClick={toggleTakeover}
            className={`w-full py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${
              isHumanMode
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20'
                : 'bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-600/20'
            }`}
          >
            {isHumanMode ? (
              <>
                <Bot className="w-4 h-4" /> Re-enable AI Automation
              </>
            ) : (
              <>
                <UserCheck className="w-4 h-4" /> Human Agent Takeover
              </>
            )}
          </button>
        </div>

        {/* Conversation Intelligence */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Intelligence Context</h3>
          
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3.5 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-indigo-400" /> Language
              </span>
              <span className="font-semibold text-white uppercase bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded">
                {detectedLanguage === 'si' ? 'Sinhala' : detectedLanguage === 'ta' ? 'Tamil' : 'English'}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-2">
                <Tag className="w-3.5 h-3.5 text-amber-400" /> Detected Intent
              </span>
              <span className="font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded">
                {lastIntent || 'GENERAL'}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" /> Total Contact
              </span>
              <span className="font-semibold text-slate-200">{customer.totalConversations} sessions</span>
            </div>
          </div>
        </div>

        {/* Customer Orders */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Package className="w-3.5 h-3.5 text-indigo-400" /> Recent Orders
          </h3>

          {customer.orders && customer.orders.length > 0 ? (
            <div className="space-y-2">
              {customer.orders.map((ord: any) => (
                <div key={ord.id} className="bg-slate-900 border border-slate-800 p-3 rounded-xl space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-indigo-400">{ord.orderNumber}</span>
                    <span className="text-emerald-400 font-mono">${ord.total.toFixed(2)}</span>
                  </div>
                  <p className="text-[11px] text-slate-300 truncate">{ord.items}</p>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-800 text-[10px]">
                    <span className="text-slate-400">Status</span>
                    <span className="text-amber-300 font-semibold uppercase">{ord.status.replace(/_/g, ' ')}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 bg-slate-900/40 border border-slate-800/60 rounded-xl text-center text-xs text-slate-500">
              No orders found for this customer.
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
