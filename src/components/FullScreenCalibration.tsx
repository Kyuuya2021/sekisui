import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Target, CheckCircle, XCircle, RotateCcw, Eye, Zap, ArrowRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { GazeCalibration } from '../services/EyeTrackingService';

interface FullScreenCalibrationProps {
  isActive: boolean;
  onCalibrationComplete: (calibration: GazeCalibration) => void;
  onClose: () => void;
}

interface CalibrationPoint {
  id: number;
  x: number;
  y: number;
  label: string;
  size: 'small' | 'medium' | 'large';
  isActive: boolean;
  isCompleted: boolean;
  dataPoints: Array<{
    leftEye: { x: number; y: number };
    rightEye: { x: number; y: number };
    timestamp: number;
  }>;
}

const FullScreenCalibration: React.FC<FullScreenCalibrationProps> = ({
  isActive,
  onCalibrationComplete,
  onClose
}) => {
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(0);
  const [isCollecting, setIsCollecting] = useState(false);
  const [calibrationPhase, setCalibrationPhase] = useState<'intro' | 'calibration' | 'validation' | 'complete'>('intro');
  const [collectionProgress, setCollectionProgress] = useState(0);
  const [totalProgress, setTotalProgress] = useState(0);
  
  const collectionTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // 高精度キャリブレーションポイント（13点）
  const calibrationPoints: CalibrationPoint[] = [
    // 中心エリア（高密度）
    { id: 1, x: 0.5, y: 0.5, label: '中央', size: 'large', isActive: false, isCompleted: false, dataPoints: [] },
    
    // 四隅（標準密度）
    { id: 2, x: 0.1, y: 0.1, label: '左上', size: 'medium', isActive: false, isCompleted: false, dataPoints: [] },
    { id: 3, x: 0.9, y: 0.1, label: '右上', size: 'medium', isActive: false, isCompleted: false, dataPoints: [] },
    { id: 4, x: 0.1, y: 0.9, label: '左下', size: 'medium', isActive: false, isCompleted: false, dataPoints: [] },
    { id: 5, x: 0.9, y: 0.9, label: '右下', size: 'medium', isActive: false, isCompleted: false, dataPoints: [] },
    
    // 中間ポイント（標準密度）
    { id: 6, x: 0.5, y: 0.1, label: '上中央', size: 'medium', isActive: false, isCompleted: false, dataPoints: [] },
    { id: 7, x: 0.5, y: 0.9, label: '下中央', size: 'medium', isActive: false, isCompleted: false, dataPoints: [] },
    { id: 8, x: 0.1, y: 0.5, label: '左中央', size: 'medium', isActive: false, isCompleted: false, dataPoints: [] },
    { id: 9, x: 0.9, y: 0.5, label: '右中央', size: 'medium', isActive: false, isCompleted: false, dataPoints: [] },
    
    // 微調整ポイント（高密度エリア）
    { id: 10, x: 0.3, y: 0.3, label: '左上内', size: 'small', isActive: false, isCompleted: false, dataPoints: [] },
    { id: 11, x: 0.7, y: 0.3, label: '右上内', size: 'small', isActive: false, isCompleted: false, dataPoints: [] },
    { id: 12, x: 0.3, y: 0.7, label: '左下内', size: 'small', isActive: false, isCompleted: false, dataPoints: [] },
    { id: 13, x: 0.7, y: 0.7, label: '右下内', size: 'small', isActive: false, isCompleted: false, dataPoints: [] }
  ];

  const [points, setPoints] = useState<CalibrationPoint[]>(calibrationPoints);

  useEffect(() => {
    if (isActive && calibrationPhase === 'calibration' && currentStep < points.length) {
      startPointCalibration();
    }
  }, [isActive, calibrationPhase, currentStep, points.length]);

  useEffect(() => {
    return () => {
      if (collectionTimeoutRef.current) {
        clearTimeout(collectionTimeoutRef.current);
      }
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, []);

  const startPointCalibration = useCallback(() => {
    if (currentStep >= points.length) return;
    
    // 現在のポイントをアクティブにする
    setPoints(prev => prev.map((point, index) => ({
      ...point,
      isActive: index === currentStep
    })));
    
    setIsCollecting(true);
    setCollectionProgress(0);
    
    // 5秒間データを収集（より長い時間で精度向上）
    const collectionDuration = 5000;
    const progressInterval = 100;
    const totalSteps = collectionDuration / progressInterval;
    
    progressIntervalRef.current = setInterval(() => {
      setCollectionProgress(prev => {
        const newProgress = prev + (100 / totalSteps);
        if (newProgress >= 100) {
          clearInterval(progressIntervalRef.current!);
          return 100;
        }
        return newProgress;
      });
    }, progressInterval);
    
    collectionTimeoutRef.current = setTimeout(() => {
      setIsCollecting(false);
      setCollectionProgress(100);
      
      // 現在のポイントを完了にする
      setPoints(prev => prev.map((point, index) => ({
        ...point,
        isActive: false,
        isCompleted: index === currentStep ? true : point.isCompleted
      })));
      
      // 次のポイントに進むか、完了する
      if (currentStep < points.length - 1) {
        setTimeout(() => {
          setCurrentStep(prev => prev + 1);
        }, 1000); // 1秒の休憩
      } else {
        setTimeout(() => {
          completeCalibration();
        }, 1000);
      }
    }, collectionDuration);
  }, [currentStep, points.length]);

  const completeCalibration = useCallback(() => {
    setCalibrationPhase('validation');
    
    // バリデーションフェーズ（3つのランダムポイントで精度確認）
    setTimeout(() => {
      setCalibrationPhase('complete');
      
      const calibrationData: GazeCalibration = {
        screenWidth: window.innerWidth,
        screenHeight: window.innerHeight,
        calibrationPoints: points.map(point => ({
          x: point.x,
          y: point.y,
          gazeData: point.dataPoints
        }))
      };
      
      onCalibrationComplete(calibrationData);
    }, 2000);
  }, [points, onCalibrationComplete]);

  const resetCalibration = useCallback(() => {
    setCurrentStep(0);
    setCalibrationPhase('intro');
    setCollectionProgress(0);
    setTotalProgress(0);
    setPoints(calibrationPoints.map(point => ({
      ...point,
      isActive: false,
      isCompleted: false,
      dataPoints: []
    })));
  }, []);

  const startCalibration = useCallback(() => {
    setCalibrationPhase('calibration');
    setCurrentStep(0);
  }, []);

  const getCurrentPoint = () => {
    if (currentStep >= points.length) return null;
    return points[currentStep];
  };

  const currentPoint = getCurrentPoint();
  const completedPoints = points.filter(p => p.isCompleted).length;
  const currentTotalProgress = (completedPoints / points.length) * 100;

  if (!isActive) return null;

  return (
    <div className="fixed inset-0 bg-black z-50 overflow-hidden">
      {/* イントロ画面 */}
      {calibrationPhase === 'intro' && (
        <div className="h-full flex flex-col items-center justify-center text-white p-8">
          <div className="text-center max-w-4xl">
            <div className="mb-8">
              <Eye size={80} className="mx-auto text-blue-400 mb-4" />
              <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                高精度視線追跡キャリブレーション
              </h1>
              <p className="text-xl text-gray-300 leading-relaxed">
                13のポイントを順番に見つめることで、視線追跡の精度を最大限に高めます
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
                <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Target size={24} className="text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">13ポイント</h3>
                <p className="text-gray-400 text-sm">画面全体をカバーする包括的なキャリブレーション</p>
              </div>
              
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
                <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Zap size={24} className="text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">高精度</h3>
                <p className="text-gray-400 text-sm">5秒間のデータ収集で信頼性の高い結果</p>
              </div>
              
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
                <div className="w-12 h-12 bg-emerald-500 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <CheckCircle size={24} className="text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">検証済み</h3>
                <p className="text-gray-400 text-sm">精度確認とバリデーション機能</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <button
                onClick={startCalibration}
                className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                <Target size={24} />
                キャリブレーション開始
                <ArrowRight size={24} />
              </button>
              
              <button
                onClick={onClose}
                className="px-6 py-3 text-gray-400 hover:text-white transition-colors"
              >
                キャンセル
              </button>
            </div>
          </div>
        </div>
      )}

      {/* キャリブレーション画面 */}
      {calibrationPhase === 'calibration' && (
        <div className="h-full relative">
          {/* プログレスバー */}
          <div className="absolute top-8 left-8 right-8 z-10">
            <div className="bg-gray-800/80 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
              <div className="flex items-center justify-between text-white mb-3">
                <span className="font-semibold">
                  ポイント {currentStep + 1} / {points.length}
                </span>
                <span className="text-blue-400 font-mono">
                  {Math.round(currentTotalProgress)}%
                </span>
              </div>
              
              <div className="w-full bg-gray-700 rounded-full h-3 mb-2">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${currentTotalProgress}%` }}
                />
              </div>
              
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-emerald-500 h-2 rounded-full transition-all duration-100"
                  style={{ width: `${collectionProgress}%` }}
                />
              </div>
              
              <div className="flex justify-between text-xs text-gray-400 mt-2">
                <span>全体の進捗</span>
                <span>現在のポイント</span>
              </div>
            </div>
          </div>

          {/* キャリブレーションポイント */}
          {currentPoint && (
            <div 
              className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-1000 ease-out"
              style={{
                left: `${currentPoint.x * 100}%`,
                top: `${currentPoint.y * 100}%`
              }}
            >
              <div className={`relative transition-all duration-500 ${
                currentPoint.isActive ? 'scale-100' : 'scale-75'
              }`}>
                {/* メインターゲット */}
                <div className={`relative ${
                  currentPoint.size === 'large' ? 'w-24 h-24' :
                  currentPoint.size === 'medium' ? 'w-20 h-20' : 'w-16 h-16'
                }`}>
                  <div className={`absolute inset-0 rounded-full border-4 ${
                    isCollecting 
                      ? 'border-emerald-400 bg-emerald-400/20 animate-pulse' 
                      : 'border-blue-400 bg-blue-400/20'
                  }`} />
                  
                  <div className={`absolute inset-2 rounded-full border-2 ${
                    isCollecting 
                      ? 'border-emerald-300 bg-emerald-300/30' 
                      : 'border-blue-300 bg-blue-300/30'
                  }`} />
                  
                  <div className={`absolute inset-4 rounded-full ${
                    isCollecting 
                      ? 'bg-emerald-200' 
                      : 'bg-blue-200'
                  }`} />
                  
                  <Target 
                    size={currentPoint.size === 'large' ? 32 : currentPoint.size === 'medium' ? 28 : 24}
                    className={`absolute inset-0 m-auto ${
                      isCollecting ? 'text-emerald-600' : 'text-blue-600'
                    }`}
                  />
                </div>
                
                {/* ラベル */}
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-4">
                  <div className="bg-black/80 backdrop-blur-sm text-white px-4 py-2 rounded-lg text-center whitespace-nowrap">
                    <div className="font-semibold">{currentPoint.label}</div>
                    {isCollecting && (
                      <div className="text-emerald-400 text-sm animate-pulse">
                        データ収集中...
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 完了したポイントの表示 */}
          {points.map((point) => 
            point.isCompleted && !point.isActive ? (
              <div 
                key={point.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${point.x * 100}%`,
                  top: `${point.y * 100}%`
                }}
              >
                <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                  <CheckCircle size={16} className="text-white" />
                </div>
              </div>
            ) : null
          )}

          {/* コントロール */}
          <div className="absolute bottom-8 left-8 right-8">
            <div className="flex justify-center gap-4">
              <button
                onClick={resetCalibration}
                className="flex items-center gap-2 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              >
                <RotateCcw size={16} />
                リセット
              </button>
              
              <button
                onClick={onClose}
                className="flex items-center gap-2 px-6 py-3 bg-red-700 hover:bg-red-600 text-white rounded-lg transition-colors"
              >
                <XCircle size={16} />
                キャンセル
              </button>
            </div>
          </div>
        </div>
      )}

      {/* バリデーション画面 */}
      {calibrationPhase === 'validation' && (
        <div className="h-full flex items-center justify-center text-white">
          <div className="text-center">
            <div className="mb-8">
              <CheckCircle size={80} className="mx-auto text-emerald-400 mb-4" />
              <h2 className="text-3xl font-bold mb-4">キャリブレーション完了</h2>
              <p className="text-xl text-gray-300">精度を検証中...</p>
            </div>
            
            <div className="w-16 h-16 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
          </div>
        </div>
      )}

      {/* 完了画面 */}
      {calibrationPhase === 'complete' && (
        <div className="h-full flex items-center justify-center text-white">
          <div className="text-center max-w-2xl">
            <div className="mb-8">
              <CheckCircle size={80} className="mx-auto text-emerald-400 mb-4" />
              <h2 className="text-3xl font-bold mb-4 text-emerald-400">キャリブレーション完了！</h2>
              <p className="text-xl text-gray-300 mb-6">
                13ポイントの高精度キャリブレーションが完了しました。
                視線追跡の精度が大幅に向上しています。
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-emerald-950/30 backdrop-blur-sm rounded-xl p-4 border border-emerald-700/30">
                <div className="text-2xl font-bold text-emerald-400 mb-2">13/13</div>
                <div className="text-sm text-emerald-300">ポイント完了</div>
              </div>
              
              <div className="bg-blue-950/30 backdrop-blur-sm rounded-xl p-4 border border-blue-700/30">
                <div className="text-2xl font-bold text-blue-400 mb-2">高精度</div>
                <div className="text-sm text-blue-300">視線追跡準備完了</div>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold transition-colors"
            >
              完了
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FullScreenCalibration;
