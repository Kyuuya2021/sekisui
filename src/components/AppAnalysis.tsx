import React from 'react';
import { TrendingUp, TrendingDown, Clock, Target } from 'lucide-react';

const AppAnalysis: React.FC = () => {
  const apps = [
    {
      name: 'Visual Studio Code',
      icon: '👨‍💻',
      totalTime: '4h 32m',
      avgScore: 82,
      trend: +15,
      sessions: 12,
      peakTime: '10:00-12:00',
      color: 'bg-blue-500'
    },
    {
      name: 'Chrome',
      icon: '🌐',
      totalTime: '2h 18m',
      avgScore: 45,
      trend: -8,
      sessions: 28,
      peakTime: '14:00-15:00',
      color: 'bg-yellow-500'
    },
    {
      name: 'Slack',
      icon: '💬',
      totalTime: '1h 15m',
      avgScore: 35,
      trend: -12,
      sessions: 15,
      peakTime: '09:00-10:00',
      color: 'bg-purple-500'
    },
    {
      name: 'Notion',
      icon: '📝',
      totalTime: '3h 45m',
      avgScore: 75,
      trend: +8,
      sessions: 8,
      peakTime: '15:00-17:00',
      color: 'bg-gray-500'
    },
    {
      name: 'Figma',
      icon: '🎨',
      totalTime: '2h 05m',
      avgScore: 78,
      trend: +5,
      sessions: 6,
      peakTime: '11:00-13:00',
      color: 'bg-pink-500'
    }
  ];

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-300 bg-emerald-950/30 border border-emerald-700/30';
    if (score >= 60) return 'text-blue-300 bg-blue-950/30 border border-blue-700/30';
    if (score >= 30) return 'text-amber-300 bg-amber-950/30 border border-amber-700/30';
    return 'text-rose-300 bg-rose-950/30 border border-rose-700/30';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-8 shadow-2xl">
        <h2 className="text-xl font-bold text-gray-100 mb-3 tracking-wide">アプリケーション別パフォーマンス分析</h2>
        <p className="text-gray-400 tracking-wide">過去7日間のデータに基づく各アプリケーションでの集中度分析</p>
      </div>

      {/* App Performance Table */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 overflow-hidden shadow-2xl">
        <div className="p-8 border-b border-gray-700/30">
          <h3 className="text-lg font-semibold text-gray-100 tracking-wide">アプリ別集中度ランキング</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-800/30">
              <tr>
                <th className="px-8 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  アプリケーション
                </th>
                <th className="px-8 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  総使用時間
                </th>
                <th className="px-8 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  平均集中スコア
                </th>
                <th className="px-8 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  トレンド
                </th>
                <th className="px-8 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  推奨時間帯
                </th>
                <th className="px-8 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  セッション数
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700/30">
              {apps.map((app, index) => (
                <tr key={index} className="hover:bg-gray-800/20 transition-colors">
                  <td className="px-8 py-5 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">{app.icon}</div>
                      <div>
                        <div className="font-medium text-gray-100 tracking-wide">{app.name}</div>
                        <div className="text-sm text-gray-400 tracking-wide">デスクトップアプリ</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-gray-400" />
                      <span className="font-medium text-gray-100 tracking-wide">{app.totalTime}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap">
                    <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium backdrop-blur-sm ${getScoreColor(app.avgScore)}`}>
                      <Target size={14} className="mr-1" />
                      {app.avgScore}
                    </div>
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap">
                    <div className={`flex items-center gap-1 ${app.trend > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {app.trend > 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                      <span className="font-medium tracking-wide">{app.trend > 0 ? '+' : ''}{app.trend}%</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap">
                    <span className="text-sm text-gray-300 tracking-wide">{app.peakTime}</span>
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap">
                    <span className="text-sm font-medium text-gray-100 tracking-wide">{app.sessions}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Productivity Heatmap */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-8 shadow-2xl">
        <h3 className="text-lg font-semibold text-gray-100 mb-4 tracking-wide">生産性ヒートマップ</h3>
        <p className="text-sm text-gray-400 mb-8 tracking-wide">時間帯別の平均集中スコア（過去7日間）</p>
        
        <div className="space-y-3">
          {['月', '火', '水', '木', '金', '土', '日'].map((day, dayIndex) => (
            <div key={day} className="flex items-center gap-2">
              <div className="w-10 text-sm font-medium text-gray-300 tracking-wide">{day}</div>
              <div className="flex gap-1">
                {Array.from({ length: 24 }, (_, hour) => {
                  const score = Math.max(20, Math.min(95, 60 + Math.sin((hour + dayIndex) / 3) * 25 + (Math.random() - 0.5) * 15));
                  const opacity = score / 100;
                  const color = score >= 70 ? 'bg-emerald-400' : score >= 50 ? 'bg-blue-400' : score >= 30 ? 'bg-amber-400' : 'bg-rose-400';
                  
                  return (
                    <div
                      key={hour}
                      className={`w-7 h-7 rounded-lg ${color} cursor-pointer hover:scale-110 transition-transform shadow-sm`}
                      style={{ opacity }}
                      title={`${hour}:00 - 集中スコア: ${Math.floor(score)}`}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        
        <div className="flex items-center justify-between mt-6 text-xs text-gray-400 tracking-wide">
          <span>0:00</span>
          <span>12:00</span>
          <span>23:00</span>
        </div>
        
        {/* Legend */}
        <div className="flex items-center gap-6 mt-6 pt-6 border-t border-gray-700/30">
          <span className="text-sm text-gray-300 tracking-wide">集中度:</span>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-rose-400 rounded-md shadow-sm"></div>
            <span className="text-xs text-gray-400 tracking-wide">低</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-amber-400 rounded-md shadow-sm"></div>
            <span className="text-xs text-gray-400 tracking-wide">中</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-400 rounded-md shadow-sm"></div>
            <span className="text-xs text-gray-400 tracking-wide">高</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-emerald-400 rounded-md shadow-sm"></div>
            <span className="text-xs text-gray-400 tracking-wide">最高</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppAnalysis;