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
  ChevronDown,
  ShieldCheck,
  Activity,
  TrendingUp,
  DollarSign,
  PieChart as PieIcon,
  Clock,
  UserCheck,
  Calendar,
  Disc,
  Layers,
  Globe,
  Menu,
  X,
} from 'lucide-react';
import { ChatMessages } from '@/components/chat/chat-messages';
import { SchemaDrawer } from '@/components/schema/schema-drawer';
import { AboutModal } from '@/components/guide/about-modal';
import { BookOpen } from 'lucide-react';

const SAMPLE_PROMPTS = [
  {
    icon: Calendar,
    title: 'Annual Sales Trajectory (2021–2025)',
    prompt: 'Show total invoice sales revenue grouped by year from 2021 to 2025 with a line chart',
    category: '2021-2025 Timeline',
  },
  {
    icon: TrendingUp,
    title: 'Top Music Artists by Tracks',
    prompt: 'Show top 5 artists by total tracks with a bar chart',
    category: 'Catalog Analytics',
  },
  {
    icon: DollarSign,
    title: 'Genre Revenue Breakdown ($ USD)',
    prompt: 'Compare total sales revenue across music genres with a bar chart',
    category: 'Revenue Breakdown',
  },
  {
    icon: PieIcon,
    title: 'Customer Country Distribution',
    prompt: 'Show customer distribution by country with a pie chart',
    category: 'Demographics (24 Countries)',
  },
  {
    icon: Globe,
    title: 'Top Billing Cities by Sales',
    prompt: 'Which top 5 cities generated the highest invoice sales revenue in USD? Show with a bar chart',
    category: 'Regional Sales',
  },
  {
    icon: UserCheck,
    title: 'Top Sales Rep Performance',
    prompt: 'Which sales support employee generated the highest total customer invoice revenue?',
    category: 'Staff Operations',
  },
  {
    icon: Clock,
    title: 'Longest Tracks by Duration',
    prompt: 'What are the top 5 longest music tracks by duration in minutes?',
    category: 'Catalog Metrics',
  },
  {
    icon: Layers,
    title: 'Audio Format Breakdown',
    prompt: 'Show the track count distribution across media audio formats with a pie chart',
    category: 'Media Formats',
  },
  {
    icon: Disc,
    title: 'Top Customer Spending ($ USD)',
    prompt: 'Show the top 5 highest spending customers by total invoice amount with a bar chart',
    category: 'Customer LTV',
  },
  {
    icon: GitBranch,
    title: 'Chinook ER Diagram',
    prompt: 'Draw me the complete ER diagram for this Chinook database showing all relationships, foreign keys, and tables',
    category: 'Schema Architecture',
  },
];

