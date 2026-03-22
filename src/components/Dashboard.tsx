import React, { useMemo, useState } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, ReferenceLine 
} from 'recharts';
import { 
  Activity, Clock, CheckCircle2, AlertCircle, ArrowLeft, BarChart3, Zap, Target, ChevronDown 
} from 'lucide-react';
import { motion } from 'motion/react';
import { ArtilleryReport } from '../types';
import { cn } from '../lib/utils';
import { LatencyOverTimeChart } from './LatencyOverTimeChart';
import { StatusCodePieChart } from './StatusCodePieChart';

interface DashboardProps {
  report: ArtilleryReport;
  onBack: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ report, onBack }) => {
  const aggregate = report.aggregate;
  
  // More robust counter extraction
  const totalRequests = aggregate.counters['http.requests'] || aggregate.counters['browser.http_requests'] || 0;
  const vusersCreated = aggregate.counters['vusers.created'] || 0;
  
  // Success count: look for 200 or 2xx codes in various formats
  const successCount = (Object.entries(aggregate.counters) as [string, number][])
    .filter(([key]) => key.includes('.codes.200') || key.includes('.codes.2xx') || key.endsWith('.200'))
    .reduce((sum, [_, val]) => sum + val, 0);
    
  const successRate = totalRequests > 0 ? (successCount / totalRequests) * 100 : 0;
  
  // Latency extraction: try common keys
  const defaultMetric = Object.keys(aggregate.summaries).find(k => 
    k === 'http.response_time' || 
    k.includes('playwright.step') || 
    k.includes('browser.page.TTFB')
  ) || Object.keys(aggregate.summaries)[0];

  const [selectedMetric, setSelectedMetric] = useState(defaultMetric);

  const responseTime = aggregate.summaries[selectedMetric] || {
    min: 0, max: 0, median: 0, p95: 0, p99: 0, count: 0
  };

  const chartData = useMemo(() => {
    return report.intermediate.map((item, index) => {
      const rt = item.summaries[selectedMetric] || 
                 { median: 0, p95: 0, p99: 0 };
                 
      const requests = item.counters['http.requests'] || item.counters['browser.http_requests'] || 0;
      const errors = (Object.entries(item.counters) as [string, number][])
        .filter(([key]) => key.includes('.codes.4') || key.includes('.codes.5'))
        .reduce((sum, [_, val]) => sum + val, 0);
      
      // Handle period which can be string or number
      const period = typeof item.period === 'string' ? parseInt(item.period) : item.period;
      const startTime = typeof report.intermediate[0].period === 'string' 
        ? parseInt(report.intermediate[0].period) 
        : report.intermediate[0].period;
      
      const relativeTime = period ? (period - startTime) / 1000 : index * 10;
      
      // Format timestamp for X-axis if period is available
      const timestamp = period ? new Date(period).toLocaleString() : `${index * 10}s`;

      const vusersCreated = item.counters['vusers.created'] || 0;
      const vusersCompleted = item.counters['vusers.completed'] || 0;
      const vusersActive = vusersCreated - vusersCompleted;

      return {
        time: relativeTime,
        timestamp,
        min: rt.min || 0,
        max: rt.max || 0,
        median: rt.median || 0,
        p95: rt.p95 || 0,
        p99: rt.p99 || 0,
        rps: requests / 10, // Assuming 10s intervals for RPS display
        errors: errors / 10,
        vusers: vusersActive > 0 ? vusersActive : 0,
      };
    });
  }, [report, selectedMetric]);

  const statusCodeData = useMemo(() => {
    return (Object.entries(aggregate.counters) as [string, number][])
      .filter(([key]) => key.includes('.codes.'))
      .map(([key, count]) => ({
        name: key.split('.').pop() || 'Unknown',
        value: count
      }));
  }, [aggregate.counters]);

  const scenarioData = useMemo(() => {
    return (Object.entries(aggregate.summaries) as [string, any][])
      .filter(([key]) => !key.includes('http.response_time') && !key.includes('browser.page.'))
      .map(([key, summary]) => ({
        name: key,
        median: summary.median,
        p95: summary.p95,
        p99: summary.p99,
        count: summary.count
      }))
      .sort((a, b) => b.median - a.median);
  }, [aggregate.summaries]);

  const testDuration = useMemo(() => {
    if (report.intermediate.length < 2) return '0s';
    
    const firstPeriod = typeof report.intermediate[0].period === 'string' 
      ? parseInt(report.intermediate[0].period) 
      : report.intermediate[0].period;
    const lastPeriod = typeof report.intermediate[report.intermediate.length - 1].period === 'string' 
      ? parseInt(report.intermediate[report.intermediate.length - 1].period) 
      : report.intermediate[report.intermediate.length - 1].period;
      
    const diffMs = lastPeriod - firstPeriod;
    const seconds = Math.floor(diffMs / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    
    if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`;
    }
    return `${seconds}s`;
  }, [report.intermediate]);

  const StatCard = ({ title, value, icon: Icon, color, subValue }: any) => (
    <motion.div 
      whileHover={{ y: -4 }}
      className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm flex flex-col gap-4"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-zinc-500 uppercase tracking-wider">{title}</span>
        <div className={cn("p-2 rounded-xl", color)}>
          <Icon size={20} />
        </div>
      </div>
      <div>
        <div className="text-3xl font-bold text-zinc-900 tracking-tight">{value}</div>
        {subValue && <div className="text-sm text-zinc-400 mt-1">{subValue}</div>}
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FA] p-8">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-12">
          <div className="flex items-center gap-4">
            <button 
              onClick={onBack}
              className="p-2 hover:bg-white rounded-xl border border-transparent hover:border-zinc-200 transition-all text-zinc-500"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-zinc-900">Performance Report</h1>
              <p className="text-zinc-500 text-sm">Detailed analysis by <span className="font-semibold text-indigo-600">Manjit</span></p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative group">
              <select 
                value={selectedMetric}
                onChange={(e) => setSelectedMetric(e.target.value)}
                className="appearance-none bg-white border border-zinc-200 rounded-xl px-4 py-2 pr-10 text-sm font-medium text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all cursor-pointer shadow-sm"
              >
                {Object.keys(aggregate.summaries).map(metric => (
                  <option key={metric} value={metric}>{metric}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
            </div>

            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full text-sm font-medium border border-emerald-100">
              <CheckCircle2 size={16} />
              <span>Test Completed</span>
            </div>

            <div className="flex items-center gap-2 px-4 py-2 bg-zinc-100 text-zinc-700 rounded-full text-sm font-medium border border-zinc-200">
              <Clock size={16} />
              <span>Duration: {testDuration}</span>
            </div>
          </div>
        </header>

        {totalRequests === 0 && (
          <div className="mb-12 p-6 bg-amber-50 border border-amber-100 rounded-3xl flex items-center gap-4 text-amber-800">
            <AlertCircle size={24} className="shrink-0" />
            <div>
              <p className="font-bold">No request data found</p>
              <p className="text-sm opacity-90">The report doesn't seem to contain any HTTP or browser request metrics. Check if the test ran correctly.</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <StatCard 
            title="Total Requests" 
            value={totalRequests.toLocaleString()} 
            icon={Activity} 
            color="bg-blue-50 text-blue-600"
            subValue={`${vusersCreated.toLocaleString()} Virtual Users`}
          />
          <StatCard 
            title="Success Rate" 
            value={`${successRate.toFixed(1)}%`} 
            icon={Target} 
            color="bg-emerald-50 text-emerald-600"
            subValue={`${successCount.toLocaleString()} Successful Requests`}
          />
          <StatCard 
            title="Median Latency" 
            value={`${responseTime.median.toFixed(2)}ms`} 
            icon={Clock} 
            color="bg-amber-50 text-amber-600"
            subValue={`Min: ${responseTime.min}ms / Max: ${responseTime.max}ms`}
          />
          <StatCard 
            title="P95 Latency" 
            value={`${responseTime.p95.toFixed(2)}ms`} 
            icon={Zap} 
            color="bg-indigo-50 text-indigo-600"
            subValue={`P99: ${responseTime.p99.toFixed(2)}ms`}
          />
        </div>

        <LatencyOverTimeChart data={chartData} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          <div className="bg-white p-8 rounded-3xl border border-zinc-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-lg font-bold text-zinc-900">Latency Trends</h3>
                <p className="text-sm text-zinc-500">Response time distribution (ms)</p>
              </div>
              <BarChart3 size={20} className="text-zinc-400" />
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F1F1" />
                  <XAxis 
                    dataKey="time" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                    label={{ value: 'Time (s)', position: 'bottom', offset: 0, fontSize: 12, fill: '#94A3B8' }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <ReferenceLine y={500} stroke="#EF4444" strokeDasharray="3 3" label={{ value: 'SLA (500ms)', position: 'right', fill: '#EF4444', fontSize: 10 }} />
                  <Line type="monotone" dataKey="median" stroke="#6366F1" strokeWidth={2} dot={false} name="Median" />
                  <Line type="monotone" dataKey="p95" stroke="#F59E0B" strokeWidth={2} dot={false} name="P95" />
                  <Line type="monotone" dataKey="p99" stroke="#EF4444" strokeWidth={2} dot={false} name="P99" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-zinc-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-lg font-bold text-zinc-900">Throughput</h3>
                <p className="text-sm text-zinc-500">Requests per second (RPS)</p>
              </div>
              <Activity size={20} className="text-zinc-400" />
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorRps" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorErrors" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F1F1" />
                  <XAxis 
                    dataKey="time" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area type="monotone" dataKey="rps" stroke="#10B981" fillOpacity={1} fill="url(#colorRps)" strokeWidth={2} name="RPS" />
                  <Area type="monotone" dataKey="errors" stroke="#EF4444" fillOpacity={1} fill="url(#colorErrors)" strokeWidth={2} name="Errors" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-zinc-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-lg font-bold text-zinc-900">Concurrency</h3>
                <p className="text-sm text-zinc-500">Active Virtual Users</p>
              </div>
              <Target size={20} className="text-zinc-400" />
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorVusers" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F1F1" />
                  <XAxis 
                    dataKey="time" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area type="monotone" dataKey="vusers" stroke="#8B5CF6" fillOpacity={1} fill="url(#colorVusers)" strokeWidth={2} name="Active Users" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {scenarioData.length > 0 && (
          <div className="bg-white p-8 rounded-3xl border border-zinc-100 shadow-sm mb-12">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-lg font-bold text-zinc-900">Scenario Analysis</h3>
                <p className="text-sm text-zinc-500">Performance breakdown by scenario</p>
              </div>
              <Zap size={20} className="text-zinc-400" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {scenarioData.map((scenario) => (
                <div key={scenario.name} className="p-6 rounded-2xl border border-zinc-100 bg-zinc-50/50">
                  <h4 className="font-bold text-zinc-900 mb-4 truncate" title={scenario.name}>{scenario.name}</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-zinc-500">Median</span>
                      <span className="font-mono font-bold">{scenario.median.toFixed(2)}ms</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-zinc-500">P95</span>
                      <span className="font-mono font-bold">{scenario.p95.toFixed(2)}ms</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-zinc-500">P99</span>
                      <span className="font-mono font-bold">{scenario.p99.toFixed(2)}ms</span>
                    </div>
                    <div className="pt-3 border-t border-zinc-200 flex justify-between text-xs text-zinc-400">
                      <span>Total Requests</span>
                      <span>{scenario.count.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm overflow-hidden mb-12">
          <div className="p-8 border-bottom border-zinc-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-zinc-900">HTTP Status Codes</h3>
              <p className="text-sm text-zinc-500">Breakdown of response codes</p>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <div className="p-8 flex items-center justify-center border-r border-zinc-100">
              <StatusCodePieChart data={statusCodeData} />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50/50">
                    <th className="px-8 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Status Code</th>
                    <th className="px-8 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Count</th>
                    <th className="px-8 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Percentage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {statusCodeData.map((item) => {
                    const code = item.name;
                    const count = item.value;
                    const percentage = totalRequests > 0 ? (count / totalRequests) * 100 : 0;
                    return (
                      <tr key={code} className="hover:bg-zinc-50/50 transition-colors">
                        <td className="px-8 py-4">
                          <span className={cn(
                            "px-2 py-1 rounded-md text-xs font-bold",
                            code?.startsWith('2') ? "bg-emerald-100 text-emerald-700" :
                            code?.startsWith('4') ? "bg-amber-100 text-amber-700" :
                            "bg-red-100 text-red-700"
                          )}>
                            {code}
                          </span>
                        </td>
                        <td className="px-8 py-4 font-mono text-sm text-zinc-600">{count.toLocaleString()}</td>
                        <td className="px-8 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex-1 h-2 bg-zinc-100 rounded-full overflow-hidden">
                              <div 
                                className={cn(
                                  "h-full rounded-full",
                                  code?.startsWith('2') ? "bg-emerald-500" : "bg-amber-500"
                                )}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium text-zinc-500 w-12">{percentage.toFixed(1)}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
