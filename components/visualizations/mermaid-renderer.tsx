'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Network, Download, CheckCircle2, AlertCircle } from 'lucide-react';

interface MermaidRendererProps {
  mermaidSyntax: string;
  title: string;
  explanation?: string;
}

function sanitizeMermaidSyntax(raw: string): string {
  if (!raw) return '';
  let cleaned = raw
    .replace(/```mermaid/gi, '')
    .replace(/```erDiagram/gi, '')
    .replace(/```/g, '')
    .trim();

  // If erDiagram appears later in the string (e.g. after warning/error headers), strip text before erDiagram
  if (cleaned.includes('erDiagram')) {
    const erIndex = cleaned.indexOf('erDiagram');
    if (erIndex > 0) {
      cleaned = cleaned.substring(erIndex);
    }
  }

  if (!cleaned.startsWith('erDiagram') && !cleaned.startsWith('flowchart') && !cleaned.startsWith('graph')) {
    cleaned = `erDiagram\n${cleaned}`;
  }

  // If erDiagram: sanitize data types with parenthesized specs (e.g., NVARCHAR(160) -> NVARCHAR) and comma separators
  if (cleaned.includes('erDiagram')) {
    // Strip parenthesized type specs like NVARCHAR(160) or NUMERIC(10,2)
    cleaned = cleaned.replace(/NVARCHAR\s*\(\d+\)/gi, 'NVARCHAR');
    cleaned = cleaned.replace(/VARCHAR\s*\(\d+\)/gi, 'VARCHAR');
    cleaned = cleaned.replace(/NUMERIC\s*\(\d+,\s*\d+\)/gi, 'NUMERIC');
    cleaned = cleaned.replace(/DECIMAL\s*\(\d+,\s*\d+\)/gi, 'DECIMAL');
    cleaned = cleaned.replace(/\(\d+,\s*\d+\)/g, '');
    cleaned = cleaned.replace(/\(\d+\)/g, '');

    // Convert commas inside { ... } entity attribute blocks to newlines
    cleaned = cleaned.replace(/\{([^}]+)\}/g, (match, body) => {
      const sanitizedLines = body
        .split(/[\n,]/)
        .map((line: string) => line.trim())
        .filter(Boolean)
        .join('\n    ');
      return `{\n    ${sanitizedLines}\n  }`;
    });

    // Automatically wrap relationship labels after ":" in double quotes to prevent syntax errors
    cleaned = cleaned.replace(/:\s*([^"\n\r]+)$/gm, (match, label) => {
      const trimmed = label.trim();
      if (!trimmed) return match;
      if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
        return `: ${trimmed}`;
      }
      return `: "${trimmed}"`;
    });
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
