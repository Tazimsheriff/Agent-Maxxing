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

  const isCurrencyKey = (key: string) => {
    const k = key.toLowerCase();
    return k.includes('revenue') || k.includes('sales') || k.includes('price') || k.includes('cost') || k.includes('amount') || k.includes('subtotal') || k.includes('tax') || k.includes('discount') || k.includes('$');
  };

  const formatValue = (val: any, keyName: string = '') => {
    if (typeof val !== 'number') return String(val ?? '');
    const isCurrency = isCurrencyKey(keyName);

    if (Math.abs(val) >= 1_000_000_000) {
      return isCurrency ? `$${(val / 1_000_000_000).toFixed(2)}B USD` : `${(val / 1_000_000_000).toFixed(2)}B`;
    }
    if (Math.abs(val) >= 1_000_000) {
      return isCurrency ? `$${(val / 1_000_000).toFixed(2)}M USD` : `${(val / 1_000_000).toFixed(2)}M`;
    }
    if (Math.abs(val) >= 10_000) {
      return isCurrency ? `$${(val / 1_000).toFixed(1)}K USD` : `${(val / 1_000).toFixed(1)}K`;
    }
    if (isCurrency) {
      return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`;
    }
    return val.toLocaleString('en-US');
  };

  const formatYAxisTick = (val: any) => {
    if (typeof val !== 'number') return String(val ?? '');
    const isCurrency = normalizedYAxisKeys.some(isCurrencyKey);

    if (Math.abs(val) >= 1_000_000_000) return isCurrency ? `$${val / 1_000_000_000}B` : `${val / 1_000_000_000}B`;
    if (Math.abs(val) >= 1_000_000) return isCurrency ? `$${val / 1_000_000}M` : `${val / 1_000_000}M`;
    if (Math.abs(val) >= 1_000) return isCurrency ? `$${val / 1_000}K` : `${val / 1_000}K`;
    return isCurrency ? `$${val}` : `${val}`;
  };

  return (
    <div ref={chartRef} className="bg-white rounded-xl p-5 my-4 text-slate-900 shadow-sm border border-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
            {getChartIcon()}
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-900">{title}</h3>
            {description && <p className="text-xs text-slate-500">{description}</p>}
          </div>
        </div>
        <button
          onClick={handleDownloadSVG}
          className="flex items-center space-x-1 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium px-3 py-1.5 rounded-lg border border-slate-200 transition"
          title="Export Chart as SVG"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export</span>
        </button>
      </div>

      {/* Chart Canvas */}
      <div className={`w-full ${chartType === 'pie' && data.length > 8 ? 'h-[400px]' : 'h-72'} pt-2`}>
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'bar' ? (
            <BarChart data={data} margin={{ top: 10, right: 30, left: 10, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey={xAxisKey} stroke="#64748b" tick={{ fill: '#475569', fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fill: '#475569', fontSize: 11 }} tickFormatter={formatYAxisTick} />
              <Tooltip
                contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                formatter={(value: any, name: any) => [formatValue(value, String(name)), String(name).replace(/([A-Z])/g, ' $1').trim()]}
              />
              <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }} />
              {normalizedYAxisKeys.map((key, index) => (
                <Bar key={key} dataKey={key} fill={COLOR_PALETTE[index % COLOR_PALETTE.length]} radius={[4, 4, 0, 0]} />
              ))}
            </BarChart>
          ) : chartType === 'line' ? (
            <LineChart data={data} margin={{ top: 10, right: 30, left: 10, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey={xAxisKey} stroke="#64748b" tick={{ fill: '#475569', fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fill: '#475569', fontSize: 11 }} tickFormatter={formatYAxisTick} />
              <Tooltip
                contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                formatter={(value: any, name: any) => [formatValue(value, String(name)), String(name).replace(/([A-Z])/g, ' $1').trim()]}
              />
              <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }} />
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
            <PieChart margin={{ top: 10, right: 30, left: 30, bottom: 20 }}>
              <Tooltip
                contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                formatter={(value: any, name: any) => [formatValue(value, String(name)), String(name).replace(/([A-Z])/g, ' $1').trim()]}
              />
              <Legend wrapperStyle={{ paddingTop: '15px', fontSize: '11px', maxHeight: '90px', overflowY: 'auto' }} />
              <Pie
                data={data}
                dataKey={normalizedYAxisKeys[0] || 'value'}
                nameKey={xAxisKey}
                cx="50%"
                cy={data.length > 8 ? '38%' : '45%'}
                outerRadius={data.length > 8 ? 80 : 95}
                innerRadius={data.length > 8 ? 40 : 50}
                paddingAngle={2}
                label={({ name, percent }) => (percent && percent >= 0.03 ? `${name}: ${(percent * 100).toFixed(0)}%` : '')}
                labelLine={data.length <= 8}
              >
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLOR_PALETTE[index % COLOR_PALETTE.length]} />
                ))}
              </Pie>
            </PieChart>
          ) : (
            <ScatterChart margin={{ top: 10, right: 30, left: 10, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey={xAxisKey} stroke="#64748b" tick={{ fill: '#475569', fontSize: 11 }} name={xAxisKey} />
              <YAxis dataKey={normalizedYAxisKeys[0]} stroke="#64748b" tick={{ fill: '#475569', fontSize: 11 }} tickFormatter={formatYAxisTick} name={normalizedYAxisKeys[0]} />
              <Tooltip
                contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                formatter={(value: any, name: any) => [formatValue(value, String(name)), String(name).replace(/([A-Z])/g, ' $1').trim()]}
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
