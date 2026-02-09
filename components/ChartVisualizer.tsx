import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { ChartDataPoint, BacktestMetrics } from '../types';

interface ChartVisualizerProps {
  data: ChartDataPoint[];
  metrics: BacktestMetrics | null;
}

const StatCard: React.FC<{ label: string; value: string; sub?: string }> = ({ label, value, sub }) => (
  <div className="bg-[#161B22] border border-terminal-border p-3 rounded flex flex-col">
    <span className="text-terminal-gray text-xs uppercase tracking-wider">{label}</span>
    <span className="text-terminal-text text-xl font-mono font-bold mt-1">{value}</span>
    {sub && <span className="text-xs text-terminal-gray mt-1">{sub}</span>}
  </div>
);

export const ChartVisualizer: React.FC<ChartVisualizerProps> = ({ data, metrics }) => {
  if (!metrics || data.length === 0) return null;

  return (
    <div className="flex flex-col space-y-4 w-full h-full p-4">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-2">
        <StatCard label="Sharpe Ratio" value={metrics.sharpeRatio.toFixed(2)} />
        <StatCard label="Max Drawdown" value={`${metrics.maxDrawdown.toFixed(2)}%`} />
        <StatCard label="Total Return" value={`${metrics.totalReturn.toFixed(2)}%`} />
        <StatCard label="Win Rate" value={`${(metrics.winRate * 100).toFixed(1)}%`} sub={`${metrics.trades} Trades`} />
        <StatCard 
          label="Est. Costs" 
          value={`${metrics.totalTransactionCosts ? metrics.totalTransactionCosts.toFixed(2) : '0.00'}%`} 
          sub="Slip + Comm" 
        />
      </div>

      <div className="flex-1 min-h-[300px] bg-[#161B22] border border-terminal-border rounded p-4">
        <h3 className="text-sm text-terminal-gray mb-4 font-mono uppercase tracking-wide">Cumulative Return (Simulated)</h3>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorStrategy" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2EA043" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#2EA043" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorBenchmark" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#58A6FF" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#58A6FF" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#30363D" />
            <XAxis dataKey="date" stroke="#8B949E" tick={{fontSize: 12}} />
            <YAxis stroke="#8B949E" tick={{fontSize: 12}} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#0D1117', borderColor: '#30363D', color: '#C9D1D9' }}
              itemStyle={{ color: '#C9D1D9' }}
            />
            <Legend />
            <Area 
              type="monotone" 
              dataKey="benchmark" 
              stroke="#58A6FF" 
              fillOpacity={1} 
              fill="url(#colorBenchmark)" 
              name="Benchmark (SPY)"
            />
            <Area 
              type="monotone" 
              dataKey="strategy" 
              stroke="#2EA043" 
              fillOpacity={1} 
              fill="url(#colorStrategy)" 
              name="HedgeMind Strategy"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};