export default function Home() {
  const [isSchemaOpen, setIsSchemaOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const { messages, input, handleInputChange, handleSubmit, setInput, isLoading, setMessages } =
    useChat({
      api: '/api/chat',
    });

  const handleSelectSample = (promptText: string) => {
    setInput(promptText);
    setIsMobileSidebarOpen(false);
  };

  const handleClearChat = () => {
    setMessages([]);
    setIsMobileSidebarOpen(false);
  };

  const SidebarContent = (
    <div className="flex flex-col h-full justify-between p-4 space-y-6">
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-base tracking-tight text-slate-900">Carnivore AI</h2>
              <p className="text-[11px] text-slate-500 font-medium">Conversational BI & SQL Agent</p>
            </div>
          </div>
          {/* Close button for mobile drawer */}
          <button
            onClick={() => setIsMobileSidebarOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg md:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dataset Timeline & Scope Info Card */}
        <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-amber-900 flex items-center space-x-1.5">
              <Calendar className="w-3.5 h-3.5 text-amber-600" />
              <span>Dataset Timeline</span>
            </span>
            <span className="text-[10px] bg-amber-200/60 text-amber-900 px-1.5 py-0.5 rounded font-mono font-bold">
              2021 – 2025
            </span>
          </div>
          <p className="text-[11px] text-slate-600 leading-snug">
            412 Invoices ($2,328.98 USD), 3,503 Tracks across 11 Tables
          </p>
        </div>

        {/* Schema Explorer & Guide CTAs */}
        <div className="space-y-2">
          <button
            onClick={() => {
              setIsAboutOpen(true);
              setIsMobileSidebarOpen(false);
            }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100/80 border border-indigo-200 text-indigo-700 text-xs font-semibold transition shadow-sm"
          >
            <div className="flex items-center space-x-2.5">
              <BookOpen className="w-4 h-4 text-indigo-600 shrink-0" />
              <span className="truncate">How Agent Works & Dataset</span>
            </div>
            <ChevronRight className="w-4 h-4 text-indigo-600 shrink-0" />
          </button>

          <button
            onClick={() => {
              setIsSchemaOpen(true);
              setIsMobileSidebarOpen(false);
            }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100/80 border border-blue-200 text-blue-700 text-xs font-semibold transition shadow-sm"
          >
            <div className="flex items-center space-x-2.5">
              <Database className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="truncate">Explore DB Schema (11 Tables)</span>
            </div>
            <ChevronRight className="w-4 h-4 text-blue-600 shrink-0" />
          </button>
        </div>

        {/* Sample Prompts Dropdown Selector */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-2">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Sample Questions (10)
            </p>
            <button
              onClick={() => {
                setIsAboutOpen(true);
                setIsMobileSidebarOpen(false);
              }}
              className="text-[10px] text-blue-600 hover:text-blue-700 font-bold"
            >
              Browse All
            </button>
          </div>

          {/* Dropdown Select Menu */}
          <div className="relative">
            <select
              onChange={(e) => {
                if (e.target.value) {
                  handleSelectSample(e.target.value);
                  e.target.value = '';
                }
              }}
              className="w-full appearance-none px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold focus:outline-none focus:border-blue-600 cursor-pointer shadow-sm pr-8 transition truncate"
              defaultValue=""
            >
              <option value="" disabled>
                ⚡ Select a Question to Ask...
              </option>
              {SAMPLE_PROMPTS.map((item, idx) => (
                <option key={idx} value={item.prompt}>
                  {idx + 1}. {item.title} ({item.category})
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-3 pointer-events-none" />
          </div>

          {/* Quick Favorites (Compact 3 Items) */}
          <div className="space-y-1.5 pt-1">
            <p className="text-[10px] font-bold text-slate-400 px-2 uppercase tracking-wider">
              Quick Favorites
            </p>
            {SAMPLE_PROMPTS.slice(0, 4).map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  onClick={() => handleSelectSample(item.prompt)}
                  className="w-full text-left px-3 py-2 rounded-lg bg-slate-50 hover:bg-blue-50 hover:border-blue-200 text-xs border border-slate-200 transition group flex items-center justify-between text-slate-800 font-medium shadow-sm"
                >
                  <div className="flex items-center space-x-2 truncate">
                    <Icon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="truncate text-[11px]">{item.title}</span>
                  </div>
                  <ChevronRight className="w-3 h-3 text-slate-400 group-hover:text-blue-600 shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sidebar Footer */}
      <div className="space-y-3 pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between text-xs px-2 text-slate-500">
          <div className="flex items-center space-x-1.5 text-[11px] font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Read-Only SQLite Safeguard</span>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            onClick={handleClearChat}
            className="w-full flex items-center justify-center space-x-2 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition border border-slate-200"
          >
            <Trash2 className="w-3.5 h-3.5 shrink-0" />
            <span>Clear Chat History</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900">
      {/* Desktop Left Sidebar */}
      <aside className="w-72 border-r border-slate-200 bg-white hidden md:flex flex-col justify-between shadow-sm">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay Drawer */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-slate-900/50 backdrop-blur-sm transition-opacity">
          <div className="w-4/5 max-w-xs bg-white h-full shadow-2xl overflow-y-auto">
            {SidebarContent}
          </div>
          <div
            className="flex-1 h-full"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Chat Interface */}
      <main className="flex-1 flex flex-col h-full bg-slate-50 relative min-w-0">
        {/* Top Navbar */}
        <header className="h-14 border-b border-slate-200 bg-white/90 backdrop-blur-md px-3 sm:px-6 flex items-center justify-between shrink-0 shadow-sm">
          <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
            {/* Mobile Hamburger Menu Toggle */}
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg md:hidden shrink-0 border border-slate-200"
              title="Open Navigation Menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>

            <div className="min-w-0 truncate">
              <h1 className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                Carnivore BI Agent
              </h1>
              <p className="text-[9px] sm:text-[10px] text-emerald-600 font-semibold flex items-center space-x-1 truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block shrink-0" />
                <span className="truncate">Chinook DB (11 Tables)</span>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 sm:space-x-3 shrink-0">
            <button
              onClick={() => setIsAboutOpen(true)}
              className="text-[11px] sm:text-xs bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-2.5 py-1.5 rounded-lg text-indigo-700 font-semibold flex items-center space-x-1 sm:space-x-1.5 transition shadow-sm"
            >
              <BookOpen className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span className="hidden sm:inline">Agent & DB Guide</span>
              <span className="sm:hidden">Guide</span>
            </button>

            <button
              onClick={() => setIsSchemaOpen(true)}
              className="text-[11px] sm:text-xs bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2.5 py-1.5 rounded-lg text-blue-700 font-semibold flex items-center space-x-1 transition shadow-sm"
            >
              <Database className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="hidden sm:inline">Schema Explorer</span>
              <span className="sm:hidden">Schema</span>
            </button>
          </div>
        </header>

        {/* Message Stream */}
        <ChatMessages messages={messages} isLoading={isLoading} />

        {/* Mobile Horizontal Quick-Prompts Pill Bar */}
        <div className="px-3 py-1.5 bg-slate-100/90 border-t border-slate-200 overflow-x-auto whitespace-nowrap flex items-center space-x-2 no-scrollbar md:hidden">
          <span className="text-[10px] font-bold text-slate-500 uppercase shrink-0">Try:</span>
          {SAMPLE_PROMPTS.slice(0, 5).map((item, idx) => (
            <button
              key={idx}
              onClick={() => handleSelectSample(item.prompt)}
              className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 text-[11px] font-medium hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 transition shrink-0 shadow-2xs"
            >
              {item.title}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-2 sm:p-4 border-t border-slate-200 bg-white/90 backdrop-blur-md shadow-sm">
          <form onSubmit={handleSubmit} className="max-w-4xl mx-auto relative">
            <div className="flex items-center bg-white rounded-xl sm:rounded-2xl border border-slate-300 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 transition shadow-sm px-3 sm:px-4 py-2">
              <textarea
                value={input}
                onChange={handleInputChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                placeholder="Ask sales trends, top artists, customer country splits, or ER diagrams..."
                className="flex-1 bg-transparent text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none resize-none max-h-24 sm:max-h-28"
                rows={1}
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="ml-1.5 sm:ml-2 p-2 sm:p-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-lg sm:rounded-xl transition shadow-md shadow-blue-600/20 shrink-0"
              >
                <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
            <p className="text-[9px] sm:text-[10px] text-slate-400 text-center mt-1.5 sm:mt-2 font-medium truncate">
              Carnivore executes read-only SQL queries across 3,500+ tracks, 400+ invoices, and 59 customers.
            </p>
          </form>
        </div>
      </main>

      {/* Schema Explorer Drawer */}
      <SchemaDrawer isOpen={isSchemaOpen} onClose={() => setIsSchemaOpen(false)} />

      {/* About & Agent Guide Modal */}
      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
        onSelectPrompt={(prompt) => setInput(prompt)}
      />
    </div>
  );
}

