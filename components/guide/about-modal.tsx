'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  X,
  Database,
  Cpu,
  ShieldCheck,
  BarChart3,
  GitBranch,
  Sparkles,
  ArrowRight,
  Music,
  Users,
  Receipt,
  Disc,
  HelpCircle,
  Calendar,
  Clock,
  Globe,
  TrendingUp,
  Briefcase,
  AlertCircle,
  CheckCircle2,
  DollarSign,
} from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPrompt: (prompt: string) => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose, onSelectPrompt }) => {
  const [activeTab, setActiveTab] = useState<'database' | 'architecture' | 'prompts'>('database');

  if (!isOpen) return null;

  const handlePromptClick = (prompt: string) => {
    onSelectPrompt(prompt);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <div className="w-full max-w-4xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-slate-900">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-2.5 sm:space-x-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-500/20 text-white shrink-0">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-sm sm:text-lg text-slate-900 truncate">Carnivore Agent & Chinook DB Guide</h2>
              <p className="text-[10px] sm:text-xs text-slate-500 font-medium truncate">
                Dataset timeline, schema scope, valid question categories & AI agent architecture
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 sm:p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl transition shrink-0 ml-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-100/70 px-3 sm:px-6 gap-1 sm:gap-2 pt-2 overflow-x-auto whitespace-nowrap no-scrollbar">
          <button
            onClick={() => setActiveTab('database')}
            className={`flex items-center space-x-1.5 sm:space-x-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-t-xl text-xs font-bold transition border-t border-x shrink-0 ${
              activeTab === 'database'
                ? 'bg-white text-blue-600 border-slate-200 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            <Database className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>Chinook Dataset & Timeline</span>
          </button>

          <button
            onClick={() => setActiveTab('architecture')}
            className={`flex items-center space-x-1.5 sm:space-x-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-t-xl text-xs font-bold transition border-t border-x shrink-0 ${
              activeTab === 'architecture'
                ? 'bg-white text-blue-600 border-slate-200 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            <Cpu className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>How the Agent Works</span>
          </button>

          <button
            onClick={() => setActiveTab('prompts')}
            className={`flex items-center space-x-1.5 sm:space-x-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-t-xl text-xs font-bold transition border-t border-x shrink-0 ${
              activeTab === 'prompts'
                ? 'bg-white text-blue-600 border-slate-200 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>Sample Questions</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-4 sm:space-y-6 bg-white">
          {/* TAB 1: Chinook Database Overview & Timeline */}
          {activeTab === 'database' && (
            <div className="space-y-6">
              {/* Introduction Banner */}
              <div className="p-4 rounded-xl bg-blue-50/80 border border-blue-200 flex items-start space-x-3">
                <Music className="w-6 h-6 text-blue-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="font-bold text-sm text-blue-900">What is the Chinook Database?</h3>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Chinook is an industry-standard relational sample database representing a global digital media store. It tracks digital music purchases, media catalog items, customer accounts, invoice transactions, and sales support staff spanning 11 relational tables and over 15,000 records.
                  </p>
                </div>
              </div>

              {/* TIMELINE & DATE RANGE BANNER */}
              <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 space-y-2">
                <div className="flex items-center space-x-2 text-amber-900 font-bold text-xs">
                  <Calendar className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>📅 Critical Timeline & Scope Information</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700">
                  <div className="bg-white/80 p-3 rounded-lg border border-amber-200/60">
                    <p className="font-bold text-slate-900 text-xs mb-1">💰 Invoice Sales Timeline</p>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Invoice records run strictly from <strong>January 1, 2021 to December 22, 2025</strong> (5 full calendar years: 2021, 2022, 2023, 2024, and 2025). Total revenue across 412 invoices is <strong>$2,328.98 USD</strong>.
                    </p>
                  </div>
                  <div className="bg-white/80 p-3 rounded-lg border border-amber-200/60">
                    <p className="font-bold text-slate-900 text-xs mb-1">👔 Staff & Hire Dates</p>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Store employees were hired between <strong>August 2002 and March 2004</strong>. Sales support agents manage all 59 customer accounts across 24 countries.
                    </p>
                  </div>
                </div>
              </div>

              {/* Entity Categories Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs">
                    <Disc className="w-4 h-4 text-indigo-600" />
                    <span>1. Music Catalog (6 Tables)</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Contains <strong>Track</strong> (3,503 songs, unit prices, duration, byte size), <strong>Artist</strong> (275 recording artists), <strong>Album</strong> (347 albums), <strong>Genre</strong> (25 genres e.g., Rock, Latin, Metal, Jazz), <strong>MediaType</strong> (audio formats), and <strong>PlaylistTrack</strong> (8,715 playlist links).
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs">
                    <Receipt className="w-4 h-4 text-emerald-600" />
                    <span>2. Sales & Billing (2 Tables)</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Contains <strong>Invoice</strong> (412 billing transactions from 2021 to 2025 with billing addresses) and <strong>InvoiceLine</strong> (2,240 line item track purchases).
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs">
                    <Users className="w-4 h-4 text-amber-600" />
                    <span>3. Customers & Staff (2 Tables)</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Contains <strong>Customer</strong> (59 store customers across 24 countries including USA, Canada, France, Brazil, Germany) and <strong>Employee</strong> (8 staff members including 3 sales support reps).
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    <span>4. Currency & Pricing Model</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    All financial values, unit prices, and totals are in <strong>USD ($)</strong>. Music tracks are priced at <strong>$0.99</strong> or <strong>$1.99</strong> per track.
                  </p>
                </div>
              </div>

              {/* WHAT KINDS OF QUESTIONS TO ASK */}
              <div className="space-y-3 pt-2">
                <h4 className="font-bold text-sm text-slate-900 flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>What Kinds of Questions Can You Ask?</span>
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                    <p className="font-bold text-slate-900 flex items-center space-x-1.5">
                      <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
                      <span>Financial & Timeline Trends</span>
                    </p>
                    <p className="text-[11px] text-slate-600">
                      Ask about yearly revenue (2021–2025), monthly sales trends, total revenue by year, or peak billing periods.
                    </p>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                    <p className="font-bold text-slate-900 flex items-center space-x-1.5">
                      <Disc className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Catalog & Artist Analytics</span>
                    </p>
                    <p className="text-[11px] text-slate-600">
                      Ask about top artists by track count, top selling genres, longest tracks by duration, or top albums.
                    </p>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                    <p className="font-bold text-slate-900 flex items-center space-x-1.5">
                      <Globe className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Demographics & Regional Sales</span>
                    </p>
                    <p className="text-[11px] text-slate-600">
                      Ask about customer counts by country, top revenue cities, or highest spending customers.
                    </p>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                    <p className="font-bold text-slate-900 flex items-center space-x-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-amber-600" />
                      <span>Sales Rep & Operations</span>
                    </p>
                    <p className="text-[11px] text-slate-600">
                      Ask about revenue generated by sales reps (Jane Peacock, Margaret Park, Steve Johnson) or customer account allocation.
                    </p>
                  </div>
                </div>
              </div>

              {/* OUT OF BOUNDS WARNING */}
              <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200 flex items-start space-x-3 text-xs">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-800">Note on Scope Boundaries:</p>
                  <p className="text-slate-600 text-[11px] mt-0.5">
                    Queries about dates outside 2021–2025 (e.g. 1995 or 2030), real-time streaming stats, user passwords, or data modification operations (`INSERT`, `UPDATE`, `DELETE`) will return no data or be safely blocked by the read-only SQL engine.
                  </p>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setActiveTab('prompts')}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold transition shadow-md shadow-blue-600/20"
                >
                  <span>View Sample Questions</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: How the Agent Works */}
          {activeTab === 'architecture' && (
            <div className="space-y-6">
              <div className="space-y-2">
                <h3 className="font-bold text-base text-slate-900">Deterministic Agent Orchestrator Pattern</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Carnivore AI translates your natural language questions into structured SQL, executes safe queries, and dynamically renders visual charts and diagrams.
                </p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                  <div className="flex items-center space-x-2 text-blue-700 font-bold text-xs">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>1. Safe Read-Only SQL Engine</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Strictly prevents data mutation (`DROP`, `DELETE`, `UPDATE`, `INSERT`). Only safe read-only `SELECT` and `WITH` clauses are executed against SQLite.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                  <div className="flex items-center space-x-2 text-blue-700 font-bold text-xs">
                    <Cpu className="w-4 h-4 text-blue-600" />
                    <span>2. Deterministic Reasoning (Temperature = 0.0)</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Runs with 0.0 temperature sampling to eliminate randomness, ensuring 100% repeatable, precise database tool invocations.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                  <div className="flex items-center space-x-2 text-blue-700 font-bold text-xs">
                    <BarChart3 className="w-4 h-4 text-purple-600" />
                    <span>3. Dynamic Generative UI (Recharts & Mermaid.js)</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Automatically chooses the best visual layout — rendering Bar, Line, Pie, Scatter charts or complete Mermaid.js Entity-Relationship diagrams.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                  <div className="flex items-center space-x-2 text-amber-600 font-bold text-xs">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span>4. Strict Zero-Hallucination Mandate</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    All numbers, counts, and names originate verbatim from SQL execution results. If a query yields 0 rows, the agent explicitly states <em>"No data available for this query"</em>.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Sample Questions */}
          {activeTab === 'prompts' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-bold text-base text-slate-900">Try Asking These Questions</h3>
                <p className="text-xs text-slate-500">
                  Click any question below to automatically execute the query against Chinook database:
                </p>
              </div>

              {/* Category 1: Financial & Timeline Trends (2021–2025) */}
              <div className="space-y-2 pt-1">
                <p className="text-xs font-bold text-blue-800 flex items-center space-x-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  <span>1. Timeline & Financial Revenue Trends (2021 – 2025)</span>
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <button
                    onClick={() => handlePromptClick('Show total invoice sales revenue grouped by year from 2021 to 2025 with a line chart')}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition group shadow-sm"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-blue-700">
                      <span>Annual Revenue Trajectory (2021-2025)</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      "Show total invoice sales revenue grouped by year from 2021 to 2025 with a line chart"
                    </p>
                  </button>

                  <button
                    onClick={() => handlePromptClick('Compare monthly sales revenue and invoice counts with a line chart')}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition group shadow-sm"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-blue-700">
                      <span>Monthly Invoice Revenue Trend</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      "Compare monthly sales revenue and invoice counts with a line chart"
                    </p>
                  </button>
                </div>
              </div>

              {/* Category 2: Music Catalog & Genres */}
              <div className="space-y-2 pt-2">
                <p className="text-xs font-bold text-indigo-800 flex items-center space-x-1.5">
                  <Disc className="w-3.5 h-3.5 text-indigo-600" />
                  <span>2. Music Catalog & Genre Analytics</span>
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <button
                    onClick={() => handlePromptClick('Show top 5 artists by total tracks with a bar chart')}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition group shadow-sm"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-blue-700">
                      <span>Top 5 Artists by Track Count</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      "Show top 5 artists by total tracks with a bar chart"
                    </p>
                  </button>

                  <button
                    onClick={() => handlePromptClick('Compare total sales revenue across music genres with a bar chart')}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition group shadow-sm"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-blue-700">
                      <span>Genre Revenue Breakdown ($ USD)</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      "Compare total sales revenue across music genres with a bar chart"
                    </p>
                  </button>

                  <button
                    onClick={() => handlePromptClick('What are the top 5 longest music tracks by duration in minutes?')}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition group shadow-sm"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-blue-700">
                      <span>Longest Tracks by Duration</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      "What are the top 5 longest music tracks by duration in minutes?"
                    </p>
                  </button>

                  <button
                    onClick={() => handlePromptClick('Show the track count distribution across media audio formats with a pie chart')}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition group shadow-sm"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-blue-700">
                      <span>Media Format Breakdown</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      "Show track count distribution across media audio formats with a pie chart"
                    </p>
                  </button>
                </div>
              </div>

              {/* Category 3: Customer Demographics & Sales Reps */}
              <div className="space-y-2 pt-2">
                <p className="text-xs font-bold text-emerald-800 flex items-center space-x-1.5">
                  <Globe className="w-3.5 h-3.5 text-emerald-600" />
                  <span>3. Customer Demographics & Sales Rep Performance</span>
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <button
                    onClick={() => handlePromptClick('Show customer distribution by country with a pie chart')}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition group shadow-sm"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-blue-700">
                      <span>Customer Country Distribution</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      "Show customer distribution by country with a pie chart"
                    </p>
                  </button>

                  <button
                    onClick={() => handlePromptClick('Which sales support employee generated the highest total customer invoice revenue?')}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition group shadow-sm"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-blue-700">
                      <span>Sales Rep Revenue Leaderboard</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      "Which sales support employee generated the highest customer revenue?"
                    </p>
                  </button>

                  <button
                    onClick={() => handlePromptClick('Which top 5 cities generated the highest invoice sales revenue in USD? Show with a bar chart')}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition group shadow-sm"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-blue-700">
                      <span>Top Billing Cities ($ USD)</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      "Which top 5 cities generated the highest invoice sales revenue in USD?"
                    </p>
                  </button>

                  <button
                    onClick={() => handlePromptClick('Draw me the complete ER diagram for this Chinook database showing all relationships, foreign keys, and tables')}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition group shadow-sm"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-blue-700">
                      <span>Chinook Database ER Diagram</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      "Draw me the complete ER diagram for this Chinook database..."
                    </p>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
