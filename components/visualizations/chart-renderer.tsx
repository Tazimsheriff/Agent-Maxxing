'use client';

import React, { useRef } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { BarChart3, LineChart as LineIcon, PieChart as PieIcon, ScatterChart as ScatterIcon, Download } from 'lucide-react';

interface ChartProps {
  chartType: 'bar' | 'line' | 'pie' | 'scatter';
  title: string;
  description?: string;
  xAxisKey: string;
  yAxisKeys: string[];
  data: Record<string, any>[];
}

const COLOR_PALETTE = [
  '#3b82f6', // Bright Blue
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ec4899', // Pink
  '#8b5cf6', // Purple
  '#06b6d4', // Cyan
];

export const ChartRenderer: React.FC<ChartProps> = ({
  chartType,
  title,
  description,
  xAxisKey,
  yAxisKeys,
  data,
}) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const normalizedYAxisKeys = Array.isArray(yAxisKeys)
    ? yAxisKeys
    : typeof yAxisKeys === 'string'
    ? [yAxisKeys]
    : ['value'];

  const getChartIcon = () => {
    switch (chartType) {
      case 'bar':
        return <BarChart3 className="w-5 h-5 text-blue-400" />;
      case 'line':
        return <LineIcon className="w-5 h-5 text-emerald-400" />;
      case 'pie':
        return <PieIcon className="w-5 h-5 text-amber-400" />;
      case 'scatter':
        return <ScatterIcon className="w-5 h-5 text-purple-400" />;
    }
  };

  const handleDownloadSVG = () => {
    if (!chartRef.current) return;
    const svgElement = chartRef.current.querySelector('svg');
    if (!svgElement) return;

    const svgData = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);
    const downloadLink = document.createElement('a');
    downloadLink.href = svgUrl;
    downloadLink.download = `${title.toLowerCase().replace(/\s+/g, '_')}_chart.svg`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  return (
    <div ref={chartRef} className="glass-card rounded-xl p-5 my-4 text-white shadow-xl border border-slate-700/60">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 border-b border-slate-700/50 pb-3">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-slate-800/80 border border-slate-700">
            {getChartIcon()}
          </div>
          <div>
            <h3 className="font-semibold text-lg text-slate-100">{title}</h3>
            {description && <p className="text-xs text-slate-400">{description}</p>}
          </div>
        </div>
        <button
          onClick={handleDownloadSVG}
          className="flex items-center space-x-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-slate-700 transition"
          title="Export Chart as SVG"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export</span>
        </button>
      </div>

      {/* Chart Canvas */}
      <div className="w-full h-72 pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'bar' ? (
            <BarChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey={xAxisKey} stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px' }}
              />
              <Legend wrapperStyle={{ paddingTop: '10px' }} />
              {normalizedYAxisKeys.map((key, index) => (
                <Bar key={key} dataKey={key} fill={COLOR_PALETTE[index % COLOR_PALETTE.length]} radius={[4, 4, 0, 0]} />
              ))}
            </BarChart>
          ) : chartType === 'line' ? (
            <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey={xAxisKey} stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px' }}
              />
              <Legend wrapperStyle={{ paddingTop: '10px' }} />
              {normalizedYAxisKeys.map((key, index) => (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={COLOR_PALETTE[index % COLOR_PALETTE.length]}
                  strokeWidth={3}
                  dot={{ r: 4, fill: COLOR_PALETTE[index % COLOR_PALETTE.length] }}
                />
              ))}
            </LineChart>
          ) : chartType === 'pie' ? (
            <PieChart margin={{ top: 10, right: 30, left: 0, bottom: 10 }}>
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px' }}
              />
              <Legend />
              <Pie
                data={data}
                dataKey={normalizedYAxisKeys[0] || 'value'}
                nameKey={xAxisKey}
                cx="50%"
                cy="50%"
                outerRadius={90}
                innerRadius={45}
                paddingAngle={4}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              >
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLOR_PALETTE[index % COLOR_PALETTE.length]} />
                ))}
              </Pie>
            </PieChart>
          ) : (
            <ScatterChart margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey={xAxisKey} stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} name={xAxisKey} />
              <YAxis dataKey={normalizedYAxisKeys[0]} stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} name={normalizedYAxisKeys[0]} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px' }}
                cursor={{ strokeDasharray: '3 3' }}
              />
              <Scatter name={title} data={data} fill="#8b5cf6" />
            </ScatterChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};
