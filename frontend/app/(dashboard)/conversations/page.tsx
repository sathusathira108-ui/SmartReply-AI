'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Header } from '../../../components/Header';
import { MessageBubble } from '../../../components/MessageBubble';
import { CustomerSidebar } from '../../../components/CustomerSidebar';
import { api } from '../../../services/api';
import { Conversation, Message } from '../../../types';
import { useSocket } from '../../../hooks/useSocket';
import { Search, Send, Bot, Phone, RefreshCw, UserCheck } from 'lucide-react';

export default function InboxPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { socket } = useSocket();

  // Load conversation list
  const loadConversations = async () => {
    try {
      const res = await api.get('/conversations');
      const list: Conversation[] = res.data.conversations || [];
      setConversations(list);
      if (!selectedConvId && list.length > 0) {
        setSelectedConvId(list[0].id);
      }
    } catch (err) {
      console.error('Failed to load conversations', err);
    } finally {
      setLoading(false);
    }
  };

  // Load single conversation messages
  const loadSelectedConversation = async (id: string) => {
    try {
      const res = await api.get(`/conversations/${id}`);
      setSelectedConv(res.data.conversation);
    } catch (err) {
      console.error(`Failed to load conversation ${id}`, err);
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (selectedConvId) {
      loadSelectedConversation(selectedConvId);
    }
  }, [selectedConvId]);

  // Socket.IO real-time event listeners
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (msg: Message) => {
      if (selectedConvId && msg.conversationId === selectedConvId) {
        setSelectedConv((prev) => {
          if (!prev) return prev;
          const exists = prev.messages?.some((m) => m.id === msg.id);
          if (exists) return prev;
          return {
            ...prev,
            messages: [...(prev.messages || []), msg],
          };
        });
      }
      loadConversations();
    };

    const handleConvUpdated = (updatedConv: Partial<Conversation>) => {
      if (selectedConvId && updatedConv.id === selectedConvId) {
        loadSelectedConversation(selectedConvId);
      }
      loadConversations();
    };

    socket.on('message:new', handleNewMessage);
    socket.on('conversation:updated', handleConvUpdated);
    socket.on('conversation:new', loadConversations);

    return () => {
      socket.off('message:new', handleNewMessage);
      socket.off('conversation:updated', handleConvUpdated);
      socket.off('conversation:new', loadConversations);
    };
  }, [socket, selectedConvId]);

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedConv?.messages]);

  const handleSendAgentReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConvId || !replyContent.trim() || sending) return;

    setSending(true);
    try {
      await api.post(`/conversations/${selectedConvId}/reply`, {
        content: replyContent,
      });
      setReplyContent('');
      loadSelectedConversation(selectedConvId);
    } catch (err) {
      console.error('Failed to send agent reply', err);
    } finally {
      setSending(false);
    }
  };

  const filteredConversations = conversations.filter(
    (c) =>
      c.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.customer.phone.includes(searchQuery)
  );

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden">
      <Header title="WhatsApp Live Support Inbox" description="Real-time message thread with human agent takeover controls" />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* LEFT PANE: Conversation List */}
        <div className="w-80 bg-slate-950 border-r border-slate-800 flex flex-col h-full">
          {/* Search bar */}
          <div className="p-3 border-b border-slate-800">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search phone or name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Conversation Cards List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-900">
            {filteredConversations.map((conv) => {
              const isSelected = conv.id === selectedConvId;
              const lastMsg = conv.messages?.[0]?.content || 'No messages yet';

              return (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConvId(conv.id)}
                  className={`w-full text-left p-4 transition-all flex items-start gap-3 ${
                    isSelected
                      ? 'bg-slate-900 border-l-4 border-indigo-500'
                      : 'hover:bg-slate-900/60'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-indigo-400 font-bold text-sm shrink-0">
                    {conv.customer.name ? conv.customer.name.charAt(0) : 'C'}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-white truncate">{conv.customer.name}</h4>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(conv.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 truncate mt-0.5">{lastMsg}</p>

                    <div className="flex items-center gap-1.5 mt-2">
                      <span
                        className={`text-[9px] uppercase font-extrabold px-1.5 py-0.2 rounded ${
                          conv.mode === 'HUMAN'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                        }`}
                      >
                        {conv.mode}
                      </span>

                      {conv.lastIntent && (
                        <span className="text-[9px] font-semibold text-slate-400 bg-slate-900 px-1.5 py-0.2 rounded border border-slate-800">
                          {conv.lastIntent}
                        </span>
                      )}

                      <span className="text-[9px] uppercase font-bold text-indigo-300 ml-auto">
                        {conv.detectedLanguage}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* CENTER PANE: Active Chat Thread */}
        <div className="flex-1 flex flex-col bg-slate-900/50 min-w-0 h-full">
          {selectedConv ? (
            <>
              {/* Chat Header */}
              <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-white font-bold text-xs">
                    {selectedConv.customer.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      {selectedConv.customer.name}
                      <span className="text-xs text-slate-400 font-normal font-mono">
                        ({selectedConv.customer.phone})
                      </span>
                    </h3>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      <span>Status: <strong className="text-emerald-400">{selectedConv.status}</strong></span>
                      <span>•</span>
                      <span>Mode: <strong className={selectedConv.mode === 'HUMAN' ? 'text-amber-400' : 'text-emerald-400'}>{selectedConv.mode}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => loadSelectedConversation(selectedConv.id)}
                    className="p-2 text-slate-400 hover:text-white bg-slate-900 border border-slate-800 rounded-lg text-xs flex items-center gap-1"
                    title="Refresh Thread"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Chat Messages List */}
              <div className="flex-1 p-6 overflow-y-auto space-y-2 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]">
                {selectedConv.messages && selectedConv.messages.length > 0 ? (
                  selectedConv.messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)
                ) : (
                  <div className="text-center text-xs text-slate-500 py-10">No message history yet</div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Agent Reply Box */}
              <form onSubmit={handleSendAgentReply} className="p-4 bg-slate-950 border-t border-slate-800 flex items-center gap-3 shrink-0">
                <input
                  type="text"
                  placeholder={
                    selectedConv.mode === 'HUMAN'
                      ? 'Type human agent reply to send to WhatsApp customer...'
                      : 'AI mode active. Takeover or type reply...'
                  }
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  className="flex-1 py-2.5 px-4 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={sending || !replyContent.trim()}
                  className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" /> Send WhatsApp
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 space-y-2">
              <Bot className="w-12 h-12 text-slate-700 animate-bounce" />
              <p className="text-sm font-medium">Select a conversation from the left to start viewing live messages</p>
            </div>
          )}
        </div>

        {/* RIGHT PANE: Customer & Order Info */}
        <CustomerSidebar
          conversation={selectedConv}
          onModeChange={() => selectedConvId && loadSelectedConversation(selectedConvId)}
        />
      </div>
    </div>
  );
}
