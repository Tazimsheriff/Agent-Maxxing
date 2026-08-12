'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Network, Download, CheckCircle2, AlertCircle } from 'lucide-react';

interface MermaidRendererProps {
  mermaidSyntax: string;
  title: string;
  explanation?: string;
}

const KNOWN_TYPES = new Set([
  'INTEGER', 'INT', 'BIGINT', 'SMALLINT', 'TINYINT',
  'NVARCHAR', 'VARCHAR', 'TEXT', 'CHAR', 'STRING',
  'NUMERIC', 'DECIMAL', 'FLOAT', 'DOUBLE', 'REAL', 'NUMBER',
  'DATETIME', 'DATE', 'TIMESTAMP', 'TIME',
  'BOOLEAN', 'BOOL', 'BLOB', 'UUID'
]);

const REL_OP_REGEX = /(?:\|\||o\{|\}\||\}o|\|\{|o\|)\s*--\s*(?:\|\||o\{|\}\||\}o|\|\{|\||o)/;

function sanitizeMermaidSyntax(raw: string): string {
  if (!raw) return 'erDiagram\n';

  // 1. Normalize line breaks: replace CRLF (\r\n) and CR (\r) with standard LF (\n)
  let cleaned = raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/```mermaid/gi, '')
    .replace(/```erDiagram/gi, '')
    .replace(/```/g, '')
    .trim();

  // 2. Extract erDiagram block strictly starting from "erDiagram" keyword on a line boundary
  const erMatch = cleaned.match(/(?:^|\n)\s*(erDiagram\b[\s\S]*)/i);
  if (erMatch) {
    cleaned = erMatch[1].trim();
  } else if (!cleaned.startsWith('flowchart') && !cleaned.startsWith('graph')) {
    cleaned = `erDiagram\n${cleaned}`;
  }

  // Stop at prose section headers if LLM included prose after diagram
  const stopIdx = cleaned.search(/\n#{1,3}\s/);
  if (stopIdx > 0) {
    cleaned = cleaned.substring(0, stopIdx);
  }

  if (cleaned.startsWith('erDiagram') || cleaned.includes('erDiagram')) {
    cleaned = cleaned.replace(/^erDiagram\b/i, '').trim();

    cleaned = cleaned.replace(/NVARCHAR\s*\(\d+\)/gi, 'NVARCHAR');
    cleaned = cleaned.replace(/VARCHAR\s*\(\d+\)/gi, 'VARCHAR');
    cleaned = cleaned.replace(/NUMERIC\s*\(\d+,\s*\d+\)/gi, 'NUMERIC');
    cleaned = cleaned.replace(/DECIMAL\s*\(\d+,\s*\d+\)/gi, 'DECIMAL');
    cleaned = cleaned.replace(/\(\d+,\s*\d+\)/g, '');
    cleaned = cleaned.replace(/\(\d+\)/g, '');

    cleaned = cleaned.replace(/([A-Za-z0-9_]+)\s*\{\s*([A-Za-z0-9_]+)/g, '$1 {\n    $2');

    cleaned = cleaned.replace(/\{([^}]+)\}/g, (match, body) => {
      const rawLines = body.split('\n').map((l: string) => l.trim()).filter(Boolean);
      const sanitizedAttrLines: string[] = [];

      for (const line of rawLines) {
        const parts = (line.includes(',') && !line.includes('"') && !line.includes("'"))
          ? line.split(',').map((p: string) => p.trim()).filter(Boolean)
          : [line];

        for (let attr of parts) {
          const tokens = attr.split(/\s+/).filter(Boolean);
          if (tokens.length === 0) continue;

          if (tokens.length >= 2) {
            const firstUpper = tokens[0].toUpperCase();
            const secondUpper = tokens[1].toUpperCase();

            if (!KNOWN_TYPES.has(firstUpper) && KNOWN_TYPES.has(secondUpper)) {
              const attrName = tokens[0];
              tokens[0] = secondUpper;
              tokens[1] = attrName;
            }
          }
          sanitizedAttrLines.push(tokens.join(' '));
        }
      }

      return `{\n    ${sanitizedAttrLines.join('\n    ')}\n  }`;
    });

    const lines = cleaned.split('\n');
    const finalLines: string[] = ['erDiagram'];
    let insideBlock = false;

    for (let line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.toLowerCase() === 'erdiagram') {
        continue;
      }

      const entityOpenMatch = trimmed.match(/^([A-Za-z0-9_]+)\s*\{$/);
      if (entityOpenMatch) {
        insideBlock = true;
        finalLines.push(`${entityOpenMatch[1]} {`);
        continue;
      }

      if (trimmed === '}') {
        insideBlock = false;
        finalLines.push('}');
        continue;
      }

      if (insideBlock) {
        finalLines.push(`    ${trimmed}`);
        continue;
      }

      // Match relationship: LeftEntity Operator RightEntity [: "label"]
      // Requires operator to contain dashes `--`
      let fixedLine = trimmed
        .replace(/\|\|--o$/g, '||--o{')
        .replace(/\|\|--\|$/g, '||--|{')
        .replace(/\|\|--$/g, '||--||');

      const relMatch = fixedLine.match(/^([A-Za-z0-9_]+)\s*(\S*--\S*)\s*([A-Za-z0-9_]+)(?:\s*:\s*(.*))?$/);
      if (relMatch) {
        const leftEntity = relMatch[1];
        let relOp = relMatch[2];
        const rightEntity = relMatch[3];
        let label = relMatch[4] ? relMatch[4].trim() : 'relates to';

        if (leftEntity.length <= 1 || rightEntity.length <= 1) {
          continue; // Discard malformed single-letter entities from broken operators
        }

        if (!REL_OP_REGEX.test(relOp)) {
          relOp = '||--o{';
        }

        if (!label.startsWith('"') || !label.endsWith('"')) {
          label = `"${label.replace(/"/g, '')}"`;
        }

        finalLines.push(`  ${leftEntity} ${relOp} ${rightEntity} : ${label}`);
        continue;
      }

      // Any unrecognized line outside entity blocks is DISCARDED!
    }

    cleaned = finalLines.join('\n');
  }

  return cleaned;
}

