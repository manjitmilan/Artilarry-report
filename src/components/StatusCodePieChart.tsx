import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface StatusCodePieChartProps {
  data: { name: string; value: number }[];
}

const COLORS = {
  '2xx': '#10B981',
  '3xx': '#3B82F6',
  '4xx': '#F59E0B',
  '5xx': '#EF4444',
  'Other': '#94A3B8'
};

export const StatusCodePieChart: React.FC<StatusCodePieChartProps> = ({ data }) => {
  const getGroupColor = (name: string) => {
    if (name.startsWith('2')) return COLORS['2xx'];
    if (name.startsWith('3')) return COLORS['3xx'];
    if (name.startsWith('4')) return COLORS['4xx'];
    if (name.startsWith('5')) return COLORS['5xx'];
    return COLORS['Other'];
  };

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
            label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getGroupColor(entry.name)} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
          />
          <Legend verticalAlign="bottom" height={36}/>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};
