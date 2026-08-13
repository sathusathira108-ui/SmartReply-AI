'use client';

import React, { useEffect, useState } from 'react';
import { Header } from '../../../components/Header';
import { api } from '../../../services/api';
import { Customer } from '../../../types';
import { Users, Search, Phone, Globe, Calendar, MessageSquare, ShoppingBag } from 'lucide-react';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/customers')
      .then((res) => setCustomers(res.data.customers || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search)
  );

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <Header title="Customer Directory" description="Registered WhatsApp contacts, language preferences, and conversation metrics" />

      <div className="p-6 space-y-6 max-w-7xl mx-auto w-full">
        {/* Search */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative w-full max-w-md">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by name or WhatsApp phone number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <span className="text-xs font-semibold text-slate-400">{filtered.length} Total Customers</span>
        </div>

        {/* Table */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 font-semibold">
              <tr>
                <th className="p-4">Customer Name</th>
                <th className="p-4">WhatsApp Phone</th>
                <th className="p-4">Language</th>
                <th className="p-4">Total Sessions</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Last Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-slate-900/60 transition-colors">
                  <td className="p-4 font-bold text-white flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-indigo-400 font-bold text-xs">
                      {c.name.charAt(0)}
                    </div>
                    {c.name}
                  </td>
                  <td className="p-4 font-mono text-emerald-400">{c.phone}</td>
                  <td className="p-4 font-bold uppercase text-indigo-300">
                    {c.language === 'si' ? 'Sinhala' : c.language === 'ta' ? 'Tamil' : 'English'}
                  </td>
                  <td className="p-4 font-semibold text-slate-200">{c.totalConversations} conversations</td>
                  <td className="p-4">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        c.status === 'VIP'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="p-4 text-right text-slate-400 font-mono text-[11px]">
                    {new Date(c.lastContact).toLocaleString()}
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
