'use client';

import React, { useState } from 'react';
import { Terminal, ChevronDown, ChevronUp, Clock, Table, CheckCircle2, Copy, Check } from 'lucide-react';

interface SqlAccordionProps {
  sql: string;
  executionTimeMs?: number;
  rowCount?: number;
  rows?: Record<string, any>[];
  purpose?: string;
}

export const SqlAccordion: React.FC<SqlAccordionProps> = ({
  sql,
  executionTimeMs,
  rowCount,
  rows = [],
  purpose,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const columns = rows.length > 0 ? Object.keys(rows[0]) : [];

  return (
    <div className="my-3 border border-slate-200 rounded-xl bg-white overflow-hidden text-xs text-slate-800 shadow-sm">
      {/* Header Bar */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-50 hover:bg-slate-100 transition text-left border-b border-slate-100"
      >
        <div className="flex items-center space-x-2.5 font-mono text-slate-900">
          <Terminal className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-semibold text-emerald-700">SQL Executed</span>
          {purpose && <span className="text-slate-500 truncate max-w-xs font-sans">({purpose})</span>}
        </div>
        <div className="flex items-center space-x-3 text-slate-500">
          {executionTimeMs !== undefined && (
            <div className="flex items-center space-x-1 text-slate-500 font-medium">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              <span>{executionTimeMs}ms</span>
            </div>
          )}
          {rowCount !== undefined && (
            <div className="bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-medium border border-slate-200">
              {rowCount} {rowCount === 1 ? 'row' : 'rows'}
            </div>
          )}
          {isOpen ? <ChevronUp className="w-4 h-4 text-slate-600" /> : <ChevronDown className="w-4 h-4 text-slate-600" />}
        </div>
      </button>

      {/* Accordion Body */}
      {isOpen && (
        <div className="p-4 border-t border-slate-200 bg-slate-50">
          {/* SQL Syntax Code Block */}
          <div className="relative group">
            <pre className="font-mono text-xs text-blue-300 bg-slate-900 p-3.5 rounded-lg border border-slate-800 overflow-x-auto whitespace-pre-wrap shadow-inner">
              {sql}
            </pre>
            <button
              onClick={handleCopy}
              className="absolute top-2.5 right-2.5 p-1.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 hover:text-white transition shadow-sm"
              title="Copy SQL Query"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Toggle Raw Tabular View */}
          {rows.length > 0 && (
            <div className="mt-3">
              <button
                onClick={() => setShowTable(!showTable)}
                className="flex items-center space-x-1.5 text-xs text-blue-600 hover:text-blue-700 transition font-semibold"
              >
                <Table className="w-3.5 h-3.5" />
                <span>{showTable ? 'Hide Raw Data Table' : 'Inspect Raw Data Table'}</span>
              </button>

              {showTable && (
                <div className="mt-2 overflow-x-auto max-h-60 rounded-lg border border-slate-200 bg-white shadow-sm">
                  <table className="w-full text-left border-collapse text-xs text-slate-800">
                    <thead>
                      <tr className="bg-slate-100 text-slate-800 border-b border-slate-200">
                        {columns.map((col) => (
                          <th key={col} className="p-2 font-semibold">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className="border-b border-slate-100 hover:bg-slate-50 transition"
                        >
                          {columns.map((col) => (
                            <td key={col} className="p-2 whitespace-nowrap text-slate-700 font-mono">
                              {row[col] !== null ? String(row[col]) : 'NULL'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
