import React, { useState } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { Image as ImageIcon, Eye, EyeOff } from 'lucide-react';
import { cn } from '../lib/utils';

interface LatencyOverTimeChartProps {
  data: any[];
}

export const LatencyOverTimeChart: React.FC<LatencyOverTimeChartProps> = ({ data }) => {
  const [visibleMetrics, setVisibleMetrics] = useState({
    min: true,
    max: true,
    median: true,
    p95: true,
    p99: true
  });

  const toggleMetric = (metric: keyof typeof visibleMetrics) => {
    setVisibleMetrics(prev => ({
      ...prev,
      [metric]: !prev[metric]
    }));
  };

  const LegendItem = ({ metric, label, color }: { metric: keyof typeof visibleMetrics, label: string, color: string }) => {
    const isVisible = visibleMetrics[metric];
    return (
      <button 
        onClick={() => toggleMetric(metric)}
        className={cn(
          "flex items-center gap-2 px-2 py-1 rounded-md transition-all hover:bg-zinc-50",
          !isVisible && "opacity-40 grayscale"
        )}
      >
        <div className="relative">
          <div className={cn("w-10 h-3 rounded-sm", color)} style={{ backgroundColor: color }}></div>
          {!isVisible && <div className="absolute inset-0 flex items-center justify-center"><EyeOff size={10} className="text-zinc-600" /></div>}
        </div>
        <span className={cn("text-xs font-medium", !isVisible && "line-through")}>{label}</span>
      </button>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-zinc-200 mb-12">
      {/* Header matching the image */}
      <div className="bg-[#4CAF50] p-4 flex items-center justify-between text-white">
        <div className="flex items-center gap-2">
          <ImageIcon size={20} />
          <h3 className="font-medium">Latency over time</h3>
        </div>
        <div className="text-[10px] uppercase tracking-wider opacity-80 font-bold">
          Click legend to toggle visibility
        </div>
      </div>
      
      <div className="p-6">
        {/* Custom Interactive Legend */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          <LegendItem metric="min" label="Min Response Time" color="#82ca9d" />
          <LegendItem metric="max" label="Max Response Time" color="#8884d8" />
          <LegendItem metric="median" label="Median Response Time" color="#f06292" />
          <LegendItem metric="p95" label="95th Percentile" color="#ba68c8" />
          <LegendItem metric="p99" label="99th Percentile" color="#ffce56" />
        </div>

        <div className="h-[500px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 100 }}>
              <CartesianGrid strokeDasharray="1 1" stroke="#e0e0e0" />
              <XAxis 
                dataKey="timestamp" 
                angle={-30} 
                textAnchor="end" 
                interval={Math.floor(data.length / 10)}
                tick={{ fontSize: 11, fill: '#666' }}
                height={80}
              />
              <YAxis tick={{ fontSize: 12, fill: '#666' }} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: '1px solid #eee', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              
              {visibleMetrics.min && (
                <Line 
                  type="monotone" 
                  dataKey="min" 
                  stroke="#82ca9d" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#82ca9d' }} 
                  activeDot={{ r: 6 }}
                  name="Min"
                  animationDuration={300}
                />
              )}
              {visibleMetrics.max && (
                <Line 
                  type="monotone" 
                  dataKey="max" 
                  stroke="#8884d8" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#8884d8' }} 
                  activeDot={{ r: 6 }}
                  name="Max"
                  animationDuration={300}
                />
              )}
              {visibleMetrics.median && (
                <Line 
                  type="monotone" 
                  dataKey="median" 
                  stroke="#f06292" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#f06292' }} 
                  activeDot={{ r: 6 }}
                  name="Median"
                  animationDuration={300}
                />
              )}
              {visibleMetrics.p95 && (
                <Line 
                  type="monotone" 
                  dataKey="p95" 
                  stroke="#ba68c8" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#ba68c8' }} 
                  activeDot={{ r: 6 }}
                  name="P95"
                  animationDuration={300}
                />
              )}
              {visibleMetrics.p99 && (
                <Line 
                  type="monotone" 
                  dataKey="p99" 
                  stroke="#ffce56" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#ffce56' }} 
                  activeDot={{ r: 6 }}
                  name="P99"
                  animationDuration={300}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
