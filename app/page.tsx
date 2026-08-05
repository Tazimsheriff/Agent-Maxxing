'use client';

import React, { useState } from 'react';
import { useChat } from 'ai/react';
import {
  Bot,
  Send,
  Database,
  Trash2,
  Sparkles,
  BarChart2,
  GitBranch,
  Search,
  ChevronRight,
  ShieldCheck,
  Activity,
  TrendingUp,
  DollarSign,
  PieChart as PieIcon,
} from 'lucide-react';
import { ChatMessages } from '@/components/chat/chat-messages';
import { SchemaDrawer } from '@/components/schema/schema-drawer';

const SAMPLE_PROMPTS = [
  {
    icon: TrendingUp,
    title: 'Multi-Year Revenue Trend (2024 - 2026)',
    prompt: 'Compare quarterly sales and total revenue trends from 2024 through 2026 with a line chart',
    category: 'Trend Analysis',
  },
  {
    icon: DollarSign,
    title: 'Profit Margin & Cost Analysis',
    prompt: 'Which product categories have the highest profit margin percentage and lowest cost ratio?',
    category: 'Profitability Calculations',
  },
  {
    icon: PieIcon,
    title: 'Global Regional Distribution',
    prompt: 'Show the distribution of enterprise vs consumer customers across North America, Europe, and Asia Pacific with a pie chart',
    category: 'Demographic Segmentation',
  },
  {
    icon: GitBranch,
    title: 'Database ER Diagram',
    prompt: 'Draw me the complete ER diagram for this database showing all relationships, foreign keys, and tables',
    category: 'Schema Exploration',
  },
];

export default function Home() {
  const [isSchemaOpen, setIsSchemaOpen] = useState(false);

  const { messages, input, handleInputChange, handleSubmit, setInput, isLoading, setMessages, error, reload } =
    useChat({
      api: '/api/chat',
    });

  const handleSelectSample = (promptText: string) => {
    setInput(promptText);
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-100">
      {/* Left Sidebar */}
      <aside className="w-72 border-r border-slate-800 bg-slate-900/70 flex flex-col justify-between p-4 hidden md:flex">
        <div className="space-y-6">
          {/* Brand Header */}
          <div className="flex items-center space-x-3 px-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-base tracking-tight text-white">DataMind AI</h2>
              <p className="text-[11px] text-slate-400">Conversational BI & SQL Agent</p>
            </div>
          </div>

          {/* Schema Explorer & Tools CTA */}
          <div className="space-y-2">
            <button
              onClick={() => setIsSchemaOpen(true)}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-blue-950/40 hover:bg-blue-900/50 border border-blue-800/60 text-blue-300 text-xs font-medium transition"
            >
              <div className="flex items-center space-x-2.5">
                <Database className="w-4 h-4 text-blue-400" />
                <span>Explore DB Schema (5 Tables)</span>
              </div>
              <ChevronRight className="w-4 h-4 text-blue-400" />
            </button>
          </div>

          {/* Sample Prompts */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-2">
              Multi-Year Calculation Queries
            </p>
            <div className="space-y-1.5">
              {SAMPLE_PROMPTS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectSample(item.prompt)}
                    className="w-full text-left p-2.5 rounded-xl bg-slate-800/40 hover:bg-slate-800 text-xs border border-slate-800/80 transition group"
                  >
                    <div className="flex items-center space-x-2 text-slate-200 font-medium">
                      <Icon className="w-3.5 h-3.5 text-blue-400 group-hover:text-blue-300 shrink-0" />
                      <span className="truncate">{item.title}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">{item.prompt}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar Footer */}
        <div className="space-y-3 pt-4 border-t border-slate-800">
          <div className="flex items-center justify-between text-xs px-2 text-slate-400">
            <div className="flex items-center space-x-1.5 text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Read-Only SQLite Safeguard</span>
            </div>
          </div>
          {messages.length > 0 && (
            <button
              onClick={handleClearChat}
              className="w-full flex items-center justify-center space-x-2 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Chat History</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Chat Interface */}
      <main className="flex-1 flex flex-col h-full bg-slate-950 relative">
        {/* Top Navbar */}
        <header className="h-14 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center md:hidden">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-semibold text-sm text-slate-200">
                SQL Agent & Visualization Dashboard
              </h1>
              <p className="text-[10px] text-emerald-400 flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />
                <span>Connected to SQLite (2024 - 2026 Dataset)</span>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* System Engine Status Badge */}
            <div className="hidden sm:flex items-center space-x-2 bg-slate-800/80 border border-slate-700/80 px-3 py-1 rounded-full text-xs text-slate-300 font-mono">
              <Activity className="w-3.5 h-3.5 text-blue-400" />
              <span>Gemini 2.5 Flash: <strong className="text-emerald-400">ONLINE</strong></span>
            </div>

            <button
              onClick={() => setIsSchemaOpen(true)}
              className="md:hidden text-xs bg-slate-800 px-3 py-1.5 rounded-lg text-slate-300 flex items-center space-x-1"
            >
              <Database className="w-3.5 h-3.5" />
              <span>Schema</span>
            </button>
          </div>
        </header>

        {/* Message Stream */}
        <ChatMessages messages={messages} isLoading={isLoading} />

        {/* Input Bar */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/80 backdrop-blur-md">
          <form onSubmit={handleSubmit} className="max-w-4xl mx-auto relative">
            <div className="flex items-center bg-slate-800/90 rounded-2xl border border-slate-700/80 focus-within:border-blue-500 transition shadow-lg px-4 py-2.5">
              <textarea
                value={input}
                onChange={handleInputChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                placeholder="Ask multi-year calculations (2024-2026), profit margins, customer regional splits, or ER diagrams..."
                className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-400 focus:outline-none resize-none max-h-28"
                rows={1}
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="ml-2 p-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:hover:bg-blue-600 text-white rounded-xl transition shadow-md shadow-blue-600/30"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[10px] text-slate-500 text-center mt-2">
              DataMind executes read-only SQL queries across 200+ orders, 60 customers, 30 products, and 5 warehouses.
            </p>
          </form>
        </div>
      </main>

      {/* Schema Explorer Drawer */}
      <SchemaDrawer isOpen={isSchemaOpen} onClose={() => setIsSchemaOpen(false)} />
    </div>
  );
}
