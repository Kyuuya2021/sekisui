import React, { useState, useMemo } from 'react';
import { BarChart, Target, LineChart, TrendingUp as TrendingUpIcon, Eye, Activity, Zap, Brain } from 'lucide-react';
// LanguageContextの代わりにハードコードされた文字列を使用
import GazePatternVisualization from './GazePatternVisualization';
import FocusTimeSeriesAnalysis from './FocusTimeSeriesAnalysis';
import PersonalLearningCurve from './PersonalLearningCurve';

interface GazeAnalysisProps {
  gazeHistory: Array<{ x: number; y: number; timestamp: number; intensity: number }>;
  faceData: { left: { pupil: number; openness: number }; right: { pupil: number; openness: number } } | null;
  isActive: boolean;
}

const GazeAnalysis: React.FC<GazeAnalysisProps> = ({ 
  gazeHistory, 
  faceData, 
  isActive 
}) => {
  // ハードコードされた日本語文字列を使用
  const [activeTab, setActiveTab] = useState<'overview' | 'patterns' | 'timeseries' | 'learning'>('overview');

  // タブナビゲーション
  const tabs = [
    { id: 'overview', label: '概要', icon: <BarChart size={16} /> },
    { id: 'patterns', label: '視線パターン', icon: <Target size={16} /> },
    { id: 'timeseries', label: '時系列分析', icon: <LineChart size={16} /> },
    { id: 'learning', label: '学習曲線', icon: <TrendingUpIcon size={16} /> }
  ];

  // 視線分析データの計算
  const analysis = useMemo(() => {
    if (gazeHistory.length === 0) return null;

    const totalPoints = gazeHistory.length;
    const averageIntensity = gazeHistory.reduce((sum, point) => sum + point.intensity, 0) / totalPoints;
    
    // 視線分布の分析
    const distribution = {
      topLeft: 0, topRight: 0, center: 0, bottomLeft: 0, bottomRight: 0
    };
    
    gazeHistory.forEach(point => {
      const { x, y } = point;
      if (x < -0.3 && y < -0.3) distribution.topLeft++;
      else if (x > 0.3 && y < -0.3) distribution.topRight++;
      else if (Math.abs(x) <= 0.3 && Math.abs(y) <= 0.3) distribution.center++;
      else if (x < -0.3 && y > 0.3) distribution.bottomLeft++;
      else if (x > 0.3 && y > 0.3) distribution.bottomRight++;
    });
    
    // 視線パターンの分析
    let pattern = 'unknown';
    if (distribution.center > totalPoints * 0.6) pattern = 'focused';
    else if (distribution.center > totalPoints * 0.4) pattern = 'stable';
    else if (totalPoints > 50) pattern = 'active';
    
    // 注意力スコアの計算
    const attentionScore = Math.min(100, Math.max(0, 
      (distribution.center / totalPoints) * 100 + 
      (averageIntensity * 20)
    ));
    
    return {
      totalPoints,
      averageIntensity,
      distribution,
      pattern,
      attentionScore
    };
  }, [gazeHistory]);

  // 瞳孔分析データの計算
  const pupilAnalysis = useMemo(() => {
    if (!faceData) return null;

    const leftPupil = faceData.left.pupil;
    const rightPupil = faceData.right.pupil;
    const leftOpenness = faceData.left.openness;
    const rightOpenness = faceData.right.openness;

    const avgPupilSize = (leftPupil + rightPupil) / 2;
    const avgOpenness = (leftOpenness + rightOpenness) / 2;
    const asymmetry = Math.abs(leftPupil - rightPupil) / Math.max(leftPupil, rightPupil);

    return {
      avgPupilSize,
      avgOpenness,
      asymmetry,
      leftEye: { pupil: leftPupil, openness: leftOpenness },
      rightEye: { pupil: rightPupil, openness: rightOpenness }
    };
  }, [faceData]);

  // 視線の安定性を計算
  const calculateGazeStability = (history: Array<{ x: number; y: number; timestamp: number }>, currentIndex: number) => {
    if (currentIndex < 5) return 50; // 初期値
    
    const recentPoints = history.slice(Math.max(0, currentIndex - 5), currentIndex + 1);
    if (recentPoints.length < 2) return 50;
    
    let totalDistance = 0;
    for (let i = 1; i < recentPoints.length; i++) {
      const prev = recentPoints[i - 1];
      const curr = recentPoints[i];
      const distance = Math.sqrt((curr.x - prev.x) ** 2 + (curr.y - prev.y) ** 2);
      totalDistance += distance;
    }
    
    const avgDistance = totalDistance / (recentPoints.length - 1);
    // 距離が小さいほど安定性が高い（0-100のスコア）
    return Math.max(0, Math.min(100, 100 - avgDistance * 100));
  };

  // 瞳孔サイズを計算
  const calculatePupilSize = (point: { x: number; y: number; timestamp: number; intensity: number }) => {
    // 視線の強度から瞳孔サイズを推定
    // 強度が高いほど瞳孔が大きい（集中している）
    return Math.max(20, Math.min(100, 60 + point.intensity * 40));
  };

  // まばたき頻度を計算
  const calculateBlinkRate = (history: Array<{ x: number; y: number; timestamp: number }>, currentTime: number) => {
    // 過去1分間のまばたき回数を推定
    const oneMinuteAgo = currentTime - 60000;
    const recentPoints = history.filter(point => point.timestamp >= oneMinuteAgo);
    
    if (recentPoints.length < 10) return 0;
    
    // 視線の急激な変化からまばたきを推定
    let blinkCount = 0;
    for (let i = 1; i < recentPoints.length; i++) {
      const prev = recentPoints[i - 1];
      const curr = recentPoints[i];
      const distance = Math.sqrt((curr.x - prev.x) ** 2 + (curr.y - prev.y) ** 2);
      
      // 急激な視線の変化（まばたきの可能性）
      if (distance > 0.5) {
        blinkCount++;
      }
    }
    
    return Math.min(20, blinkCount); // 1分間のまばたき回数
  };

  // サッカード回数を計算
  const calculateSaccadeCount = (history: Array<{ x: number; y: number; timestamp: number }>, currentIndex: number) => {
    if (currentIndex < 10) return 0;
    
    const recentPoints = history.slice(Math.max(0, currentIndex - 10), currentIndex + 1);
    let saccadeCount = 0;
    
    for (let i = 2; i < recentPoints.length; i++) {
      const prev = recentPoints[i - 2];
      const curr = recentPoints[i];
      const distance = Math.sqrt((curr.x - prev.x) ** 2 + (curr.y - prev.y) ** 2);
      
      // 大きな視線の移動（サッカード）
      if (distance > 0.3) {
        saccadeCount++;
      }
    }
    
    return Math.min(10, saccadeCount);
  };

  // パターンアイコンの取得
  const getPatternIcon = (pattern: string) => {
    switch (pattern) {
      case 'focused': return <Target size={16} className="text-blue-400" />;
      case 'stable': return <TrendingUpIcon size={16} className="text-green-400" />;
      case 'active': return <Zap size={16} className="text-yellow-400" />;
      default: return <Brain size={16} className="text-gray-400" />;
    }
  };

  // パターンテキストの取得
  const getPatternText = (pattern: string) => {
    switch (pattern) {
      case 'focused': return '集中型';
      case 'stable': return '安定型';
      case 'active': return '活動型';
      default: return '不明';
    }
  };

  if (!isActive) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-6 shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <Eye size={24} className="text-gray-400" />
          <h3 className="text-lg font-semibold text-gray-400 tracking-wide">視線分析</h3>
        </div>
        <div className="text-center py-8">
          <div className="text-gray-500 text-sm">非アクティブ</div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-6 shadow-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Eye size={24} className="text-blue-400" />
        <h3 className="text-lg font-semibold text-gray-100 tracking-wide">視線分析</h3>
      </div>

      {/* タブナビゲーション */}
      <div className="flex space-x-1 mb-6 bg-gray-800/30 rounded-lg p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
              activeTab === tab.id
                ? 'bg-blue-500 text-white shadow-lg'
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/50'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* タブコンテンツ */}
      {activeTab === 'overview' && analysis && (
        <div className="space-y-6">
          {/* 基本統計 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/30">
              <div className="text-2xl font-bold text-blue-400">{analysis.totalPoints}</div>
              <div className="text-sm text-gray-400">総ポイント数</div>
            </div>
            <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/30">
              <div className="text-2xl font-bold text-purple-400">{analysis.averageIntensity.toFixed(2)}</div>
              <div className="text-sm text-gray-400">平均強度</div>
            </div>
          </div>

          {/* 視線パターン */}
          <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/30">
            <div className="flex items-center gap-3 mb-3">
              {getPatternIcon(analysis.pattern)}
              <span className="font-medium text-gray-200">視線パターン</span>
            </div>
            <div className="text-lg font-semibold text-gray-100">{getPatternText(analysis.pattern)}</div>
            <div className="text-sm text-gray-400 mt-1">
              注意力スコア: {analysis.attentionScore.toFixed(1)}%
            </div>
          </div>

          {/* 視線分布分析 */}
          <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/30">
            <h4 className="font-medium text-gray-200 mb-3">視線分布分析</h4>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-gray-700/30 rounded p-2">
                <div className="text-sm font-medium text-gray-300">左上</div>
                <div className="text-lg font-bold text-blue-400">{analysis.distribution.topLeft}</div>
              </div>
              <div className="bg-gray-700/30 rounded p-2">
                <div className="text-sm font-medium text-gray-300">右上</div>
                <div className="text-lg font-bold text-blue-400">{analysis.distribution.topRight}</div>
              </div>
              <div className="bg-gray-700/30 rounded p-2">
                <div className="text-sm font-medium text-gray-300">中央</div>
                <div className="text-lg font-bold text-green-400">{analysis.distribution.center}</div>
              </div>
              <div className="bg-gray-700/30 rounded p-2">
                <div className="text-sm font-medium text-gray-300">左下</div>
                <div className="text-lg font-bold text-blue-400">{analysis.distribution.bottomLeft}</div>
              </div>
              <div className="bg-gray-700/30 rounded p-2">
                <div className="text-sm font-medium text-gray-300">右下</div>
                <div className="text-lg font-bold text-blue-400">{analysis.distribution.bottomRight}</div>
              </div>
            </div>
          </div>

          {/* 瞳孔・目の状態分析 */}
          {pupilAnalysis && (
            <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/30">
              <h4 className="font-medium text-gray-200 mb-3">瞳孔分析</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-400">左目瞳孔</span>
                    <span className="text-sm font-medium text-gray-200">{pupilAnalysis.avgPupilSize.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-400">右目瞳孔</span>
                    <span className="text-sm font-medium text-gray-200">{pupilAnalysis.avgPupilSize.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-400">瞳孔対称性</span>
                    <span className={`text-sm font-medium ${pupilAnalysis.asymmetry < 0.1 ? 'text-green-400' : 'text-yellow-400'}`}>
                      {pupilAnalysis.asymmetry < 0.1 ? '良好' : '不良'}
                    </span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-400">左目開き</span>
                    <span className="text-sm font-medium text-gray-200">{pupilAnalysis.avgOpenness.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-400">右目開き</span>
                    <span className="text-sm font-medium text-gray-200">{pupilAnalysis.avgOpenness.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-400">平均瞳孔サイズ</span>
                    <span className="text-sm font-medium text-gray-200">{pupilAnalysis.avgPupilSize.toFixed(1)}%</span>
                    </div>
                </div>
              </div>
            </div>
          )}

          {/* 集中エリア */}
          <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/30">
            <h4 className="font-medium text-gray-200 mb-3">集中エリア</h4>
            <div className="space-y-2">
              {Object.entries(analysis.distribution)
                .filter(([_, count]) => count > 0)
                .sort(([_, a], [__, b]) => b - a)
                .slice(0, 3)
                .map(([area, count]) => (
                  <div key={area} className="flex justify-between items-center">
                    <span className="text-sm text-gray-400 capitalize">{area.replace(/([A-Z])/g, ' $1').trim()}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-blue-400 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${(count / analysis.totalPoints) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-gray-200">{count}</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* 顔検出情報 */}
          {faceData && (
            <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/30">
              <h4 className="font-medium text-gray-200 mb-3">顔検出情報</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">検出信頼度</span>
                  <span className="text-sm font-medium text-gray-200">{(faceData.left.pupil + faceData.right.pupil) / 2 * 100}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">ランドマーク数</span>
                  <span className="text-sm font-medium text-gray-200">{(faceData.left.pupil + faceData.right.pupil) / 2 * 100}%</span>
                </div>
                <div className="text-xs text-gray-500">
                  検出されたランドマーク: {faceData.left.pupil + faceData.right.pupil}
                </div>
              </div>
            </div>
          )}

          {/* リアルタイム更新インジケーター */}
          <div className="flex items-center gap-2 text-green-400 text-sm">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span>リアルタイム更新中</span>
          </div>
        </div>
      )}

      {/* 視線パターン可視化タブ */}
      {activeTab === 'patterns' && (
        <GazePatternVisualization
          gazeHistory={gazeHistory.map(point => ({
            x: point.x,
            y: point.y,
            timestamp: point.timestamp,
            intensity: point.intensity
          }))}
          screenDimensions={{ width: 1920, height: 1080 }}
          timeRange={{ start: Date.now() - 60000, end: Date.now() }}
          isActive={isActive}
        />
      )}

      {/* 集中度時系列分析タブ */}
      {activeTab === 'timeseries' && (
        <FocusTimeSeriesAnalysis
          focusData={gazeHistory.map((point, index) => ({
            timestamp: point.timestamp,
            focusScore: Math.max(0, Math.min(100, 100 - (point.intensity * 100))),
            gazeStability: calculateGazeStability(gazeHistory, index),
            pupilSize: calculatePupilSize(point),
            blinkRate: calculateBlinkRate(gazeHistory, point.timestamp),
            saccadeCount: calculateSaccadeCount(gazeHistory, index)
          }))}
          timeRange={{ start: Date.now() - 300000, end: Date.now() }}
          isActive={isActive}
        />
      )}

      {/* 個人学習曲線タブ */}
      {activeTab === 'learning' && (
        <PersonalLearningCurve
          sessions={[
            {
              id: '1',
              date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
              duration: 45,
              focusScore: 75,
              gazeAccuracy: 85,
              calibrationQuality: 90,
              tasks: ['コーディング', 'デバッグ'],
              environment: '自宅',
              mood: 'good'
            },
            {
              id: '2',
              date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
              duration: 60,
              focusScore: 82,
              gazeAccuracy: 88,
              calibrationQuality: 92,
              tasks: ['設計', '実装'],
              environment: 'オフィス',
              mood: 'excellent'
            },
            {
              id: '3',
              date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
              duration: 30,
              focusScore: 68,
              gazeAccuracy: 78,
              calibrationQuality: 85,
              tasks: ['テスト', 'レビュー'],
              environment: '自宅',
              mood: 'neutral'
            }
          ]}
          timeRange="month"
          isActive={isActive}
        />
      )}
    </div>
  );
};

export default GazeAnalysis;
