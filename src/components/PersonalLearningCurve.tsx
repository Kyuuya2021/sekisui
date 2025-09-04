import React, { useMemo, useRef, useEffect, useState } from 'react';
import { TrendingUp, Target, Award, Calendar, BarChart3, Lightbulb, Trophy, Star } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface LearningSession {
  id: string;
  date: string;
  duration: number; // 分
  focusScore: number;
  gazeAccuracy: number;
  calibrationQuality: number;
  tasks: string[];
  environment: string;
  mood: 'excellent' | 'good' | 'neutral' | 'poor';
}

interface PersonalLearningCurveProps {
  sessions: LearningSession[];
  timeRange: 'week' | 'month' | 'quarter' | 'year';
  isActive: boolean;
}

const PersonalLearningCurve: React.FC<PersonalLearningCurveProps> = ({
  sessions,
  timeRange,
  isActive
}) => {
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<string>('all');
  const [hoveredSession, setHoveredSession] = useState<LearningSession | null>(null);

  // 期間フィルタリング
  const filteredSessions = useMemo(() => {
    if (selectedPeriod === 'all') return sessions;
    
    const now = new Date();
    const periodStart = new Date();
    
    switch (selectedPeriod) {
      case 'week':
        periodStart.setDate(now.getDate() - 7);
        break;
      case 'month':
        periodStart.setMonth(now.getMonth() - 1);
        break;
      case 'quarter':
        periodStart.setMonth(now.getMonth() - 3);
        break;
      case 'year':
        periodStart.setFullYear(now.getFullYear() - 1);
        break;
    }
    
    return sessions.filter(session => new Date(session.date) >= periodStart);
  }, [sessions, selectedPeriod]);

  // 学習曲線の統計を計算
  const learningStats = useMemo(() => {
    if (filteredSessions.length < 2) return null;

    // 基本統計
    const totalSessions = filteredSessions.length;
    const totalDuration = filteredSessions.reduce((sum, s) => sum + s.duration, 0);
    const avgFocusScore = filteredSessions.reduce((sum, s) => sum + s.focusScore, 0) / totalSessions;
    const avgGazeAccuracy = filteredSessions.reduce((sum, s) => sum + s.gazeAccuracy, 0) / totalSessions;
    const avgCalibrationQuality = filteredSessions.reduce((sum, s) => sum + s.calibrationQuality, 0) / totalSessions;

    // 成長トレンド
    const sortedSessions = [...filteredSessions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const firstHalf = sortedSessions.slice(0, Math.floor(sortedSessions.length / 2));
    const secondHalf = sortedSessions.slice(Math.floor(sortedSessions.length / 2));
    
    const firstHalfAvg = firstHalf.reduce((sum, s) => sum + s.focusScore, 0) / firstHalf.length;
    const secondHalfAvg = secondHalf.reduce((sum, s) => sum + s.focusScore, 0) / secondHalf.length;
    const growthRate = ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100;

    // 目標達成率
    const targetSessions = filteredSessions.filter(s => s.focusScore >= 75);
    const targetAchievementRate = (targetSessions.length / totalSessions) * 100;

    // 環境別パフォーマンス
    const environmentStats = filteredSessions.reduce((acc, session) => {
      if (!acc[session.environment]) {
        acc[session.environment] = { count: 0, totalScore: 0 };
      }
      acc[session.environment].count++;
      acc[session.environment].totalScore += session.focusScore;
      return acc;
    }, {} as Record<string, { count: number; totalScore: number }>);

    Object.keys(environmentStats).forEach(env => {
      environmentStats[env].averageScore = environmentStats[env].totalScore / environmentStats[env].count;
    });

    // 気分別パフォーマンス
    const moodStats = filteredSessions.reduce((acc, session) => {
      if (!acc[session.mood]) {
        acc[session.mood] = { count: 0, totalScore: 0 };
      }
      acc[session.mood].count++;
      acc[session.mood].totalScore += session.focusScore;
      return acc;
    }, {} as Record<string, { count: number; totalScore: number }>);

    Object.keys(moodStats).forEach(mood => {
      moodStats[mood].averageScore = moodStats[mood].totalScore / moodStats[mood].count;
    });

    // 改善提案
    const improvements = [];
    if (avgFocusScore < 70) improvements.push('集中度の向上が必要です');
    if (avgGazeAccuracy < 80) improvements.push('視線追跡の精度を向上させましょう');
    if (growthRate < 5) improvements.push('学習ペースを加速させる必要があります');
    if (targetAchievementRate < 60) improvements.push('目標達成率を向上させましょう');

    return {
      // 基本統計
      totalSessions,
      totalDuration,
      avgFocusScore: Math.round(avgFocusScore * 100) / 100,
      avgGazeAccuracy: Math.round(avgGazeAccuracy * 100) / 100,
      avgCalibrationQuality: Math.round(avgCalibrationQuality * 100) / 100,
      
      // 成長
      growthRate: Math.round(growthRate * 100) / 100,
      targetAchievementRate: Math.round(targetAchievementRate * 100) / 100,
      
      // 環境・気分統計
      environmentStats,
      moodStats,
      
      // 改善提案
      improvements,
      
      // セッション履歴
      sortedSessions
    };
  }, [filteredSessions]);

  // 学習曲線チャートを描画
  useEffect(() => {
    if (!canvasRef.current || !learningStats || learningStats.sortedSessions.length < 2) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // キャンバスサイズを設定
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    const width = rect.width;
    const height = rect.height;
    const padding = 50;

    // 背景をクリア
    ctx.clearRect(0, 0, width, height);

    const sessions = learningStats.sortedSessions;
    const timeRange = new Date(sessions[sessions.length - 1].date).getTime() - new Date(sessions[0].date).getTime();
    const scoreRange = Math.max(...sessions.map(s => s.focusScore)) - Math.min(...sessions.map(s => s.focusScore));
    const minScore = Math.min(...sessions.map(s => s.focusScore));

    // グリッドを描画
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;

    // 縦線（日付軸）
    for (let i = 0; i <= 10; i++) {
      const x = padding + (i / 10) * (width - 2 * padding);
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, height - padding);
      ctx.stroke();
    }

    // 横線（スコア軸）
    for (let i = 0; i <= 5; i++) {
      const y = padding + (i / 5) * (height - 2 * padding);
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }

    // 軸ラベルを描画
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.font = '12px Inter, sans-serif';
    ctx.textAlign = 'center';

    // 日付軸ラベル
    for (let i = 0; i <= 10; i++) {
      const date = new Date(sessions[0].date).getTime() + (i / 10) * timeRange;
      const dateStr = new Date(date).toLocaleDateString('ja-JP', { 
        month: 'short', 
        day: 'numeric' 
      });
      const x = padding + (i / 10) * (width - 2 * padding);
      ctx.fillText(dateStr, x, height - padding + 20);
    }

    // スコア軸ラベル
    for (let i = 0; i <= 5; i++) {
      const score = minScore + (i / 5) * scoreRange;
      const y = height - padding - (i / 5) * (height - 2 * padding);
      ctx.fillText(Math.round(score).toString(), padding - 20, y + 4);
    }

    // 学習曲線を描画
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.8)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    sessions.forEach((session, index) => {
      const x = padding + (index / (sessions.length - 1)) * (width - 2 * padding);
      const y = height - padding - ((session.focusScore - minScore) / scoreRange) * (height - 2 * padding);
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();

    // データポイントを描画
    sessions.forEach((session, index) => {
      const x = padding + (index / (sessions.length - 1)) * (width - 2 * padding);
      const y = height - padding - ((session.focusScore - minScore) / scoreRange) * (height - 2 * padding);
      
      // セッションの質に応じて色を変える
      let color = 'rgba(59, 130, 246, 0.9)';
      if (session.focusScore >= 80) color = 'rgba(34, 197, 94, 0.9)';
      else if (session.focusScore >= 60) color = 'rgba(59, 130, 246, 0.9)';
      else if (session.focusScore >= 40) color = 'rgba(245, 158, 11, 0.9)';
      else color = 'rgba(239, 68, 68, 0.9)';
      
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, 2 * Math.PI);
      ctx.fill();
    });

    // 移動平均線を描画
    const windowSize = Math.max(3, Math.floor(sessions.length / 10));
    if (sessions.length >= windowSize) {
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.6)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      
      ctx.beginPath();
      for (let i = windowSize - 1; i < sessions.length; i++) {
        const windowSessions = sessions.slice(i - windowSize + 1, i + 1);
        const avgScore = windowSessions.reduce((sum, s) => sum + s.focusScore, 0) / windowSessions.length;
        
        const x = padding + (i / (sessions.length - 1)) * (width - 2 * padding);
        const y = height - padding - ((avgScore - minScore) / scoreRange) * (height - 2 * padding);
        
        if (i === windowSize - 1) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // ホバーされたセッションを強調
    if (hoveredSession) {
      const index = sessions.findIndex(s => s.id === hoveredSession.id);
      if (index !== -1) {
        const x = padding + (index / (sessions.length - 1)) * (width - 2 * padding);
        const y = height - padding - ((hoveredSession.focusScore - minScore) / scoreRange) * (height - 2 * padding);
        
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, 2 * Math.PI);
        ctx.stroke();
      }
    }

  }, [learningStats, hoveredSession]);

  // マウスイベントハンドラー
  const handleMouseMove = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || !learningStats) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const padding = 50;
    const width = rect.width;

    // マウス位置をセッションインデックスに変換
    const sessionIndex = Math.round(((x - padding) / (width - 2 * padding)) * (learningStats.sortedSessions.length - 1));
    
    if (sessionIndex >= 0 && sessionIndex < learningStats.sortedSessions.length) {
      setHoveredSession(learningStats.sortedSessions[sessionIndex]);
    } else {
      setHoveredSession(null);
    }
  };

  const handleMouseLeave = () => {
    setHoveredSession(null);
  };

  if (!isActive || !learningStats) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <div className="text-center text-gray-400">
          <BarChart3 size={48} className="mx-auto mb-4 opacity-50" />
          <p>学習データがありません</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 統計サマリー */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <Calendar size={20} className="text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">総セッション数</p>
              <p className="text-xl font-bold text-white">{learningStats.totalSessions}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
              <Target size={20} className="text-emerald-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">平均集中度</p>
              <p className="text-xl font-bold text-white">{learningStats.avgFocusScore}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
          <div className={`flex items-center gap-3 ${
            learningStats.growthRate > 0 ? 'text-emerald-400' : 'text-red-400'
          }`}>
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              learningStats.growthRate > 0 ? 'bg-emerald-500/20' : 'bg-red-500/20'
            }`}>
              <TrendingUp size={20} className={learningStats.growthRate > 0 ? 'text-emerald-400' : 'text-red-400'} />
            </div>
            <div>
              <p className="text-sm text-gray-400">成長率</p>
              <p className="text-xl font-bold">{learningStats.growthRate > 0 ? '+' : ''}{learningStats.growthRate}%</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <Award size={20} className="text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">目標達成率</p>
              <p className="text-xl font-bold text-white">{learningStats.targetAchievementRate}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* 学習曲線チャート */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <BarChart3 size={20} className="text-blue-400" />
            個人学習曲線
          </h3>
          
          {/* 期間フィルター */}
          <div className="flex gap-2">
            {['all', 'week', 'month', 'quarter', 'year'].map(period => (
              <button
                key={period}
                onClick={() => setSelectedPeriod(period)}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  selectedPeriod === period
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {period === 'all' ? '全体' : 
                 period === 'week' ? '1週間' : 
                 period === 'month' ? '1ヶ月' : 
                 period === 'quarter' ? '3ヶ月' : '1年'}
              </button>
            ))}
          </div>
        </div>
        
        <div className="relative">
          <canvas
            ref={canvasRef}
            className="w-full h-80 cursor-crosshair"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          />
          
          {/* ホバー情報 */}
          {hoveredSession && (
            <div className="absolute bg-black/80 backdrop-blur-sm text-white p-3 rounded-lg border border-gray-600 pointer-events-none"
                 style={{
                   left: `${Math.min(80, Math.max(20, 50))}%`,
                   top: '20px'
                 }}>
              <div className="text-sm font-mono">
                <div>日付: {new Date(hoveredSession.date).toLocaleDateString('ja-JP')}</div>
                <div>集中度: {Math.round(hoveredSession.focusScore)}</div>
                <div>視線精度: {Math.round(hoveredSession.gazeAccuracy)}%</div>
                <div>キャリブレーション: {Math.round(hoveredSession.calibrationQuality)}%</div>
                <div>時間: {hoveredSession.duration}分</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 詳細分析 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 環境別パフォーマンス */}
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
          <h3 className="text-lg font-semibold text-white mb-4">環境別パフォーマンス</h3>
          <div className="space-y-4">
            {Object.entries(learningStats.environmentStats).map(([env, stats]) => (
              <div key={env} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-300">{env}</span>
                  <span className="text-white font-mono">{stats.count}回</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (stats.averageScore / 100) * 100)}%` }}
                  />
                </div>
                <div className="text-right text-xs text-gray-400">
                  平均: {Math.round(stats.averageScore)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 気分別パフォーマンス */}
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
          <h3 className="text-lg font-semibold text-white mb-4">気分別パフォーマンス</h3>
          <div className="space-y-4">
            {Object.entries(learningStats.moodStats).map(([mood, stats]) => {
              const moodLabel = mood === 'excellent' ? '素晴らしい' : 
                               mood === 'good' ? '良い' : 
                               mood === 'neutral' ? '普通' : '悪い';
              const moodColor = mood === 'excellent' ? 'bg-emerald-500' : 
                               mood === 'good' ? 'bg-blue-500' : 
                               mood === 'neutral' ? 'bg-yellow-500' : 'bg-red-500';
              
              return (
                <div key={mood} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-300">{moodLabel}</span>
                    <span className="text-white font-mono">{stats.count}回</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div 
                      className={`${moodColor} h-2 rounded-full transition-all duration-300`}
                      style={{ width: `${Math.min(100, (stats.averageScore / 100) * 100)}%` }}
                    />
                  </div>
                  <div className="text-right text-xs text-gray-400">
                    平均: {Math.round(stats.averageScore)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 改善提案 */}
      {learningStats.improvements.length > 0 && (
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Lightbulb size={20} className="text-yellow-400" />
            改善提案
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {learningStats.improvements.map((improvement, index) => (
              <div key={index} className="flex items-start gap-3 p-3 bg-gray-700/30 rounded-lg">
                <Star size={16} className="text-yellow-400 mt-1 flex-shrink-0" />
                <span className="text-gray-200 text-sm">{improvement}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 達成バッジ */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Trophy size={20} className="text-yellow-400" />
          達成バッジ
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: '初回セッション', icon: '🎯', achieved: learningStats.totalSessions >= 1, color: 'bg-blue-500' },
            { name: '継続学習者', icon: '📚', achieved: learningStats.totalSessions >= 10, color: 'bg-purple-500' },
            { name: '集中マスター', icon: '🧠', achieved: learningStats.avgFocusScore >= 80, color: 'bg-emerald-500' },
            { name: '成長チャンピオン', icon: '🚀', achieved: learningStats.growthRate >= 10, color: 'bg-orange-500' }
          ].map((badge, index) => (
            <div key={index} className={`text-center p-4 rounded-xl border-2 transition-all duration-300 ${
              badge.achieved 
                ? `${badge.color} border-transparent` 
                : 'bg-gray-700/30 border-gray-600'
            }`}>
              <div className="text-3xl mb-2">{badge.icon}</div>
              <div className={`text-sm font-medium ${
                badge.achieved ? 'text-white' : 'text-gray-400'
              }`}>
                {badge.name}
              </div>
              {badge.achieved && (
                <div className="text-xs text-white/80 mt-1">獲得済み</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PersonalLearningCurve;
