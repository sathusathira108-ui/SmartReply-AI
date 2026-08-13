import React from 'react';
import { Message } from '../types';
import { Bot, User, ShieldAlert, Check, CheckCheck } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isCustomer = message.senderType === 'CUSTOMER';
  const isAI = message.senderType === 'AI';
  const isAgent = message.senderType === 'AGENT';
  const isSystem = message.senderType === 'SYSTEM';

  if (isSystem) {
    return (
      <div className="flex justify-center my-3">
        <span className="text-xs bg-slate-900/90 text-amber-300/90 border border-amber-500/20 px-3 py-1 rounded-full font-medium shadow-sm flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
          {message.content}
        </span>
      </div>
    );
  }

  return (
    <div className={`flex gap-3 my-2.5 ${isCustomer ? 'justify-start' : 'justify-end'}`}>
      {isCustomer && (
        <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 text-xs font-bold shrink-0">
          <User className="w-4 h-4 text-emerald-400" />
        </div>
      )}

      <div
        className={`max-w-md lg:max-w-lg rounded-2xl px-4 py-3 text-sm shadow-md transition-all ${
          isCustomer
            ? 'bg-slate-800 text-slate-100 border border-slate-700/80 rounded-tl-none'
            : isAI
            ? 'bg-gradient-to-r from-emerald-950 to-teal-950 border border-emerald-500/30 text-emerald-50 rounded-tr-none'
            : 'bg-indigo-600 text-white rounded-tr-none shadow-indigo-600/20'
        }`}
      >
        {/* Header Tag */}
        <div className="flex items-center justify-between gap-4 mb-1 text-[11px] font-semibold opacity-75">
          <span className="flex items-center gap-1">
            {isAI && <Bot className="w-3 h-3 text-emerald-400" />}
            {isAgent && <span className="text-indigo-200">Human Agent</span>}
            {isAI && <span className="text-emerald-300">SmartReply AI</span>}
            {isCustomer && <span className="text-slate-400">Customer</span>}
          </span>
          <span className="text-[10px] opacity-70">
            {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        {/* Message Content */}
        <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>

        {/* Footer Status Indicators */}
        {!isCustomer && (
          <div className="flex justify-end mt-1 text-[10px] text-slate-300/80">
            {message.status === 'READ' ? (
              <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
            ) : message.status === 'DELIVERED' ? (
              <CheckCheck className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <Check className="w-3.5 h-3.5 text-slate-400" />
            )}
          </div>
        )}
      </div>

      {!isCustomer && (
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
            isAI
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
          }`}
        >
          {isAI ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
        </div>
      )}
    </div>
  );
};
