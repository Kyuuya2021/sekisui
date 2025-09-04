import React, { useMemo, useRef, useEffect } from 'react';
import { Eye, Target, TrendingUp, Clock, MapPin } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface GazePoint {
  x: number;
  y: number;
  timestamp: number;
  intensity?: number;
}

interface GazePatternVisualizationProps {
  gazeHistory: GazePoint[];
  screenDimensions: { width: number; height: number };
  timeRange: { start: number; end: number };
  isActive: boolean;
}

const GazePatternVisualization: React.FC<GazePatternVisualizationProps> = ({
  gazeHistory,
  screenDimensions,
  timeRange,
  isActive
}) => {
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heatmapCanvasRef = useRef<HTMLCanvasElement>(null);

  // 視線パターンの統計を計算
  const patternStats = useMemo(() => {
    if (gazeHistory.length < 2) return null;

    const points = gazeHistory.filter(point => 
      point.timestamp >= timeRange.start && point.timestamp <= timeRange.end
    );

    if (points.length < 2) return null;

    // 注視点のクラスタリング
    const clusters: GazePoint[][] = [];
    const clusterThreshold = 50; // ピクセル

    points.forEach(point => {
      let addedToCluster = false;
      
      for (const cluster of clusters) {
        const clusterCenter = {
          x: cluster.reduce((sum, p) => sum + p.x, 0) / cluster.length,
          y: cluster.reduce((sum, p) => sum + p.y, 0) / cluster.length
        };
        
        const distance = Math.sqrt(
          Math.pow(point.x - clusterCenter.x, 2) + 
          Math.pow(point.y - clusterCenter.y, 2)
        );
        
        if (distance < clusterThreshold) {
          cluster.push(point);
          addedToCluster = true;
          break;
        }
      }
      
      if (!addedToCluster) {
        clusters.push([point]);
      }
    });

    // 視線移動の分析
    let totalDistance = 0;
    let saccadeCount = 0;
    const saccadeThreshold = 100; // ピクセル

    for (let i = 1; i < points.length; i++) {
      const distance = Math.sqrt(
        Math.pow(points[i].x - points[i-1].x, 2) + 
        Math.pow(points[i].y - points[i-1].y, 2)
      );
      totalDistance += distance;
      
      if (distance > saccadeThreshold) {
        saccadeCount++;
      }
    }

    // 注視時間の分析
    const fixationDurations: number[] = [];
    let currentFixationStart = 0;
    let currentFixationDuration = 0;
    const fixationThreshold = 30; // ピクセル

    for (let i = 1; i < points.length; i++) {
      const distance = Math.sqrt(
        Math.pow(points[i].x - points[i-1].x, 2) + 
        Math.pow(points[i].y - points[i-1].y, 2)
      );
      
      if (distance < fixationThreshold) {
        currentFixationDuration += points[i].timestamp - points[i-1].timestamp;
      } else {
        if (currentFixationDuration > 0) {
          fixationDurations.push(currentFixationDuration);
        }
        currentFixationStart = points[i].timestamp;
        currentFixationDuration = 0;
      }
    }

    return {
      totalPoints: points.length,
      clusters: clusters.length,
      averageClusterSize: clusters.reduce((sum, c) => sum + c.length, 0) / clusters.length,
      totalDistance,
      averageDistance: totalDistance / (points.length - 1),
      saccadeCount,
      saccadeFrequency: saccadeCount / (timeRange.end - timeRange.start) * 1000, // 1秒あたり
      averageFixationDuration: fixationDurations.length > 0 
        ? fixationDurations.reduce((sum, d) => sum + d, 0) / fixationDurations.length 
        : 0,
      maxFixationDuration: Math.max(...fixationDurations, 0),
      coverage: calculateCoverage(points, screenDimensions)
    };
  }, [gazeHistory, timeRange, screenDimensions]);

  // 画面カバレッジを計算
  const calculateCoverage = (points: GazePoint[], dimensions: { width: number; height: number }) => {
    const gridSize = 50; // 50x50ピクセルのグリッド
    const gridCols = Math.ceil(dimensions.width / gridSize);
    const gridRows = Math.ceil(dimensions.height / gridSize);
    const visitedCells = new Set<string>();

    points.forEach(point => {
      const col = Math.floor(point.x / gridSize);
      const row = Math.floor(point.y / gridSize);
      visitedCells.add(`${col},${row}`);
    });

    return (visitedCells.size / (gridCols * gridRows)) * 100;
  };

  // ヒートマップを描画
  useEffect(() => {
    if (!heatmapCanvasRef.current || !patternStats) return;

    const canvas = heatmapCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // キャンバスサイズを設定
    canvas.width = screenDimensions.width;
    canvas.height = screenDimensions.height;

    // 背景をクリア
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // ヒートマップの描画
    const points = gazeHistory.filter(point => 
      point.timestamp >= timeRange.start && point.timestamp <= timeRange.end
    );

    const heatmapData: { [key: string]: number } = {};
    const radius = 30;

    points.forEach(point => {
      for (let dx = -radius; dx <= radius; dx++) {
        for (let dy = -radius; dy <= radius; dy++) {
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance <= radius) {
            const x = Math.round(point.x + dx);
            const y = Math.round(point.y + dy);
            
            if (x >= 0 && x < canvas.width && y >= 0 && y < canvas.height) {
              const key = `${x},${y}`;
              const intensity = Math.max(0, 1 - distance / radius);
              heatmapData[key] = (heatmapData[key] || 0) + intensity;
            }
          }
        }
      }
    });

    // ヒートマップを描画
    Object.entries(heatmapData).forEach(([key, intensity]) => {
      const [x, y] = key.split(',').map(Number);
      const alpha = Math.min(0.8, intensity * 0.3);
      
      ctx.fillStyle = `rgba(59, 130, 246, ${alpha})`;
      ctx.fillRect(x, y, 1, 1);
    });
  }, [gazeHistory, timeRange, screenDimensions, patternStats]);

  // 視線軌跡を描画
  useEffect(() => {
    if (!canvasRef.current || !patternStats) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // キャンバスサイズを設定
    canvas.width = screenDimensions.width;
    canvas.height = screenDimensions.height;

    // 背景をクリア
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const points = gazeHistory.filter(point => 
      point.timestamp >= timeRange.start && point.timestamp <= timeRange.end
    );

    if (points.length < 2) return;

    // 視線軌跡を描画
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.6)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    
    ctx.stroke();

    // 注視点を描画
    points.forEach((point, index) => {
      const alpha = 0.3 + (index / points.length) * 0.7;
      const radius = 3 + (index / points.length) * 4;
      
      ctx.fillStyle = `rgba(59, 130, 246, ${alpha})`;
      ctx.beginPath();
      ctx.arc(point.x, point.y, radius, 0, 2 * Math.PI);
      ctx.fill();
    });
  }, [gazeHistory, timeRange, screenDimensions, patternStats]);

  if (!isActive || !patternStats) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <div className="text-center text-gray-400">
          <Eye size={48} className="mx-auto mb-4 opacity-50" />
          <p>視線追跡データがありません</p>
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
              <p className="text-sm text-gray-400">注視点</p>
              <p className="text-xl font-bold text-white">{patternStats.totalPoints}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <TrendingUp size={20} className="text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">視線移動</p>
              <p className="text-xl font-bold text-white">{Math.round(patternStats.totalDistance)}px</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
              <Clock size={20} className="text-emerald-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">平均注視時間</p>
              <p className="text-xl font-bold text-white">{Math.round(patternStats.averageFixationDuration)}ms</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center">
              <MapPin size={20} className="text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">画面カバレッジ</p>
              <p className="text-xl font-bold text-white">{Math.round(patternStats.coverage)}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* 可視化キャンバス */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 視線軌跡 */}
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-blue-400" />
            視線軌跡
          </h3>
          <div className="relative bg-black rounded-lg overflow-hidden">
            <canvas
              ref={canvasRef}
              className="w-full h-64 cursor-crosshair"
              style={{ imageRendering: 'pixelated' }}
            />
            <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
              {patternStats.totalPoints} ポイント
            </div>
          </div>
        </div>

        {/* ヒートマップ */}
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Target size={20} className="text-purple-400" />
            注視密度ヒートマップ
          </h3>
          <div className="relative bg-black rounded-lg overflow-hidden">
            <canvas
              ref={heatmapCanvasRef}
              className="w-full h-64 cursor-crosshair"
              style={{ imageRendering: 'pixelated' }}
            />
            <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
              {patternStats.clusters} クラスター
            </div>
          </div>
        </div>
      </div>

      {/* 詳細分析 */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <h3 className="text-lg font-semibold text-white mb-4">詳細分析</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h4 className="text-sm font-medium text-gray-400 mb-2">視線移動パターン</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-300">サッカード数</span>
                <span className="text-sm font-mono text-white">{patternStats.saccadeCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-300">サッカード頻度</span>
                <span className="text-sm font-mono text-white">{patternStats.saccadeFrequency.toFixed(1)}/秒</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-300">平均移動距離</span>
                <span className="text-sm font-mono text-white">{Math.round(patternStats.averageDistance)}px</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-gray-400 mb-2">注視パターン</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-300">最大注視時間</span>
                <span className="text-sm font-mono text-white">{Math.round(patternStats.maxFixationDuration)}ms</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-300">クラスター数</span>
                <span className="text-sm font-mono text-white">{patternStats.clusters}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-300">平均クラスターサイズ</span>
                <span className="text-sm font-mono text-white">{patternStats.averageClusterSize.toFixed(1)}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-gray-400 mb-2">画面利用効率</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-300">画面カバレッジ</span>
                <span className="text-sm font-mono text-white">{patternStats.coverage.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-300">データポイント</span>
                <span className="text-sm font-mono text-white">{patternStats.totalPoints}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-300">分析時間</span>
                <span className="text-sm font-mono text-white">{Math.round((timeRange.end - timeRange.start) / 1000)}秒</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GazePatternVisualization;
