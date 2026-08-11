'use client';

import React, { useState, useEffect } from 'react';
import { Database, X, Table, Key, Link as LinkIcon, RefreshCw } from 'lucide-react';
import { TableSchema, DatabaseSchema } from '@/lib/db';

interface SchemaDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SchemaDrawer: React.FC<SchemaDrawerProps> = ({ isOpen, onClose }) => {
  const [schema, setSchema] = useState<DatabaseSchema | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTable, setActiveTable] = useState<string | null>(null);

  const fetchSchema = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/schema');
      if (res.ok) {
        const data: DatabaseSchema = await res.json();
        if (data?.tables) {
          setSchema(data);
          if (data.tables.length > 0 && !activeTable) {
            setActiveTable(data.tables[0].tableName);
          }
        }
      }
    } catch (err) {
      console.error('Failed to load schema', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchSchema();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentTable = schema?.tables.find((t) => t.tableName === activeTable);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-sm transition-opacity">
      <div className="w-full max-w-xl bg-white border-l border-slate-200 h-full flex flex-col shadow-2xl text-slate-900">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-2.5">
            <Database className="w-5 h-5 text-blue-600" />
            <h2 className="font-bold text-lg text-slate-900">Database Schema Explorer</h2>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={fetchSchema}
              disabled={loading}
              className="p-2 hover:bg-slate-200 rounded-lg text-slate-600 hover:text-slate-900 transition"
              title="Refresh Schema"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-200 rounded-lg text-slate-600 hover:text-slate-900 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Dataset Timeline & Scope Banner */}
        <div className="px-4 py-2 bg-amber-50/80 border-b border-amber-200 flex items-center justify-between text-xs text-amber-900 font-medium">
          <span className="flex items-center space-x-1.5">
            <span>📅 Sales Timeline:</span>
            <strong className="font-bold">Jan 1, 2021 – Dec 22, 2025</strong>
          </span>
          <span className="text-[11px] text-amber-800 font-bold">11 Tables • 15,000+ Records</span>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex flex-col sm:flex-row">
          {/* Table List Sidebar */}
          <div className="w-full sm:w-48 border-b sm:border-b-0 sm:border-r border-slate-200 bg-slate-50/70 p-2 overflow-x-auto sm:overflow-y-auto flex sm:flex-col gap-1 shrink-0 whitespace-nowrap sm:whitespace-normal">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-2 py-1 hidden sm:block">
              Tables ({schema?.tables.length || 0})
            </p>
            {schema?.tables.map((t) => (
              <button
                key={t.tableName}
                onClick={() => setActiveTable(t.tableName)}
                className={`flex items-center justify-between text-left px-3 py-1.5 sm:py-2 rounded-lg text-xs font-semibold transition shrink-0 ${
                  activeTable === t.tableName
                    ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center space-x-1.5 sm:space-x-2 truncate">
                  <Table className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t.tableName}</span>
                </div>
                <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded-full font-bold ml-1.5 sm:ml-0">
                  {t.rowCount}
                </span>
              </button>
            ))}
          </div>

          {/* Table Details Panel */}
          <div className="flex-1 p-3 sm:p-4 overflow-y-auto space-y-4 sm:space-y-6 bg-white min-w-0">
            {currentTable ? (
              <>
                <div className="border-b border-slate-200 pb-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-lg sm:text-xl text-slate-900 flex items-center space-x-2 truncate">
                      <Table className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 shrink-0" />
                      <span className="truncate">{currentTable.tableName}</span>
                    </h3>
                    <span className="text-[11px] sm:text-xs bg-blue-50 border border-blue-200 text-blue-700 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full font-mono font-semibold shrink-0">
                      {currentTable.rowCount} rows
                    </span>
                  </div>
                </div>

                {/* Columns Table */}
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Columns ({currentTable.columns.length})
                  </h4>
                  <div className="rounded-lg border border-slate-200 overflow-x-auto shadow-sm">
                    <table className="w-full text-xs text-left min-w-[280px]">
                      <thead className="bg-slate-100 text-slate-700 border-b border-slate-200">
                        <tr>
                          <th className="p-2">Name</th>
                          <th className="p-2">Type</th>
                          <th className="p-2">Key</th>
                          <th className="p-2">Null</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white font-mono">
                        {currentTable.columns.map((col) => (
                          <tr key={col.name} className="hover:bg-slate-50">
                            <td className="p-2 font-semibold text-slate-900 whitespace-nowrap">{col.name}</td>
                            <td className="p-2 text-blue-600 font-medium whitespace-nowrap">{col.type}</td>
                            <td className="p-2 whitespace-nowrap">
                              {col.isPrimaryKey && (
                                <span className="inline-flex items-center space-x-1 text-[10px] bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded font-bold">
                                  <Key className="w-3 h-3 text-amber-600" />
                                  <span>PK</span>
                                </span>
                              )}
                            </td>
                            <td className="p-2 text-slate-500 whitespace-nowrap">
                              {col.notNull ? 'NO' : 'YES'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Foreign Keys Section */}
                {currentTable.foreignKeys.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Foreign Key Relationships
                    </h4>
                    <div className="space-y-2">
                      {currentTable.foreignKeys.map((fk, idx) => (
                        <div
                          key={idx}
                          className="flex items-center space-x-1.5 text-xs bg-slate-50 p-2 sm:p-2.5 rounded-lg border border-slate-200 font-mono text-slate-800 shadow-sm overflow-x-auto whitespace-nowrap"
                        >
                          <LinkIcon className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{fk.column}</span>
                          <span className="text-slate-400">➔</span>
                          <span className="text-emerald-700 font-bold">{fk.referencedTable}</span>
                          <span className="text-slate-500">({fk.referencedColumn})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="py-20 text-center text-slate-400 text-sm">
                Select a table to view schema details.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
