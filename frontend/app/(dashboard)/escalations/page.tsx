'use client';

import React, { useEffect, useState } from 'react';
import { Header } from '../../../components/Header';
import { api } from '../../../services/api';
import { Escalation } from '../../../types';
import { AlertTriangle, UserCheck, CheckCircle2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function EscalationsPage() {
  const [escalations, setEscalations] = useState<Escalation[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEscalations = async () => {
    try {
      const res = await api.get('/escalations');
      setEscalations(res.data.escalations || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEscalations();
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await api.put(`/escalations/${id}`, { status });
      fetchEscalations();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <Header title="Human Escalations Queue" description="Conversations transferred to human support agents due to explicit requests or low AI confidence" />

      <div className="p-6 space-y-6 max-w-7xl mx-auto w-full">
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 font-semibold">
              <tr>
                <th className="p-4">Customer</th>
                <th className="p-4">Reason for Transfer</th>
                <th className="p-4">Priority</th>
                <th className="p-4">Escalation Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {escalations.map((esc) => (
                <tr key={esc.id} className="hover:bg-slate-900/60 transition-colors">
                  <td className="p-4 font-bold text-white">
                    <div>{esc.customer?.name || 'N/A'}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{esc.customer?.phone}</div>
                  </td>
                  <td className="p-4 text-slate-200">{esc.reason}</td>
                  <td className="p-4">
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                        esc.priority === 'HIGH' || esc.priority === 'URGENT'
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      }`}
                    >
                      {esc.priority}
                    </span>
                  </td>
                  <td className="p-4 font-bold">
                    <select
                      value={esc.status}
                      onChange={(e) => handleUpdateStatus(esc.id, e.target.value)}
                      className="bg-slate-900 border border-slate-700 text-slate-200 font-bold text-xs rounded-lg px-2.5 py-1 focus:outline-none"
                    >
                      <option value="OPEN">OPEN</option>
                      <option value="ASSIGNED">ASSIGNED</option>
                      <option value="RESOLVED">RESOLVED</option>
                    </select>
                  </td>
                  <td className="p-4 text-right">
                    <Link
                      href={`/conversations?id=${esc.conversationId}`}
                      className="py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] rounded-lg inline-flex items-center gap-1 shadow"
                    >
                      Open Inbox <ArrowRight className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
