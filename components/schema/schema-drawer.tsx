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
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="w-full max-w-xl bg-slate-900 border-l border-slate-800 h-full flex flex-col shadow-2xl text-slate-100">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center space-x-2.5">
            <Database className="w-5 h-5 text-blue-400" />
            <h2 className="font-bold text-lg">Database Schema Explorer</h2>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={fetchSchema}
              disabled={loading}
              className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition"
              title="Refresh Schema"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex">
          {/* Table List Sidebar */}
          <div className="w-48 border-r border-slate-800 bg-slate-950/60 p-2 overflow-y-auto space-y-1">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-2 py-1">
              Tables ({schema?.tables.length || 0})
            </p>
            {schema?.tables.map((t) => (
              <button
                key={t.tableName}
                onClick={() => setActiveTable(t.tableName)}
                className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-lg text-xs font-medium transition ${
                  activeTable === t.tableName
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-2 truncate">
                  <Table className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t.tableName}</span>
                </div>
                <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded-full">
                  {t.rowCount}
                </span>
              </button>
            ))}
          </div>

          {/* Table Details Panel */}
          <div className="flex-1 p-4 overflow-y-auto space-y-6">
            {currentTable ? (
              <>
                <div className="border-b border-slate-800 pb-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-xl text-white flex items-center space-x-2">
                      <Table className="w-5 h-5 text-blue-400" />
                      <span>{currentTable.tableName}</span>
                    </h3>
                    <span className="text-xs bg-blue-950 border border-blue-800 text-blue-300 px-2.5 py-1 rounded-full font-mono">
                      {currentTable.rowCount} total rows
                    </span>
                  </div>
                </div>

                {/* Columns Table */}
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Columns ({currentTable.columns.length})
                  </h4>
                  <div className="rounded-lg border border-slate-800 overflow-hidden">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-800/80 text-slate-300 border-b border-slate-700">
                        <tr>
                          <th className="p-2">Name</th>
                          <th className="p-2">Type</th>
                          <th className="p-2">Key</th>
                          <th className="p-2">Null</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800 bg-slate-900/60 font-mono">
                        {currentTable.columns.map((col) => (
                          <tr key={col.name} className="hover:bg-slate-800/40">
                            <td className="p-2 font-medium text-slate-200">{col.name}</td>
                            <td className="p-2 text-blue-400">{col.type}</td>
                            <td className="p-2">
                              {col.isPrimaryKey && (
                                <span className="inline-flex items-center space-x-1 text-[10px] bg-amber-950 text-amber-300 border border-amber-800 px-1.5 py-0.5 rounded">
                                  <Key className="w-3 h-3 text-amber-400" />
                                  <span>PK</span>
                                </span>
                              )}
                            </td>
                            <td className="p-2 text-slate-400">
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
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Foreign Key Relationships
                    </h4>
                    <div className="space-y-2">
                      {currentTable.foreignKeys.map((fk, idx) => (
                        <div
                          key={idx}
                          className="flex items-center space-x-2 text-xs bg-slate-800/60 p-2.5 rounded-lg border border-slate-700/60 font-mono text-slate-300"
                        >
                          <LinkIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>{fk.column}</span>
                          <span className="text-slate-500">➔</span>
                          <span className="text-emerald-400 font-bold">{fk.referencedTable}</span>
                          <span className="text-slate-400">({fk.referencedColumn})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="py-20 text-center text-slate-500 text-sm">
                Select a table to view schema details.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
