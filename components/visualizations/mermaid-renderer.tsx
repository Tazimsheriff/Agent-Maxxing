'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Network, Download, CheckCircle2, AlertCircle } from 'lucide-react';

interface MermaidRendererProps {
  mermaidSyntax: string;
  title: string;
  explanation?: string;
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
        mermaidModule.initialize({
          startOnLoad: false,
          theme: 'dark',
          themeVariables: {
            darkMode: true,
            background: '#0f172a',
            primaryColor: '#3b82f6',
            primaryTextColor: '#f8fafc',
            primaryBorderColor: '#60a5fa',
            lineColor: '#94a3b8',
            secondaryColor: '#10b981',
            tertiaryColor: '#f59e0b',
          },
          securityLevel: 'loose',
        });

        const id = `mermaid-${Math.random().toString(36).substring(2, 9)}`;
        const cleanSyntax = mermaidSyntax
          .replace(/```mermaid/gi, '')
          .replace(/```/g, '')
          .trim();
        const { svg } = await mermaidModule.render(id, cleanSyntax);
        if (isMounted) {
          setSvgContent(svg);
          setError(null);
        }
      } catch (err: any) {
        if (isMounted) {
          console.error('Mermaid render error:', err);
          setError(err.message || 'Failed to render Mermaid diagram.');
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
    <div className="glass-card rounded-xl p-5 my-4 text-white shadow-xl border border-slate-700/60">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 border-b border-slate-700/50 pb-3">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-indigo-950/80 border border-indigo-700/60">
            <Network className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h3 className="font-semibold text-lg text-slate-100">{title}</h3>
            {explanation && <p className="text-xs text-slate-400">{explanation}</p>}
          </div>
        </div>
        {svgContent && (
          <button
            onClick={handleDownloadSVG}
            className="flex items-center space-x-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-slate-700 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download SVG</span>
          </button>
        )}
      </div>

      {/* Content */}
      {error ? (
        <div className="p-4 bg-red-950/40 border border-red-800/60 rounded-lg text-red-300 text-sm flex items-start space-x-2">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">Diagram Syntax Error</p>
            <p className="text-xs text-red-400 mt-1">{error}</p>
            <pre className="mt-2 text-xs bg-slate-900 p-2 rounded text-slate-300 overflow-x-auto">
              {mermaidSyntax}
            </pre>
          </div>
        </div>
      ) : svgContent ? (
        <div
          ref={containerRef}
          className="w-full overflow-x-auto py-4 bg-slate-950/70 rounded-lg border border-slate-800 flex justify-center items-center"
          dangerouslySetInnerHTML={{ __html: svgContent }}
        />
      ) : (
        <div className="py-12 flex justify-center items-center space-x-2 text-slate-400 text-sm">
          <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span>Generating Mermaid Diagram...</span>
        </div>
      )}
    </div>
  );
};
