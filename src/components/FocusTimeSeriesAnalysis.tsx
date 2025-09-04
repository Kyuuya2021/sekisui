import React, { useMemo, useRef, useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Activity, Clock, Target, Zap, Brain } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface FocusDataPoint {
  timestamp: number;
  focusScore: number;
  gazeStability: number;
  pupilSize: number;
  blinkRate: number;
  saccadeCount: number;
}

interface FocusTimeSeriesAnalysisProps {
  focusData: FocusDataPoint[];
  timeRange: { start: number; end: number };
  isActive: boolean;
  updateInterval?: number; // 更新間隔（ミリ秒）
}

const FocusTimeSeriesAnalysis: React.FC<FocusTimeSeriesAnalysisProps> = ({
  focusData,
  timeRange,
  isActive,
  updateInterval = 1000
}) => {
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedTimeRange, setSelectedTimeRange] = useState<{ start: number; end: number }>(timeRange);
  const [hoveredPoint, setHoveredPoint] = useState<FocusDataPoint | null>(null);

  // フィルタリングされたデータ
  const filteredData = useMemo(() => {
    return focusData.filter(point => 
      point.timestamp >= selectedTimeRange.start && 
      point.timestamp <= selectedTimeRange.end
    );
  }, [focusData, selectedTimeRange]);

  // 統計分析
  const analysisStats = useMemo(() => {
    if (filteredData.length < 2) return null;

    const scores = filteredData.map(d => d.focusScore);
    const gazeStabilities = filteredData.map(d => d.gazeStability);
    const pupilSizes = filteredData.map(d => d.pupilSize);
    const blinkRates = filteredData.map(d => d.blinkRate);
    const saccadeCounts = filteredData.map(d => d.saccadeCount);

    // 基本統計
    const avgFocusScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    const maxFocusScore = Math.max(...scores);
    const minFocusScore = Math.min(...scores);
    const focusScoreVariance = scores.reduce((sum, score) => sum + Math.pow(score - avgFocusScore, 2), 0) / scores.length;
    const focusScoreStdDev = Math.sqrt(focusScoreVariance);

    // トレンド分析
    const timePoints = filteredData.map(d => d.timestamp);
    const timeRangeMs = timePoints[timePoints.length - 1] - timePoints[0];
    const focusScoreChange = scores[scores.length - 1] - scores[0];
    const focusScoreTrend = focusScoreChange / (timeRangeMs / 1000); // 1秒あたりの変化

    // パターン検出
    const highFocusPeriods = scores.filter(score => score > avgFocusScore + focusScoreStdDev).length;
    const lowFocusPeriods = scores.filter(score => score < avgFocusScore - focusScoreStduidDev).length;
    const focusStability = 100 - (focusScoreVariance / Math.pow(100, 2)) * 100;

    // 相関分析
    const correlationWithGaze = calculateCorrelation(scores, gazeStabilities);
    const correlationWithPupil = calculateCorrelation(scores, pupilSizes);
    const correlationWithBlink = calculateCorrelation(scores, blinkRates);

    // 集中度の段階分類
    const focusLevels = {
      deep: scores.filter(score => score >= 80).length,
      moderate: scores.filter(score => score >= 60 && score < 80).length,
      low: scores.filter(score => score >= 40 && score < 60).length,
      distracted: scores.filter(score => score < 40).length
    };

    return {
      // 基本統計
      avgFocusScore: Math.round(avgFocusScore * 100) / 100,
      maxFocusScore,
      minFocusScore,
      focusScoreStdDev: Math.round(focusScoreStdDev * 100) / 100,
      
      // トレンド
      focusScoreChange: Math.round(focusScoreChange * 100) / 100,
      focusScoreTrend: Math.round(focusScoreTrend * 100) / 100,
      
      // パターン
      highFocusPeriods,
      lowFocusPeriods,
      focusStability: Math.round(focusStability * 100) / 100,
      
      // 相関
      correlationWithGaze: Math.round(correlationWithGaze * 100) / 100,
      correlationWithPupil: Math.round(correlationWithPupil * 100) / 100,
      correlationWithBlink: Math.round(correlationWithBlink * 100) / 100,
      
      // 集中度レベル
      focusLevels,
      totalPeriods: filteredData.length
    };
  }, [filteredData]);

  // 相関係数を計算
  const calculateCorrelation = (x: number[], y: number[]): number => {
    if (x.length !== y.length || x.length < 2) return 0;
    
    const n = x.length;
    const sumX = x.reduce((sum, val) => sum + val, 0);
    const sumY = y.reduce((sum, val) => sum + val, 0);
    const sumXY = x.reduce((sum, val, i) => sum + val * y[i], 0);
    const sumX2 = x.reduce((sum, val) => sum + val * val, 0);
    const sumY2 = y.reduce((sum, val) => sum + val * val, 0);
    
    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
    
    return denominator === 0 ? 0 : numerator / denominator;
  };

  // チャートを描画
  useEffect(() => {
    if (!canvasRef.current || !analysisStats || filteredData.length < 2) return;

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
    const padding = 40;

    // 背景をクリア
    ctx.clearRect(0, 0, width, height);

    // データの範囲を計算
    const timeRange = selectedTimeRange.end - selectedTimeRange.start;
    const focusRange = Math.max(...filteredData.map(d => d.focusScore)) - Math.min(...filteredData.map(d => d.focusScore));
    const minFocus = Math.min(...filteredData.map(d => d.focusScore));

    // グリッドを描画
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;

    // 縦線（時間軸）
    for (let i = 0; i <= 10; i++) {
      const x = padding + (i / 10) * (width - 2 * padding);
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, height - padding);
      ctx.stroke();
    }

    // 横線（集中度軸）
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

    // 時間軸ラベル
    for (let i = 0; i <= 10; i++) {
      const time = selectedTimeRange.start + (i / 10) * timeRange;
      const timeStr = new Date(time).toLocaleTimeString('ja-JP', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
      const x = padding + (i / 10) * (width - 2 * padding);
      ctx.fillText(timeStr, x, height - padding + 20);
    }

    // 集中度軸ラベル
    for (let i = 0; i <= 5; i++) {
      const score = minFocus + (i / 5) * focusRange;
      const y = height - padding - (i / 5) * (height - 2 * padding);
      ctx.fillText(Math.round(score).toString(), padding - 20, y + 4);
    }

    // 集中度ラインを描画
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.8)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    filteredData.forEach((point, index) => {
      const x = padding + ((point.timestamp - selectedTimeRange.start) / timeRange) * (width - 2 * padding);
      const y = height - padding - ((point.focusScore - minFocus) / focusRange) * (height - 2 * padding);
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();

    // データポイントを描画
    ctx.fillStyle = 'rgba(59, 130, 246, 0.9)';
    filteredData.forEach(point => {
      const x = padding + ((point.timestamp - selectedTimeRange.start) / timeRange) * (width - 2 * padding);
      const y = height - padding - ((point.focusScore - minFocus) / focusRange) * (height - 2 * padding);
      
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, 2 * Math.PI);
      ctx.fill();
    });

    // トレンドラインを描画
    if (analysisStats.focusScoreTrend !== 0) {
      const startY = height - padding - ((filteredData[0].focusScore - minFocus) / focusRange) * (height - 2 * padding);
      const endY = height - padding - ((filteredData[filteredData.length - 1].focusScore - minFocus) / focusRange) * (height - 2 * padding);
      
      ctx.strokeStyle = analysisStats.focusScoreTrend > 0 
        ? 'rgba(34, 197, 94, 0.6)' 
        : 'rgba(239, 68, 68, 0.6)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      
      ctx.beginPath();
      ctx.moveTo(padding, startY);
      ctx.lineTo(width - padding, endY);
      ctx.stroke();
      
      ctx.setLineDash([]);
    }

    // ホバーされたポイントを強調
    if (hoveredPoint) {
      const x = padding + ((hoveredPoint.timestamp - selectedTimeRange.start) / timeRange) * (width - 2 * padding);
      const y = height - padding - ((hoveredPoint.focusScore - minFocus) / focusRange) * (height - 2 * padding);
      
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, 2 * Math.PI);
      ctx.stroke();
    }

  }, [filteredData, analysisStats, selectedTimeRange, hoveredPoint]);

  // マウスイベントハンドラー
  const handleMouseMove = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || !analysisStats) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const padding = 40;
    const width = rect.width;
    const height = rect.height;

    // マウス位置をデータ座標に変換
    const timeRange = selectedTimeRange.end - selectedTimeRange.start;
    const mouseTime = selectedTimeRange.start + ((x - padding) / (width - 2 * padding)) * timeRange;

    // 最も近いデータポイントを見つける
    let closestPoint: FocusDataPoint | null = null;
    let minDistance = Infinity;

    filteredData.forEach(point => {
      const distance = Math.abs(point.timestamp - mouseTime);
      if (distance < minDistance) {
        minDistance = distance;
        closestPoint = point;
      }
    });

    if (closestPoint && minDistance < (timeRange / filteredData.length) / 2) {
      setHoveredPoint(closestPoint);
    } else {
      setHoveredPoint(null);
    }
  };

  const handleMouseLeave = () => {
    setHoveredPoint(null);
  };

  if (!isActive || !analysisStats) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <div className="text-center text-gray-400">
          <Activity size={48} className="mx-auto mb-4 opacity-50" />
          <p>集中度データがありません</p>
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
              <Target size={20} className="text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">平均集中度</p>
              <p className="text-xl font-bold text-white">{analysisStats.avgFocusScore}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              analysisStats.focusScoreTrend > 0 
                ? 'bg-emerald-500/20' 
                : 'bg-red-500/20'
            }`}>
              {analysisStats.focusScoreTrend > 0 ? (
                <TrendingUp size={20} className="text-emerald-400" />
              ) : (
                <TrendingDown size={20} className="text-red-400" />
              )}
            </div>
            <div>
              <p className="text-sm text-gray-400">トレンド</p>
              <p className={`text-xl font-bold ${
                analysisStats.focusScoreTrend > 0 ? 'text-emerald-400' : 'text-red-400'
              }`}>
                {analysisStats.focusScoreTrend > 0 ? '+' : ''}{analysisStats.focusScoreTrend}/秒
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <Brain size={20} className="text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">集中安定性</p>
              <p className="text-xl font-bold text-white">{analysisStats.focusStability}%</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center">
              <Zap size={20} className="text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">高集中期間</p>
              <p className="text-xl font-bold text-white">{analysisStats.highFocusPeriods}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 時系列チャート */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Activity size={20} className="text-blue-400" />
          集中度時系列分析
        </h3>
        
        <div className="relative">
          <canvas
            ref={canvasRef}
            className="w-full h-80 cursor-crosshair"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          />
          
          {/* ホバー情報 */}
          {hoveredPoint && (
            <div className="absolute bg-black/80 backdrop-blur-sm text-white p-3 rounded-lg border border-gray-600 pointer-events-none"
                 style={{
                   left: `${Math.min(80, Math.max(20, (hoveredPoint.timestamp - selectedTimeRange.start) / (selectedTimeRange.end - selectedTimeRange.start) * 100))}%`,
                   top: '20px'
                 }}>
              <div className="text-sm font-mono">
                <div>時間: {new Date(hoveredPoint.timestamp).toLocaleTimeString('ja-JP')}</div>
                <div>集中度: {Math.round(hoveredPoint.focusScore)}</div>
                <div>視線安定性: {Math.round(hoveredPoint.gazeStability)}</div>
                <div>瞳孔サイズ: {Math.round(hoveredPoint.pupilSize)}</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 詳細分析 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 集中度レベル分布 */}
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
          <h3 className="text-lg font-semibold text-white mb-4">集中度レベル分布</h3>
          <div className="space-y-4">
            {Object.entries(analysisStats.focusLevels).map(([level, count]) => {
              const percentage = (count / analysisStats.totalPeriods) * 100;
              const color = level === 'deep' ? 'bg-emerald-500' : 
                           level === 'moderate' ? 'bg-blue-500' : 
                           level === 'low' ? 'bg-yellow-500' : 'bg-red-500';
              const label = level === 'deep' ? '深い集中' : 
                           level === 'moderate' ? '適度な集中' : 
                           level === 'low' ? '低い集中' : '注意散漫';
              
              return (
                <div key={level} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-300">{label}</span>
                    <span className="text-white font-mono">{count} ({percentage.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div 
                      className={`${color} h-2 rounded-full transition-all duration-300`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 相関分析 */}
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
          <h3 className="text-lg font-semibold text-white mb-4">相関分析</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-300">視線安定性との相関</span>
              <span className={`font-mono ${
                Math.abs(analysisStats.correlationWithGaze) > 0.5 ? 'text-emerald-400' : 
                Math.abs(analysisStats.correlationWithGaze) > 0.3 ? 'text-yellow-400' : 'text-red-400'
              }`}>
                {analysisStats.correlationWithGaze}
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-gray-300">瞳孔サイズとの相関</span>
              <span className={`font-mono ${
                Math.abs(analysisStats.correlationWithPupil) > 0.5 ? 'text-emerald-400' : 
                Math.abs(analysisStats.correlationWithPupil) > 0.3 ? 'text-yellow-400' : 'text-red-400'
              }`}>
                {analysisStats.correlationWithPupil}
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-gray-300">まばたき頻度との相関</span>
              <span className={`font-mono ${
                Math.abs(analysisStats.correlationWithBlink) > 0.5 ? 'text-emerald-400' : 
                Math.abs(analysisStats.correlationWithBlink) > 0.3 ? 'text-yellow-400' : 'text-red-400'
              }`}>
                {analysisStats.correlationWithBlink}
              </span>
            </div>
          </div>
          
          <div className="mt-4 p-3 bg-gray-700/30 rounded-lg">
            <p className="text-xs text-gray-400">
              相関係数: 1.0（強い正の相関）〜 -1.0（強い負の相関）
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FocusTimeSeriesAnalysis;
