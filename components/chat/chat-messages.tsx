'use client';

import React from 'react';
import { Message } from 'ai';
import { Bot, User, Sparkles, Database, TrendingUp, Lightbulb } from 'lucide-react';
import { ChartRenderer } from '@/components/visualizations/chart-renderer';
import { MermaidRenderer } from '@/components/visualizations/mermaid-renderer';
import { SqlAccordion } from '@/components/ui/sql-accordion';
import { marked } from 'marked';

interface ChatMessagesProps {
  messages: Message[];
  isLoading: boolean;
}

export const ChatMessages: React.FC<ChatMessagesProps> = ({ messages, isLoading }) => {
  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
      {messages.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center p-8 max-w-2xl mx-auto space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-xl shadow-blue-500/20 animate-pulse-glow">
            <Bot className="w-9 h-9 text-white" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-slate-100 tracking-tight">
              DataMind Conversational BI Agent
            </h1>
            <p className="text-slate-400 text-sm">
              Query your SQLite database using natural language, execute real-time SQL, and instantly render interactive charts & flowcharts.
            </p>
          </div>

          {/* Quick Start Feature Badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 w-full pt-4">
            <div className="glass-card p-3 rounded-xl border border-slate-800 text-left space-y-1">
              <Database className="w-4 h-4 text-blue-400" />
              <p className="font-semibold text-xs text-slate-200">Schema Discovery</p>
              <p className="text-[11px] text-slate-400">Automatic ER & column detection</p>
            </div>
            <div className="glass-card p-3 rounded-xl border border-slate-800 text-left space-y-1">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <p className="font-semibold text-xs text-slate-200">Dynamic Charts</p>
              <p className="text-[11px] text-slate-400">Bar, Line, Pie & Scatter plots</p>
            </div>
            <div className="glass-card p-3 rounded-xl border border-slate-800 text-left space-y-1">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <p className="font-semibold text-xs text-slate-200">Mermaid ERDs</p>
              <p className="text-[11px] text-slate-400">Visual process flows & diagrams</p>
            </div>
            <div className="glass-card p-3 rounded-xl border border-slate-800 text-left space-y-1">
              <Lightbulb className="w-4 h-4 text-amber-400" />
              <p className="font-semibold text-xs text-slate-200">SQL Transparency</p>
              <p className="text-[11px] text-slate-400">Safe read-only query inspection</p>
            </div>
          </div>
        </div>
      ) : (
        messages.map((message) => {
          const isUser = message.role === 'user';

          // Extract tool results from message.toolInvocations, message.parts, or message.annotations (with flattening)
          const toolResults: { toolName: string; result: any }[] = [];

          if (message.toolInvocations) {
            message.toolInvocations.forEach((inv: any) => {
              const res = inv.result || (inv.state === 'result' ? inv.result : null);
              if (res) {
                toolResults.push({ toolName: inv.toolName, result: res });
              }
            });
          }

          if ((message as any).parts) {
            (message as any).parts.forEach((part: any) => {
              if (part.type === 'tool-invocation' && part.toolInvocation) {
                const inv = part.toolInvocation;
                const res = inv.result || (inv.state === 'result' ? inv.result : null);
                if (res) {
                  toolResults.push({ toolName: inv.toolName, result: res });
                }
              }
            });
          }

          if (message.annotations && Array.isArray(message.annotations)) {
            const flatAnnotations = message.annotations.flat(3);
            flatAnnotations.forEach((ann: any) => {
              if (ann && typeof ann === 'object') {
                const res = ann.result || (ann.chartType || ann.mermaidSyntax || ann.sql || ann.headline ? ann : null);
                const name = ann.toolName || ann.type || '';
                if (res) {
                  toolResults.push({
                    toolName: name,
                    result: res,
                  });
                }
              }
            });
          }

          return (
            <div
              key={message.id}
              className={`flex items-start space-x-3.5 ${
                isUser ? 'justify-end' : 'justify-start'
              }`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shrink-0 shadow-md shadow-blue-500/20">
                  <Bot className="w-5 h-5 text-white" />
                </div>
              )}

              <div
                className={`max-w-3xl rounded-2xl p-4 shadow-lg ${
                  isUser
                    ? 'bg-blue-600 text-white rounded-tr-none'
                    : 'glass-card border border-slate-800 text-slate-200 rounded-tl-none'
                }`}
              >
                {/* Text Content */}
                {message.content && (
                  <div
                    className="prose prose-invert max-w-none text-sm leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: marked.parse(message.content) as string }}
                  />
                )}

                {/* Render Tool Invocations & Annotations */}
                {toolResults.map(({ toolName, result }, idx) => {
                  const nameLower = (toolName || '').toLowerCase().replace(/[-_]/g, '');

                  // 1. execute_query
                  if (nameLower.includes('execute') || nameLower.includes('query') || result?.sql) {
                    return (
                      <SqlAccordion
                        key={`tool-${idx}`}
                        sql={result.sql || ''}
                        executionTimeMs={result.executionTimeMs}
                        rowCount={result.rowCount}
                        rows={result.rows}
                        purpose={result.purpose}
                      />
                    );
                  }

                  // 2. generate_chart
                  if (nameLower.includes('chart') || result?.chartType || result?.data) {
                    return (
                      <ChartRenderer
                        key={`tool-${idx}`}
                        chartType={result.chartType || 'bar'}
                        title={result.title || 'Data Visualization'}
                        description={result.description}
                        xAxisKey={result.xAxisKey || 'name'}
                        yAxisKeys={result.yAxisKeys || ['value']}
                        data={result.data || []}
                      />
                    );
                  }

                  // 3. generate_flowchart (Mermaid)
                  if (nameLower.includes('flow') || nameLower.includes('mermaid') || result?.mermaidSyntax) {
                    return (
                      <MermaidRenderer
                        key={`tool-${idx}`}
                        mermaidSyntax={result.mermaidSyntax || ''}
                        title={result.title || 'Diagram'}
                        explanation={result.explanation}
                      />
                    );
                  }

                  // 4. explain_data
                  if (nameLower.includes('explain') || result?.headline || result?.keyTakeaways) {
                    return (
                      <div key={`tool-${idx}`} className="my-4 glass-card p-4 rounded-xl border border-amber-500/30 bg-amber-950/20">
                        <div className="flex items-center space-x-2 text-amber-400 font-semibold text-sm mb-2">
                          <Lightbulb className="w-4 h-4" />
                          <span>{result.headline || 'Executive Insights'}</span>
                        </div>
                        {result.keyTakeaways?.length > 0 && (
                          <ul className="space-y-1 my-2 text-xs text-slate-300 list-disc list-inside">
                            {result.keyTakeaways.map((takeaway: string, tIdx: number) => (
                              <li key={tIdx}>{takeaway}</li>
                            ))}
                          </ul>
                        )}
                        {result.detailedExplanation && (
                          <p className="text-xs text-slate-400 mt-2">{result.detailedExplanation}</p>
                        )}
                      </div>
                    );
                  }

                  return null;
                })}
              </div>

              {isUser && (
                <div className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-slate-200" />
                </div>
              )}
            </div>
          );
        })
      )}

      {/* Processing Indicator */}
      {isLoading && (
        <div className="flex items-center space-x-3 text-slate-400 text-xs py-2">
          <div className="w-6 h-6 rounded-lg bg-blue-600/30 flex items-center justify-center">
            <Bot className="w-4 h-4 text-blue-400 animate-spin" />
          </div>
          <span>DataMind Agent is executing query logic & compiling visualizations...</span>
        </div>
      )}
    </div>
  );
};
