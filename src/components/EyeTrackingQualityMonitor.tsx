import React, { useState, useEffect, useRef } from 'react';
import { Eye, TrendingUp, TrendingDown, Activity, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { EyeTrackingService, EyeTrackingResult } from '../services/EyeTrackingService';

interface EyeTrackingQualityMonitorProps {
  eyeTrackingService: EyeTrackingService;
  isActive: boolean;
}

export const EyeTrackingQualityMonitor: React.FC<EyeTrackingQualityMonitorProps> = ({
  eyeTrackingService,
  isActive
}) => {
  const [currentResult, setCurrentResult] = useState<EyeTrackingResult | null>(null);
  const [qualityHistory, setQualityHistory] = useState<Array<{ timestamp: number; quality: number }>>([]);
  const [gazeHistory, setGazeHistory] = useState<Array<{ x: number; y: number; timestamp: number }>>([]);
  const [status, setStatus] = useState(eyeTrackingService.getStatus());
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [alerts, setAlerts] = useState<Array<{ id: string; type: 'warning' | 'error' | 'info'; message: string; timestamp: number }>>([]);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (isActive && !isMonitoring) {
      startMonitoring();
    } else if (!isActive && isMonitoring) {
      stopMonitoring();
    }

    return () => {
      stopMonitoring();
    };
  }, [isActive, isMonitoring]);

  const startMonitoring = () => {
    setIsMonitoring(true);
    
    // 品質変化のコールバックを設定
    eyeTrackingService.onQualityChange((quality) => {
      const timestamp = Date.now();
      setQualityHistory(prev => [...prev.slice(-99), { timestamp, quality }]);
      
      // 品質が低い場合のアラート
      if (quality < 0.3) {
        addAlert('error', `視線追跡の品質が低下しています: ${Math.round(quality * 100)}%`);
      } else if (quality < 0.6) {
        addAlert('warning', `視線追跡の品質が中程度です: ${Math.round(quality * 100)}%`);
      }
    });

    // 視線追跡の開始
    startTracking();
  };

  const stopMonitoring = () => {
    setIsMonitoring(false);
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  };

  const startTracking = () => {
    const track = () => {
      if (!isMonitoring) return;

      // 現在の状態を更新
      const currentStatus = eyeTrackingService.getStatus();
      setStatus(currentStatus);

      // 視線履歴を更新
      const gazeHistory = eyeTrackingService.getGazeHistory();
      setGazeHistory(gazeHistory.slice(-100)); // 最新100ポイント

      // キャンバスに視線軌跡を描画
      drawGazeTrail();

      // 次のフレームをスケジュール
      animationFrameRef.current = requestAnimationFrame(track);
    };

    track();
  };

  const drawGazeTrail = () => {
    const canvas = canvasRef.current;
    if (!canvas || gazeHistory.length < 2) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // キャンバスをクリア
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 視線軌跡を描画
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();

    gazeHistory.forEach((point, index) => {
      const x = (point.x / 640) * canvas.width; // 640はビデオの幅
      const y = (point.y / 480) * canvas.height; // 480はビデオの高さ

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();

    // 最新の視線位置を強調表示
    if (gazeHistory.length > 0) {
      const latest = gazeHistory[gazeHistory.length - 1];
      const x = (latest.x / 640) * canvas.width;
      const y = (latest.y / 480) * canvas.height;

      ctx.fillStyle = 'rgba(239, 68, 68, 0.8)';
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, 2 * Math.PI);
      ctx.fill();

      ctx.strokeStyle = 'white';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, 2 * Math.PI);
      ctx.stroke();
    }
  };

  const addAlert = (type: 'warning' | 'error' | 'info', message: string) => {
    const alert = {
      id: Date.now().toString(),
      type,
      message,
      timestamp: Date.now()
    };

    setAlerts(prev => [...prev.slice(-4), alert]); // 最新5件まで保持

    // 5秒後に自動削除
    setTimeout(() => {
      setAlerts(prev => prev.filter(a => a.id !== alert.id));
    }, 5000);
  };

  const removeAlert = (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  const getQualityColor = (quality: number): string => {
    if (quality >= 0.8) return 'text-green-400';
    if (quality >= 0.6) return 'text-yellow-400';
    if (quality >= 0.4) return 'text-orange-400';
    return 'text-red-400';
  };

  const getQualityIcon = (quality: number) => {
    if (quality >= 0.8) return <CheckCircle className="h-5 w-5 text-green-400" />;
    if (quality >= 0.6) return <Activity className="h-5 w-5 text-yellow-400" />;
    if (quality >= 0.4) return <AlertTriangle className="h-5 w-5 text-orange-400" />;
    return <XCircle className="h-5 w-5 text-red-400" />;
  };

  const getTrendDirection = (): 'up' | 'down' | 'stable' => {
    if (qualityHistory.length < 2) return 'stable';
    
    const recent = qualityHistory.slice(-5);
    const first = recent[0]?.quality || 0;
    const last = recent[recent.length - 1]?.quality || 0;
    
    const change = last - first;
    if (change > 0.1) return 'up';
    if (change < -0.1) return 'down';
    return 'stable';
  };

  const getTrendIcon = () => {
    const trend = getTrendDirection();
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-400" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-400" />;
      default:
        return <Activity className="h-4 w-4 text-gray-400" />;
    }
  };

  const getAverageQuality = (): number => {
    if (qualityHistory.length === 0) return 0;
    const sum = qualityHistory.reduce((acc, item) => acc + item.quality, 0);
    return sum / qualityHistory.length;
  };

  const getQualityTrend = (): number => {
    if (qualityHistory.length < 2) return 0;
    
    const recent = qualityHistory.slice(-10);
    if (recent.length < 2) return 0;
    
    const first = recent[0]?.quality || 0;
    const last = recent[recent.length - 1]?.quality || 0;
    
    return last - first;
  };

  return (
    <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-6 shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Eye className="h-6 w-6 text-blue-400" />
          <h2 className="text-xl font-bold text-white">視線追跡品質監視</h2>
        </div>
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${isMonitoring ? 'bg-green-400' : 'bg-gray-400'}`} />
          <span className="text-sm text-gray-300">
            {isMonitoring ? '監視中' : '停止中'}
          </span>
        </div>
      </div>

      {/* アラート */}
      {alerts.length > 0 && (
        <div className="mb-6 space-y-2">
          {alerts.map(alert => (
            <div
              key={alert.id}
              className={`p-3 rounded-lg border-l-4 ${
                alert.type === 'error' ? 'bg-red-900/20 border-red-500' :
                alert.type === 'warning' ? 'bg-yellow-900/20 border-yellow-500' :
                'bg-blue-900/20 border-blue-500'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {alert.type === 'error' && <XCircle className="h-4 w-4 text-red-400" />}
                  {alert.type === 'warning' && <AlertTriangle className="h-4 w-4 text-yellow-400" />}
                  {alert.type === 'info' && <Activity className="h-4 w-4 text-blue-400" />}
                  <span className="text-sm text-gray-200">{alert.message}</span>
                </div>
                <button
                  onClick={() => removeAlert(alert.id)}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 品質メトリクス */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white">品質メトリクス</h3>
          
          <div className="bg-gray-800/50 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-300">総合品質</span>
              <div className="flex items-center space-x-2">
                {getQualityIcon(getAverageQuality())}
                <span className={`font-semibold ${getQualityColor(getAverageQuality())}`}>
                  {Math.round(getAverageQuality() * 100)}%
                </span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-300">トレンド</span>
              <div className="flex items-center space-x-2">
                {getTrendIcon()}
                <span className={`text-sm ${
                  getQualityTrend() > 0 ? 'text-green-400' :
                  getQualityTrend() < 0 ? 'text-red-400' : 'text-gray-400'
                }`}>
                  {getQualityTrend() > 0 ? '+' : ''}{Math.round(getQualityTrend() * 100)}%
                </span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-300">フレームレート</span>
              <span className="text-white font-semibold">
                {Math.round(status.frameRate)} fps
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-300">キャリブレーション</span>
              <span className={`font-semibold ${status.isCalibrated ? 'text-green-400' : 'text-red-400'}`}>
                {status.isCalibrated ? '完了' : '未完了'}
              </span>
            </div>
          </div>
        </div>

        {/* 視線軌跡 */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white">視線軌跡</h3>
          
          <div className="bg-gray-800/50 rounded-lg p-4">
            <canvas
              ref={canvasRef}
              width={300}
              height={200}
              className="w-full h-48 bg-gray-900 rounded border border-gray-600"
            />
            <div className="mt-2 text-xs text-gray-400 text-center">
              最新100ポイントの視線軌跡
            </div>
          </div>
        </div>

        {/* リアルタイム統計 */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white">リアルタイム統計</h3>
          
          <div className="bg-gray-800/50 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-300">追跡状態</span>
              <span className={`font-semibold ${status.isTracking ? 'text-green-400' : 'text-red-400'}`}>
                {status.isTracking ? 'アクティブ' : '停止中'}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-300">初期化状態</span>
              <span className={`font-semibold ${status.isInitialized ? 'text-green-400' : 'text-red-400'}`}>
                {status.isInitialized ? '完了' : '未完了'}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-300">データポイント</span>
              <span className="text-white font-semibold">
                {gazeHistory.length}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-300">品質履歴</span>
              <span className="text-white font-semibold">
                {qualityHistory.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 品質履歴グラフ */}
      {qualityHistory.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-white mb-4">品質履歴</h3>
          
          <div className="bg-gray-800/50 rounded-lg p-4">
            <div className="h-32 flex items-end space-x-1">
              {qualityHistory.slice(-20).map((item, index) => {
                const height = (item.quality * 100) + '%';
                const color = item.quality >= 0.8 ? 'bg-green-400' :
                             item.quality >= 0.6 ? 'bg-yellow-400' :
                             item.quality >= 0.4 ? 'bg-orange-400' : 'bg-red-400';
                
                return (
                  <div
                    key={index}
                    className={`flex-1 ${color} rounded-t transition-all duration-300`}
                    style={{ height }}
                    title={`品質: ${Math.round(item.quality * 100)}%`}
                  />
                );
              })}
            </div>
            <div className="mt-2 text-xs text-gray-400 text-center">
              最新20フレームの品質推移
            </div>
          </div>
        </div>
      )}

      {/* アクション */}
      <div className="mt-6 flex justify-center space-x-4">
        <button
          onClick={() => eyeTrackingService.initialize()}
          disabled={!isActive}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
        >
          再初期化
        </button>
        
        <button
          onClick={() => {
            setQualityHistory([]);
            setGazeHistory([]);
          }}
          disabled={!isActive}
          className="px-4 py-2 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
        >
          履歴クリア
        </button>
      </div>
    </div>
  );
};

export default EyeTrackingQualityMonitor;
