import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Eye, Target, CheckCircle, AlertCircle, Settings, Play, Pause, RotateCcw } from 'lucide-react';
import { 
  EyeTrackingService, 
  CalibrationPoint, 
  GazeCalibration,
  EyeTrackingConfig 
} from '../services/EyeTrackingService';

interface EyeTrackingCalibrationProps {
  onCalibrationComplete: (calibration: GazeCalibration) => void;
  onClose: () => void;
  eyeTrackingService: EyeTrackingService;
}

export const EyeTrackingCalibration: React.FC<EyeTrackingCalibrationProps> = ({
  onCalibrationComplete,
  onClose,
  eyeTrackingService
}) => {
  const [currentStep, setCurrentStep] = useState<'setup' | 'calibrating' | 'complete' | 'error'>('setup');
  const [calibrationProgress, setCalibrationProgress] = useState(0);
  const [currentPointIndex, setCurrentPointIndex] = useState(0);
  const [calibrationResult, setCalibrationResult] = useState<GazeCalibration | null>(null);
  const [error, setError] = useState<string>('');
  const [config, setConfig] = useState<EyeTrackingConfig>(eyeTrackingService.getConfig());
  const [isPaused, setIsPaused] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const calibrationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // キャリブレーションポイントの定義（9ポイントグリッド）
  const calibrationPoints: CalibrationPoint[] = [
    { x: 0.1, y: 0.1, targetX: 0.1, targetY: 0.1 },   // 左上
    { x: 0.5, y: 0.1, targetX: 0.5, targetY: 0.1 },   // 上中央
    { x: 0.9, y: 0.1, targetX: 0.9, targetY: 0.1 },   // 右上
    { x: 0.1, y: 0.5, targetX: 0.1, targetY: 0.5 },   // 左中央
    { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 },   // 中央
    { x: 0.9, y: 0.5, targetX: 0.9, targetY: 0.5 },   // 右中央
    { x: 0.1, y: 0.9, targetX: 0.1, targetY: 0.9 },   // 左下
    { x: 0.5, y: 0.9, targetX: 0.5, targetY: 0.9 },   // 下中央
    { x: 0.9, y: 0.9, targetX: 0.9, targetY: 0.9 }    // 右下
  ];

  useEffect(() => {
    // コンポーネントのマウント時にビデオストリームを開始
    startVideoStream();
    
    return () => {
      // クリーンアップ
      if (calibrationTimeoutRef.current) {
        clearTimeout(calibrationTimeoutRef.current);
      }
    };
  }, []);

  const startVideoStream = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: { ideal: 640 }, 
            height: { ideal: 480 },
            facingMode: 'user'
          } 
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      }
    } catch (err) {
      setError('カメラへのアクセスに失敗しました');
      setCurrentStep('error');
    }
  };

  const startCalibration = async () => {
    if (!videoRef.current || !canvasRef.current) {
      setError('ビデオまたはキャンバスが利用できません');
      return;
    }

    setCurrentStep('calibrating');
    setCalibrationProgress(0);
    setCurrentPointIndex(0);
    setError('');

    try {
      // 視線追跡サービスを初期化
      await eyeTrackingService.initialize();
      
      // キャリブレーションを開始
      const calibration = await eyeTrackingService.startCalibration(
        calibrationPoints,
        (progress) => {
          setCalibrationProgress(progress);
          setCurrentPointIndex(Math.floor(progress * calibrationPoints.length));
        },
        (result) => {
          setCalibrationResult(result);
          setCurrentStep('complete');
        }
      );

      setCalibrationResult(calibration);
      setCurrentStep('complete');
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'キャリブレーションに失敗しました';
      setError(errorMessage);
      setCurrentStep('error');
    }
  };

  const pauseCalibration = () => {
    setIsPaused(true);
    if (calibrationTimeoutRef.current) {
      clearTimeout(calibrationTimeoutRef.current);
    }
  };

  const resumeCalibration = () => {
    setIsPaused(false);
    // キャリブレーションを再開
    startCalibration();
  };

  const resetCalibration = () => {
    setCurrentStep('setup');
    setCalibrationProgress(0);
    setCurrentPointIndex(0);
    setCalibrationResult(null);
    setError('');
    setIsPaused(false);
  };

  const handleCalibrationComplete = () => {
    if (calibrationResult) {
      onCalibrationComplete(calibrationResult);
    }
  };

  const updateConfig = (newConfig: Partial<EyeTrackingConfig>) => {
    const updatedConfig = { ...config, ...newConfig };
    setConfig(updatedConfig);
    eyeTrackingService.updateConfig(updatedConfig);
  };

  const getCurrentPointPosition = () => {
    if (currentStep !== 'calibrating' || currentPointIndex >= calibrationPoints.length) {
      return { x: 0, y: 0 };
    }

    const point = calibrationPoints[currentPointIndex];
    return {
      x: point.x * window.innerWidth,
      y: point.y * window.innerHeight
    };
  };

  const renderSetupScreen = () => (
    <div className="space-y-6">
      <div className="text-center">
        <Eye className="mx-auto h-16 w-16 text-blue-500 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">視線追跡キャリブレーション</h2>
        <p className="text-gray-300">
          視線追跡の精度を向上させるために、9つのポイントでキャリブレーションを行います。
          <br />
          各ポイントを3秒間見つめてください。
        </p>
      </div>

      <div className="bg-gray-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">設定</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              追跡間隔 (ms)
            </label>
            <input
              type="number"
              value={config.trackingInterval}
              onChange={(e) => updateConfig({ trackingInterval: parseInt(e.target.value) })}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
              min="25"
              max="200"
              step="25"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              品質閾値
            </label>
            <input
              type="number"
              value={config.qualityThreshold}
              onChange={(e) => updateConfig({ qualityThreshold: parseFloat(e.target.value) })}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
              min="0.1"
              max="1.0"
              step="0.1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              スムージング係数
            </label>
            <input
              type="number"
              value={config.smoothingFactor}
              onChange={(e) => updateConfig({ smoothingFactor: parseFloat(e.target.value) })}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
              min="0.1"
              max="0.9"
              step="0.1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              最小顔信頼度
            </label>
            <input
              type="number"
              value={config.minFaceConfidence}
              onChange={(e) => updateConfig({ minFaceConfidence: parseFloat(e.target.value) })}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
              min="0.1"
              max="1.0"
              step="0.1"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-center space-x-4">
        <button
          onClick={startCalibration}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Play className="h-5 w-5" />
          <span>キャリブレーション開始</span>
        </button>
        <button
          onClick={onClose}
          className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-lg transition-colors"
        >
          キャンセル
        </button>
      </div>
    </div>
  );

  const renderCalibratingScreen = () => {
    const currentPoint = getCurrentPointPosition();
    
    return (
      <div className="relative h-full">
        {/* ビデオフィード */}
        <div className="absolute inset-0 flex items-center justify-center">
          <video
            ref={videoRef}
            className="w-full h-full object-cover rounded-lg"
            autoPlay
            muted
            playsInline
          />
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full"
            style={{ pointerEvents: 'none' }}
          />
        </div>

        {/* キャリブレーションポイント */}
        <div
          className="absolute w-8 h-8 bg-red-500 rounded-full border-4 border-white shadow-lg animate-pulse"
          style={{
            left: currentPoint.x - 16,
            top: currentPoint.y - 16,
            transform: 'translate(-50%, -50%)'
          }}
        >
          <Target className="w-full h-full text-white" />
        </div>

        {/* 進捗表示 */}
        <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm rounded-lg p-4 text-white">
          <div className="flex items-center space-x-2 mb-2">
            <Eye className="h-5 w-5 text-blue-400" />
            <span className="font-semibold">キャリブレーション中</span>
          </div>
          <div className="w-64 bg-gray-700 rounded-full h-2 mb-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${calibrationProgress * 100}%` }}
            />
          </div>
          <div className="text-sm text-gray-300">
            ポイント {currentPointIndex + 1} / {calibrationPoints.length}
            <br />
            {Math.round(calibrationProgress * 100)}% 完了
          </div>
        </div>

        {/* コントロール */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-4">
          {isPaused ? (
            <button
              onClick={resumeCalibration}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Play className="h-4 w-4" />
              <span>再開</span>
            </button>
          ) : (
            <button
              onClick={pauseCalibration}
              className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white font-semibold rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Pause className="h-4 w-4" />
              <span>一時停止</span>
            </button>
          )}
          <button
            onClick={resetCalibration}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-lg flex items-center space-x-2 transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            <span>リセット</span>
          </button>
        </div>

        {/* 指示 */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black/70 backdrop-blur-sm rounded-lg p-6 text-center text-white max-w-md">
          <Target className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <h3 className="text-xl font-bold mb-2">赤い点を見つめてください</h3>
          <p className="text-gray-300">
            画面に表示される赤い点を3秒間見つめてください。
            <br />
            頭を動かさず、目だけを動かしてください。
          </p>
        </div>
      </div>
    );
  };

  const renderCompleteScreen = () => {
    if (!calibrationResult) return null;

    return (
      <div className="space-y-6">
        <div className="text-center">
          <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">キャリブレーション完了</h2>
          <p className="text-gray-300">
            視線追跡のキャリブレーションが完了しました。
          </p>
        </div>

        <div className="bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">結果</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-400">精度:</span>
              <span className="ml-2 text-white font-semibold">
                {Math.round(calibrationResult.accuracy * 100)}%
              </span>
            </div>
            <div>
              <span className="text-gray-400">精度:</span>
              <span className="ml-2 text-white font-semibold">
                {Math.round(calibrationResult.precision * 100)}%
              </span>
            </div>
            <div>
              <span className="text-gray-400">品質:</span>
              <span className="ml-2 text-white font-semibold">
                {Math.round(calibrationResult.quality * 100)}%
              </span>
            </div>
            <div>
              <span className="text-gray-400">ポイント数:</span>
              <span className="ml-2 text-white font-semibold">
                {calibrationResult.calibrationPoints.length}
              </span>
            </div>
          </div>
        </div>

        <div className="flex justify-center space-x-4">
          <button
            onClick={handleCalibrationComplete}
            className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg flex items-center space-x-2 transition-colors"
          >
            <CheckCircle className="h-5 w-5" />
            <span>完了</span>
          </button>
          <button
            onClick={resetCalibration}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg flex items-center space-x-2 transition-colors"
          >
            <RotateCcw className="h-5 w-5" />
            <span>再キャリブレーション</span>
          </button>
        </div>
      </div>
    );
  };

  const renderErrorScreen = () => (
    <div className="space-y-6">
      <div className="text-center">
        <AlertCircle className="mx-auto h-16 w-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">エラーが発生しました</h2>
        <p className="text-gray-300 mb-4">
          {error}
        </p>
      </div>

      <div className="flex justify-center space-x-4">
        <button
          onClick={resetCalibration}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg flex items-center space-x-2 transition-colors"
        >
          <RotateCcw className="h-5 w-5" />
          <span>再試行</span>
        </button>
        <button
          onClick={onClose}
          className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-lg transition-colors"
        >
          閉じる
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-gray-900 rounded-2xl border border-gray-700 shadow-2xl w-full max-w-4xl h-[80vh] overflow-hidden">
        {/* ヘッダー */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <Eye className="h-6 w-6 text-blue-400" />
            <h1 className="text-xl font-bold text-white">視線追跡キャリブレーション</h1>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* コンテンツ */}
        <div className="p-6 h-full overflow-y-auto">
          {currentStep === 'setup' && renderSetupScreen()}
          {currentStep === 'calibrating' && renderCalibratingScreen()}
          {currentStep === 'complete' && renderCompleteScreen()}
          {currentStep === 'error' && renderErrorScreen()}
        </div>
      </div>
    </div>
  );
};

export default EyeTrackingCalibration;
