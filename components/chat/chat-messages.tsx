'use client';

import React from 'react';
import { Message } from 'ai';
import { Bot, User, Sparkles, Database, TrendingUp, Lightbulb, Calendar } from 'lucide-react';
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
    <div className="flex-1 overflow-y-auto p-2.5 sm:p-4 md:p-6 space-y-4 sm:space-y-6">
      {messages.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center p-4 sm:p-8 max-w-2xl mx-auto space-y-4 sm:space-y-6">
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-xl shadow-blue-500/20">
            <Bot className="w-7 h-7 sm:w-9 sm:h-9 text-white" />
          </div>
          <div className="space-y-1.5 sm:space-y-2">
            <h1 className="text-xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Carnivore Conversational BI Agent
            </h1>
            <p className="text-slate-600 text-xs sm:text-sm">
              Query your Chinook database using natural language, execute real-time SQL, and instantly render interactive charts & flowcharts.
            </p>
          </div>

          {/* Quick Start Feature Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 w-full pt-2 sm:pt-4">
            <div className="glass-card p-2.5 sm:p-3 rounded-xl border border-amber-200 text-left space-y-1 bg-amber-50/60 shadow-sm">
              <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-600" />
              <p className="font-semibold text-[11px] sm:text-xs text-slate-900">2021 – 2025 Timeline</p>
              <p className="text-[10px] sm:text-[11px] text-slate-500">412 Invoices ($2.3K USD)</p>
            </div>
            <div className="glass-card p-2.5 sm:p-3 rounded-xl border border-slate-200 text-left space-y-1 bg-white shadow-sm">
              <Database className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600" />
              <p className="font-semibold text-[11px] sm:text-xs text-slate-900">Schema Discovery</p>
              <p className="text-[10px] sm:text-[11px] text-slate-500">11 Tables & relations</p>
            </div>
            <div className="glass-card p-2.5 sm:p-3 rounded-xl border border-slate-200 text-left space-y-1 bg-white shadow-sm">
              <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600" />
              <p className="font-semibold text-[11px] sm:text-xs text-slate-900">Dynamic Charts</p>
              <p className="text-[10px] sm:text-[11px] text-slate-500">Bar, Line, Pie & Scatter</p>
            </div>
            <div className="glass-card p-2.5 sm:p-3 rounded-xl border border-slate-200 text-left space-y-1 bg-white shadow-sm">
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-600" />
              <p className="font-semibold text-[11px] sm:text-xs text-slate-900">Mermaid ERDs</p>
              <p className="text-[10px] sm:text-[11px] text-slate-500">Entity relationship diagrams</p>
            </div>
          </div>
        </div>
      ) : (
        messages.map((message) => {
          const isUser = message.role === 'user';

          // Extract tool results from message.toolInvocations, message.parts, or message.annotations (deduplicated)
          const seenKeys = new Set<string>();
          const toolResults: { toolName: string; result: any }[] = [];

          const addToolResult = (toolName: string, result: any, toolCallId?: string) => {
            if (!result) return;
            const key = toolCallId || `${toolName}-${result.title || result.sql || result.headline || JSON.stringify(result).slice(0, 100)}`;
            if (seenKeys.has(key)) return;
            seenKeys.add(key);
            toolResults.push({ toolName, result });
          };

          if (message.toolInvocations) {
            message.toolInvocations.forEach((inv: any) => {
              const res = inv.result || (inv.state === 'result' ? inv.result : null);
              addToolResult(inv.toolName, res, inv.toolCallId);
            });
          }

          if ((message as any).parts) {
            (message as any).parts.forEach((part: any) => {
              if (part.type === 'tool-invocation' && part.toolInvocation) {
                const inv = part.toolInvocation;
                const res = inv.result || (inv.state === 'result' ? inv.result : null);
                addToolResult(inv.toolName, res, inv.toolCallId);
              }
            });
          }

          if (message.annotations && Array.isArray(message.annotations)) {
            const flatAnnotations = message.annotations.flat(3);
            flatAnnotations.forEach((ann: any) => {
              if (ann && typeof ann === 'object') {
                const res = ann.result || (ann.chartType || ann.mermaidSyntax || ann.sql || ann.headline ? ann : null);
                const name = ann.toolName || ann.type || '';
                addToolResult(name, res, ann.toolCallId);
              }
            });
          }

          return (
            <div
              key={message.id}
              className={`flex items-start space-x-2.5 sm:space-x-3.5 ${
                isUser ? 'justify-end' : 'justify-start'
              }`}
            >
              {!isUser && (
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shrink-0 shadow-md shadow-blue-500/20">
                  <Bot className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-3xl rounded-2xl p-3 sm:p-4 shadow-sm min-w-0 ${
                  isUser
                    ? 'bg-blue-600 text-white rounded-tr-none'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'
                }`}
              >
                {/* Text Content */}
                {message.content && (
                  <div
                    className="prose prose-slate max-w-none text-xs sm:text-sm leading-relaxed overflow-x-auto"
                    dangerouslySetInnerHTML={{
                      __html: marked.parse(
                        message.content.replace(/```(?:mermaid|erDiagram)?\s*(erDiagram[\s\S]*?)```/gi, '').trim() || message.content
                      ) as string,
                    }}
                  />
                )}

                {/* Render Mermaid ER Diagram if detected in message text */}
                {!isUser && message.content && (message.content.includes('erDiagram') || message.content.includes('```mermaid')) && (
                  <MermaidRenderer
                    key={`text-mermaid-${message.id}`}
                    mermaidSyntax={
                      (message.content.match(/```(?:mermaid|erDiagram)?\s*(erDiagram[\s\S]*?)```/i) ||
                        message.content.match(/(erDiagram[\s\S]+)/i))?.[1]?.trim() || message.content
                    }
                    title="Chinook Database ER Diagram"
                    explanation="Visual entity-relationship diagram illustrating primary keys, foreign keys, and 11 database tables."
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

                  // 2. generate_flowchart / mermaid / ER diagram (MUST BE CHECKED BEFORE generate_chart!)
                  if (
                    nameLower.includes('flow') ||
                    nameLower.includes('mermaid') ||
                    nameLower.includes('diagram') ||
                    result?.mermaidSyntax ||
                    result?.diagram
                  ) {
                    return (
                      <MermaidRenderer
                        key={`tool-${idx}`}
                        mermaidSyntax={result.mermaidSyntax || result.diagram || ''}
                        title={result.title || 'Chinook Database ER Diagram'}
                        explanation={result.explanation}
                      />
                    );
                  }

                  // 3. generate_chart (Recharts Bar/Line/Pie/Scatter)
                  if (
                    nameLower === 'generatechart' ||
                    (nameLower.includes('chart') && !nameLower.includes('flowchart')) ||
                    result?.chartType ||
                    (result?.data && !result?.mermaidSyntax)
                  ) {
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

                  // 4. explain_data
                  if (nameLower.includes('explain') || result?.headline || result?.keyTakeaways) {
                    return (
                      <div key={`tool-${idx}`} className="my-4 p-4 rounded-xl border border-amber-200 bg-amber-50/80">
                        <div className="flex items-center space-x-2 text-amber-800 font-semibold text-sm mb-2">
                          <Lightbulb className="w-4 h-4 text-amber-600" />
                          <span>{result.headline || 'Executive Insights'}</span>
                        </div>
                        {result.keyTakeaways?.length > 0 && (
                          <ul className="space-y-1 my-2 text-xs text-slate-700 list-disc list-inside">
                            {result.keyTakeaways.map((takeaway: string, tIdx: number) => (
                              <li key={tIdx}>{takeaway}</li>
                            ))}
                          </ul>
                        )}
                        {result.detailedExplanation && (
                          <p className="text-xs text-slate-600 mt-2">{result.detailedExplanation}</p>
                        )}
                      </div>
                    );
                  }

                  return null;
                })}
              </div>

              {isUser && (
                <div className="w-8 h-8 rounded-lg bg-slate-200 border border-slate-300 flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-slate-700" />
                </div>
              )}
            </div>
          );
        })
      )}

      {/* Processing Indicator */}
      {isLoading && (
        <div className="flex items-center space-x-3 text-slate-600 text-xs py-2">
          <div className="w-6 h-6 rounded-lg bg-blue-100 flex items-center justify-center border border-blue-200">
            <Bot className="w-4 h-4 text-blue-600 animate-spin" />
          </div>
          <span>Carnivore Agent is executing query logic & compiling visualizations...</span>
        </div>
      )}
    </div>
  );
};