export const MermaidRenderer: React.FC<MermaidRendererProps> = ({
  mermaidSyntax,
  title,
  explanation,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgContent, setSvgContent] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function renderMermaid() {
      try {
        const mermaidModule = (await import('mermaid')).default;
        
        // Prevent default Mermaid error overlay in browser console/window
        mermaidModule.parseError = (err: any) => {
          console.warn('Mermaid parse warning:', err);
        };

        mermaidModule.initialize({
          startOnLoad: false,
          theme: 'default',
          themeVariables: {
            darkMode: false,
            background: '#ffffff',
            primaryColor: '#3b82f6',
            primaryTextColor: '#0f172a',
            primaryBorderColor: '#2563eb',
            lineColor: '#475569',
            secondaryColor: '#10b981',
            tertiaryColor: '#f59e0b',
            fontFamily: 'Inter, system-ui, sans-serif',
          },
          securityLevel: 'loose',
        });

        const id = `mermaid-${Math.random().toString(36).substring(2, 9)}`;
        const cleanSyntax = sanitizeMermaidSyntax(mermaidSyntax);
        
        const { svg } = await mermaidModule.render(id, cleanSyntax);
        if (isMounted) {
          setSvgContent(svg);
          setError(null);
        }
      } catch (err: any) {
        if (isMounted) {
          console.warn('Mermaid render caught error:', err);
          setError(err.message || 'Unable to parse diagram syntax.');
        }
      }
    }

    if (mermaidSyntax) {
      renderMermaid();
    }

    return () => {
      isMounted = false;
    };
  }, [mermaidSyntax]);

  const handleDownloadSVG = () => {
    if (!svgContent) return;
    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title.toLowerCase().replace(/\s+/g, '_')}_diagram.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-xl p-5 my-4 text-slate-900 shadow-sm border border-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-indigo-50 border border-indigo-200">
            <Network className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-900">{title}</h3>
            {explanation && <p className="text-xs text-slate-500">{explanation}</p>}
          </div>
        </div>
        {svgContent && (
          <button
            onClick={handleDownloadSVG}
            className="flex items-center space-x-1 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium px-3 py-1.5 rounded-lg border border-slate-200 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export SVG</span>
          </button>
        )}
      </div>

      {/* Content */}
      {error ? (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-start space-x-2">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Diagram Rendering Warning</p>
            <p className="text-xs text-red-600 mt-1">{error}</p>
            <pre className="mt-2 text-xs bg-slate-100 p-2 rounded text-slate-800 overflow-x-auto font-mono">
              {mermaidSyntax}
            </pre>
          </div>
        </div>
      ) : svgContent ? (
        <div
          ref={containerRef}
          className="w-full overflow-x-auto py-6 px-4 bg-slate-50 rounded-xl border border-slate-200 flex justify-center items-center"
          dangerouslySetInnerHTML={{ __html: svgContent }}
        />
      ) : (
        <div className="py-12 flex justify-center items-center space-x-2 text-slate-500 text-sm font-medium">
          <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <span>Rendering Interactive ER Diagram...</span>
        </div>
      )}
    </div>
  );
};
