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
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-500/20 text-white">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-slate-900">DataMind Agent & Database Guide</h2>
              <p className="text-xs text-slate-500 font-medium">
                Understand the Chinook dataset, security safeguards, and multi-tool AI architecture
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-100/70 px-6 gap-2 pt-2">
          <button
            onClick={() => setActiveTab('database')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition border-t border-x ${
              activeTab === 'database'
                ? 'bg-white text-blue-600 border-slate-200 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>Chinook Dataset Info</span>
          </button>

          <button
            onClick={() => setActiveTab('architecture')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition border-t border-x ${
              activeTab === 'architecture'
                ? 'bg-white text-blue-600 border-slate-200 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>How the Agent Works</span>
          </button>

          <button
            onClick={() => setActiveTab('prompts')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition border-t border-x ${
              activeTab === 'prompts'
                ? 'bg-white text-blue-600 border-slate-200 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>Sample Questions</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white">
          {/* TAB 1: Chinook Database Overview */}
          {activeTab === 'database' && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-blue-50/80 border border-blue-200 flex items-start space-x-3">
                <Music className="w-6 h-6 text-blue-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="font-bold text-sm text-blue-900">What is the Chinook Database?</h3>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Chinook is an industry-standard relational sample database representing a global digital media store. It includes media catalog items, customer accounts, invoice transactions, and staff assignments spanning over 15,000 records.
                  </p>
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
                    Contains <strong>Track</strong> (3,503 songs, unit prices, byte size), <strong>Artist</strong> (275 recording artists), <strong>Album</strong> (347 albums), <strong>Genre</strong> (25 genres), <strong>MediaType</strong> (audio formats), and <strong>PlaylistTrack</strong> (8,715 playlist items).
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs">
                    <Receipt className="w-4 h-4 text-emerald-600" />
                    <span>2. Sales & Billing (2 Tables)</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Contains <strong>Invoice</strong> (412 billing transactions with total amounts and billing addresses) and <strong>InvoiceLine</strong> (2,240 line item purchases linking tracks to invoices).
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs">
                    <Users className="w-4 h-4 text-amber-600" />
                    <span>3. Customers & Staff (2 Tables)</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Contains <strong>Customer</strong> (59 store customers across 24 countries) and <strong>Employee</strong> (8 store managers & sales support reps).
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    <span>4. Currency & Pricing Unit</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    All financial values, unit prices, and invoice totals in Chinook are stored in <strong>USD ($)</strong>. Individual music tracks are priced at $0.99 or $1.99 per track.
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
                  DataMind AI translates your natural language questions into structured SQL, executes safe queries, and dynamically renders visual charts and diagrams.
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
                  <div className="flex items-center space-x-2 text-blue-700 font-bold text-xs">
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
                  Click any question below to automatically ask the agent and run the query:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => handlePromptClick('Show top 5 artists by total tracks with a bar chart')}
                  className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition group shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-blue-700">
                    <span>1. Top Music Artists</span>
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
                    <span>2. Genre Revenue Breakdown ($ USD)</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    "Compare total sales revenue across music genres with a bar chart"
                  </p>
                </button>

                <button
                  onClick={() => handlePromptClick('Show customer distribution by country with a pie chart')}
                  className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition group shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-blue-700">
                    <span>3. Global Demographics</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    "Show customer distribution by country with a pie chart"
                  </p>
                </button>

                <button
                  onClick={() => handlePromptClick('Which top 5 cities generated the highest invoice sales revenue in USD? Show with a bar chart')}
                  className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition group shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-blue-700">
                    <span>4. Top Billing Cities</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    "Which top 5 cities generated the highest invoice sales revenue in USD?"
                  </p>
                </button>

                <button
                  onClick={() => handlePromptClick('Show total invoice sales revenue grouped by year with a line chart')}
                  className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition group shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-blue-700">
                    <span>5. Annual Sales Trajectory</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    "Show total invoice sales revenue grouped by year with a line chart"
                  </p>
                </button>

                <button
                  onClick={() => handlePromptClick('Which sales support employee generated the highest total customer invoice revenue?')}
                  className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition group shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-blue-700">
                    <span>6. Sales Rep Performance</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    "Which sales support employee generated the highest customer revenue?"
                  </p>
                </button>

                <button
                  onClick={() => handlePromptClick('What are the top 5 longest music tracks by duration in minutes?')}
                  className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition group shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-blue-700">
                    <span>7. Longest Music Tracks</span>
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
                    <span>8. Media Format Breakdown</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    "Show track count distribution across media audio formats..."
                  </p>
                </button>

                <button
                  onClick={() => handlePromptClick('Show the top 5 highest spending customers by total invoice amount with a bar chart')}
                  className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition group shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-blue-700">
                    <span>9. Top Customer LTV</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    "Show top 5 highest spending customers by total invoice amount..."
                  </p>
                </button>

                <button
                  onClick={() => handlePromptClick('Draw me the complete ER diagram for this Chinook database showing all relationships, foreign keys, and tables')}
                  className="p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-left transition group shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-blue-700">
                    <span>10. Chinook ER Diagram</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    "Draw me the complete ER diagram for this Chinook database..."
                  </p>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
