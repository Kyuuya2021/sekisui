import React, { useState } from 'react';
import { Calendar, Clock, TrendingUp } from 'lucide-react';

interface HistoryChartProps {
  detailed?: boolean;
}

const HistoryChart: React.FC<HistoryChartProps> = ({ detailed = false }) => {
  const [timeRange, setTimeRange] = useState<'today' | 'week' | 'month'>('today');
  
  // Generate sample data
  const generateData = () => {
    const points = timeRange === 'today' ? 48 : timeRange === 'week' ? 168 : 720;
    return Array.from({ length: points }, (_, i) => ({
      time: i,
      score: Math.max(20, Math.min(95, 70 + Math.sin(i / 10) * 20 + (Math.random() - 0.5) * 15)),
      app: ['VS Code', 'Chrome', 'Slack', 'Notion'][Math.floor(Math.random() * 4)]
    }));
  };

  const data = generateData();
  const averageScore = Math.floor(data.reduce((acc, point) => acc + point.score, 0) / data.length);
  
  const getScoreColor = (score: number) => {
    if (score >= 80) return '#34d399'; // emerald
    if (score >= 60) return '#60a5fa'; // blue  
    if (score >= 30) return '#fbbf24'; // amber
    return '#fb7185'; // rose
  };

  return (
    <div className={`bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-8 shadow-2xl ${detailed ? 'h-auto' : ''}`}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-100 tracking-wide">集中度履歴</h2>
        
        <div className="flex gap-2">
          {(['today', 'week', 'month'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                timeRange === range
                  ? 'bg-gray-700 text-gray-100 shadow-lg border border-gray-600/50'
                  : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 border border-transparent'
              }`}
            >
              {range === 'today' ? '今日' : range === 'week' ? '今週' : '今月'}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Area */}
      <div className="relative h-72 mb-8 bg-gray-800/20 rounded-xl p-4">
        <svg viewBox="0 0 800 200" className="w-full h-full">
          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map(y => (
            <line
              key={y}
              x1="0"
              y1={200 - (y * 2)}
              x2="800"
              y2={200 - (y * 2)}
              stroke="#374151"
              strokeWidth="1"
              opacity="0.3"
            />
          ))}
          
          {/* Data line */}
          <polyline
            fill="none"
            stroke="#60a5fa"
            strokeWidth="3"
            points={data.map((point, i) => 
              `${(i / (data.length - 1)) * 800},${200 - (point.score * 2)}`
            ).join(' ')}
            style={{ filter: 'drop-shadow(0 0 4px #60a5fa40)' }}
          />
          
          {/* Data points */}
          {data.filter((_, i) => i % Math.max(1, Math.floor(data.length / 50)) === 0).map((point, i) => (
            <circle
              key={i}
              cx={(data.indexOf(point) / (data.length - 1)) * 800}
              cy={200 - (point.score * 2)}
              r="4"
              fill={getScoreColor(point.score)}
              className="hover:r-6 transition-all cursor-pointer"
              style={{ filter: 'drop-shadow(0 0 4px currentColor)' }}
            />
          ))}
        </svg>
        
        {/* Y-axis labels */}
        <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-400 -ml-10 tracking-wide">
          <span>100</span>
          <span>75</span>
          <span>50</span>
          <span>25</span>
          <span>0</span>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="text-center p-5 bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700/30">
          <div className="flex items-center justify-center gap-2 mb-3">
            <TrendingUp size={16} className="text-blue-400" />
            <span className="text-sm font-medium text-gray-300 tracking-wide">平均集中度</span>
          </div>
          <div className="text-3xl font-light text-gray-100 tracking-tight">{averageScore}</div>
        </div>
        
        <div className="text-center p-5 bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700/30">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Clock size={16} className="text-emerald-400" />
            <span className="text-sm font-medium text-gray-300 tracking-wide">集中時間</span>
          </div>
          <div className="text-3xl font-light text-gray-100 tracking-tight">
            {Math.floor(data.filter(p => p.score >= 60).length * (timeRange === 'today' ? 0.5 : timeRange === 'week' ? 1 : 4) / 60)}h
          </div>
        </div>
        
        <div className="text-center p-5 bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700/30">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Calendar size={16} className="text-violet-400" />
            <span className="text-sm font-medium text-gray-300 tracking-wide">最高スコア</span>
          </div>
          <div className="text-3xl font-light text-gray-100 tracking-tight">
            {Math.max(...data.map(p => Math.floor(p.score)))}
          </div>
        </div>
      </div>

      {detailed && (
        <div className="mt-8 pt-6 border-t border-gray-700/30">
          <h3 className="font-semibold text-gray-100 mb-6 tracking-wide">パフォーマンス分析</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400 tracking-wide">最高集中時間帯:</span>
              <span className="font-medium text-gray-100 tracking-wide">10:30 - 11:30</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400 tracking-wide">注意散漫イベント:</span>
              <span className="font-medium text-gray-100 tracking-wide">3回</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400 tracking-wide">改善率（先週比）:</span>
              <span className="font-medium text-emerald-400 tracking-wide">+12%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HistoryChart;