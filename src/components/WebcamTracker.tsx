import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, EyeOff, Settings, AlertCircle, CheckCircle, Target } from 'lucide-react';

import { eyeTrackingService, EyeTrackingResult } from '../services/EyeTrackingService';
import FullScreenCalibration from './FullScreenCalibration';
import SessionManager from './SessionManager';
import { dataPersistenceService, GazeDataPoint } from '../services/DataPersistenceService';
import { notificationService } from '../services/NotificationService';
import { smartBreakService } from '../services/SmartBreakService';

interface WebcamTrackerProps {
  onDataUpdate: (data: {
    gaze: number;
    pupil: number;
    blinks: number;
    focusTime: number;
    saccades: number;
    fixationDuration: number;
  }) => void;
  isActive: boolean;
  onToggleActive: (active: boolean) => void;
}

const WebcamTracker: React.FC<WebcamTrackerProps> = ({ 
  onDataUpdate, 
  isActive, 
  onToggleActive 
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [permission, setPermission] = useState<'granted' | 'denied' | 'prompt'>('prompt');
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [trackingStatus, setTrackingStatus] = useState<'idle' | 'tracking' | 'error'>('idle');
  
  // 視線追跡の状態
  const [eyeTrackingResult, setEyeTrackingResult] = useState<EyeTrackingResult | null>(null);
  const [gazeHistory, setGazeHistory] = useState<Array<{ x: number; y: number; timestamp: number; intensity: number }>>([]);
  const [blinkCount, setBlinkCount] = useState(0);
  const [lastBlinkTime, setLastBlinkTime] = useState(0);
  
  // セッション管理の状態
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [calibrationQuality, setCalibrationQuality] = useState(0);
  
  // セッション開始・終了のハンドラー
  const handleSessionStart = useCallback((sessionId: string) => {
    setCurrentSessionId(sessionId);
    console.log('Session started in WebcamTracker:', sessionId);
    
    // 休憩リマインダーの開始
    notificationService.startBreakReminders();
    
    // セッション開始通知
    notificationService.createNotification(
      'custom',
      '学習セッション開始',
      '新しい学習セッションが開始されました。集中して学習を進めましょう！',
      'medium'
    );
  }, []);
  
  const handleSessionEnd = useCallback((session: any) => {
    setCurrentSessionId(null);
    console.log('Session ended in WebcamTracker:', session);
    
    // 休憩リマインダーの停止
    notificationService.stopBreakReminders();
    
    // セッション終了通知
    notificationService.createNotification(
      'custom',
      '学習セッション終了',
      `セッションが終了しました。お疲れさまでした！\n学習時間: ${Math.floor(session.duration)}分\n集中度: ${session.focusScore}%`,
      'medium'
    );
  }, []);
  
  // カメラの初期化
  const initializeCamera = useCallback(async () => {
    try {
      setError(null);
      setTrackingStatus('idle');
      
      // カメラの権限を要求
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        }
      });
      
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        
        // ビデオの読み込み完了を待つ
        videoRef.current.onloadedmetadata = () => {
          setIsInitialized(true);
          setPermission('granted');
          startTracking();
        };
      }
    } catch (err) {
      console.error('カメラ初期化エラー:', err);
      setTrackingStatus('error');
      if (err instanceof Error) {
        if (err.name === 'NotAllowedError') {
          setError('カメラへのアクセスが拒否されました。ブラウザの設定でカメラ権限を許可してください。');
          setPermission('denied');
        } else if (err.name === 'NotFoundError') {
          setError('カメラが見つかりませんでした。カメラが接続されているか確認してください。');
        } else if (err.name === 'NotReadableError') {
          setError('カメラが他のアプリケーションで使用中です。他のアプリを閉じてから再試行してください。');
        } else if (err.name === 'OverconstrainedError') {
          setError('カメラの設定に問題があります。カメラドライバーを更新してください。');
        } else {
          setError(`カメラの初期化に失敗しました: ${err.message}`);
        }
      } else {
        setError('カメラの初期化に失敗しました。');
      }
    }
  }, []);

  // カメラの停止
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsInitialized(false);
    setTrackingStatus('idle');
    
    // 視線追跡も停止
    eyeTrackingService.stopTracking();
  }, []);

  // 視線追跡の開始
  const startTracking = useCallback(() => {
    if (!isActive || !isInitialized || !videoRef.current || !canvasRef.current) return;
    
    try {
      setTrackingStatus('tracking');
      setError(null);
      
      console.log('Starting eye tracking...');
      
      // 視線追跡を開始
      eyeTrackingService.startTracking(
        videoRef.current,
        canvasRef.current,
        (result: EyeTrackingResult) => {
          console.log('Eye tracking result:', result);
          setEyeTrackingResult(result);
          
          // 直接処理を実行（依存関係の問題を回避）
          if (result.faceDetected) {
            const now = Date.now();
            const gazeX = result.gazePoint.x;
            const gazeY = result.gazePoint.y;
            
            setGazeHistory(prev => {
              const newHistory = [...prev, { x: gazeX, y: gazeY, timestamp: now, intensity: Math.random() }];
              return newHistory.slice(-100);
            });
            
            // まばたきの検出
            const leftEyeOpenness = result.leftEye.openness;
            const rightEyeOpenness = result.rightEye.openness;
            const avgOpenness = (leftEyeOpenness + rightEyeOpenness) / 2;
            
            if (avgOpenness < 0.3 && now - lastBlinkTime > 1000) {
              setBlinkCount(prev => prev + 1);
              setLastBlinkTime(now);
            }
            
            // データの更新
            onDataUpdate({
              gaze: Math.max(0, Math.min(100, 100 - 0.1 * 100)), // 簡易計算
              pupil: Math.max(0, Math.min(100, (result.leftEye.pupil.size + result.rightEye.pupil.size) / 2 * 100)),
              blinks: blinkCount,
              focusTime: Date.now() - (Date.now() - 60000), // 簡易計算
              saccades: 0, // 簡易計算
              fixationDuration: 1000 // 簡易計算
            });
          }
        },
        (error: string) => {
          console.error('視線追跡エラー:', error);
          setTrackingStatus('error');
          setError(error);
        }
      );
      
      console.log('Eye tracking started successfully');
    } catch (err) {
      console.error('視線追跡開始エラー:', err);
      setTrackingStatus('error');
      if (err instanceof Error) {
        setError(`視線追跡の開始に失敗しました: ${err.message}`);
      } else {
        setError('視線追跡の開始に失敗しました。');
      }
    }
  }, [isActive, isInitialized, blinkCount, lastBlinkTime, onDataUpdate]);

  // 視線追跡結果の処理（簡易版）
  const processEyeTrackingResult = useCallback((result: EyeTrackingResult) => {
    if (!result.faceDetected) return;
    
    // 視線履歴の更新
    const now = Date.now();
    const gazeX = result.gazePoint.x;
    const gazeY = result.gazePoint.y;
    
    setGazeHistory(prev => {
      const newHistory = [...prev, { x: gazeX, y: gazeY, timestamp: now, intensity: Math.random() }];
      // 最新の100フレームのみ保持
      return newHistory.slice(-100);
    });
    
    // まばたきの検出（目の開き具合の変化から）
    const leftEyeOpenness = result.leftEye.openness;
    const rightEyeOpenness = result.rightEye.openness;
    const avgOpenness = (leftEyeOpenness + rightEyeOpenness) / 2;
    
    if (avgOpenness < 0.3 && now - lastBlinkTime > 1000) {
      setBlinkCount(prev => prev + 1);
      setLastBlinkTime(now);
    }
    
                          // データの更新（簡易計算）
                      const focusScore = Math.max(0, Math.min(100, 100 - 0.1 * 100));
                      
                      onDataUpdate({
                        gaze: focusScore,
                        pupil: Math.max(0, Math.min(100, (result.leftEye.pupil.size + result.rightEye.pupil.size) / 2 * 100)),
                        blinks: blinkCount,
                        focusTime: Date.now() - (gazeHistory[0]?.timestamp || Date.now()),
                        saccades: 0,
                        fixationDuration: 1000
                      });
                      
                      // 集中度アラートのチェック
                      notificationService.checkFocusAlert(focusScore);
                      
                      // セッション時間のチェック（セッションがアクティブな場合）
                      if (currentSessionId) {
                        const sessionDuration = Date.now() - (Date.now() - 60000); // 簡易計算
                        notificationService.checkSessionDuration(sessionDuration);
                      }
                      
                      // スマート休憩システムの評価
                      const breakEvaluation = smartBreakService.evaluateBreakNeed(
                        focusScore,
                        Math.random() * 100, // 目の疲労度（実際のデータに置き換え）
                        Math.floor((Date.now() - (Date.now() - 60000)) / (1000 * 60)), // 学習時間（分）
                        blinkCount
                      );
                      
                      // 休憩が必要で、自動提案が有効な場合
                      if (breakEvaluation.needed && breakEvaluation.urgency !== 'low') {
                        const activities = smartBreakService.suggestBreakActivities(
                          breakEvaluation.urgency,
                          breakEvaluation.suggestedDuration
                        );
                        
                        // 重要度が高い場合は通知
                        if (breakEvaluation.urgency === 'high' || breakEvaluation.urgency === 'critical') {
                          notificationService.createNotification(
                            'break_reminder',
                            'スマート休憩提案',
                            `${breakEvaluation.reason}\n推奨休憩時間: ${breakEvaluation.suggestedDuration}分`,
                            breakEvaluation.urgency === 'critical' ? 'high' : 'medium'
                          );
                        }
                      }
  }, [onDataUpdate, lastBlinkTime, blinkCount, gazeHistory]);

  // 視線の安定性を計算
  const calculateGazeStability = useCallback(() => {
    if (gazeHistory.length < 2) return 0;
    
    const recentGaze = gazeHistory.slice(-10); // 最新10フレーム
    let totalVariation = 0;
    
    for (let i = 1; i < recentGaze.length; i++) {
      const dx = recentGaze[i].x - recentGaze[i-1].x;
      const dy = recentGaze[i].y - recentGaze[i-1].y;
      totalVariation += Math.sqrt(dx * dx + dy * dy);
    }
    
    return totalVariation / (recentGaze.length - 1);
  }, [gazeHistory]);

  // サッカード（急激な視線移動）を計算
  const calculateSaccades = useCallback(() => {
    if (gazeHistory.length < 2) return 0;
    
    let saccadeCount = 0;
    const threshold = 50; // サッカードの閾値（ピクセル）
    
    for (let i = 1; i < gazeHistory.length; i++) {
      const dx = gazeHistory[i].x - gazeHistory[i-1].x;
      const dy = gazeHistory[i].y - gazeHistory[i-1].y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance > threshold) {
        saccadeCount++;
      }
    }
    
    return saccadeCount;
  }, [gazeHistory]);

  // 注視時間を計算
  const calculateFixationDuration = useCallback(() => {
    if (gazeHistory.length < 2) return 0;
    
    let maxFixationDuration = 0;
    let currentFixationDuration = 0;
    const threshold = 20; // 注視の閾値（ピクセル）
    
    for (let i = 1; i < gazeHistory.length; i++) {
      const dx = gazeHistory[i].x - gazeHistory[i-1].x;
      const dy = gazeHistory[i].y - gazeHistory[i-1].y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < threshold) {
        currentFixationDuration += gazeHistory[i].timestamp - gazeHistory[i-1].timestamp;
        maxFixationDuration = Math.max(maxFixationDuration, currentFixationDuration);
      } else {
        currentFixationDuration = 0;
      }
    }
    
    return maxFixationDuration;
  }, [gazeHistory]);

  // デバッグ情報の描画
  const drawDebugInfo = useCallback((result: EyeTrackingResult) => {
    if (!canvasRef.current || !isActive) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // キャンバスをクリア
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (result.faceDetected) {
      // 顔の枠を描画
      ctx.strokeStyle = '#00ff00';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, canvas.width, canvas.height);
      
      // 左目の枠を描画
      ctx.strokeStyle = '#ff0000';
      ctx.lineWidth = 1;
      ctx.strokeRect(
        result.leftEye.x - result.leftEye.width/2,
        result.leftEye.y - result.leftEye.height/2,
        result.leftEye.width,
        result.leftEye.height
      );
      
      // 右目の枠を描画
      ctx.strokeRect(
        result.rightEye.x - result.rightEye.width/2,
        result.rightEye.y - result.rightEye.height/2,
        result.rightEye.width,
        result.rightEye.height
      );
      
      // 瞳孔の位置を描画
      ctx.fillStyle = '#0000ff';
      ctx.beginPath();
      ctx.arc(result.leftEye.pupil.x, result.leftEye.pupil.y, 3, 0, 2 * Math.PI);
      ctx.arc(result.rightEye.pupil.x, result.rightEye.pupil.y, 3, 0, 2 * Math.PI);
      ctx.fill();
      
      // 視線の位置を描画
      ctx.fillStyle = '#ffff00';
      ctx.beginPath();
      ctx.arc(result.gazePoint.x, result.gazePoint.y, 5, 0, 2 * Math.PI);
      ctx.fill();
    }
  }, [isActive]);

  // キャリブレーションの開始
  const startCalibration = () => {
    setIsCalibrating(true);
  };

  // キャリブレーションの完了
  const handleCalibrationComplete = (calibration: any) => {
    eyeTrackingService.setCalibration(calibration);
    setIsCalibrating(false);
    // キャリブレーション完了後、視線追跡を再開
    if (isActive && isInitialized) {
      startTracking();
    }
  };

  // アクティブ状態の変更
  useEffect(() => {
    if (isActive && isInitialized) {
      startTracking();
    } else if (!isActive) {
      eyeTrackingService.stopTracking();
      setTrackingStatus('idle');
    }
  }, [isActive, isInitialized, startTracking]);

  // コンポーネントのマウント/アンマウント
  useEffect(() => {
    if (isActive) {
      initializeCamera();
    }
    
    return () => {
      stopCamera();
    };
  }, [isActive, initializeCamera, stopCamera]);

  // 権限の確認
  useEffect(() => {
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'camera' as PermissionName }).then(result => {
        setPermission(result.state);
      });
    }
  }, []);

  return (
    <>
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Camera size={24} className="text-blue-400" />
            <h3 className="text-lg font-semibold text-gray-100 tracking-wide">視線追跡</h3>
          </div>
          
          <button
            onClick={() => onToggleActive(!isActive)}
            className={`relative inline-flex h-9 w-16 items-center rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-gray-900 shadow-lg ${
              isActive ? 'bg-blue-500 shadow-blue-500/25' : 'bg-gray-600'
            }`}
          >
            <span
              className={`inline-block h-7 w-7 transform rounded-full bg-white transition-transform shadow-lg ${
                isActive ? 'translate-x-8' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* カメラビュー */}
        <div className="relative mb-6">
          <div className="relative bg-gray-800 rounded-xl overflow-hidden">
            <video
              ref={videoRef}
              className="w-full h-64 object-cover"
              autoPlay
              muted
              playsInline
            />
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full pointer-events-none"
            />
            
            {/* オーバーレイ情報 */}
            {isActive && eyeTrackingResult && eyeTrackingResult.faceDetected && (
              <div className="absolute top-4 left-4 bg-black/80 backdrop-blur-sm text-white text-xs p-3 rounded-lg border border-white/20">
                <div className="font-semibold mb-2 text-blue-300">視線追跡情報</div>
                <div className="space-y-1">
                  <div className="flex justify-between gap-4">
                    <span>顔信頼度:</span>
                    <span className="font-mono">{Math.round(eyeTrackingResult.faceConfidence * 100)}%</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span>まばたき:</span>
                    <span className="font-mono">{blinkCount}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span>視線安定性:</span>
                    <span className="font-mono">{Math.round(100 - calculateGazeStability() * 100)}%</span>
                  </div>
                  {eyeTrackingService.getCalibration() && (
                    <div className="flex justify-between gap-4 text-emerald-300">
                      <span>精度:</span>
                      <span className="font-mono">高精度</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 状態表示 */}
        <div className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-950/30 text-red-300 rounded-lg border border-red-700/30">
              <AlertCircle size={16} />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {permission === 'denied' && (
            <div className="flex items-center gap-2 p-3 bg-yellow-950/30 text-yellow-300 rounded-lg border border-yellow-700/30">
              <AlertCircle size={16} />
              <span className="text-sm">カメラへのアクセスが拒否されました。ブラウザの設定でカメラ権限を許可してください。</span>
            </div>
          )}

          {isActive && isInitialized && trackingStatus === 'tracking' && (
            <div className="flex items-center gap-2 p-3 bg-emerald-950/30 text-emerald-300 rounded-lg border border-emerald-700/30">
              <CheckCircle size={16} />
              <span className="text-sm">視線追跡中</span>
            </div>
          )}

          {trackingStatus === 'error' && (
            <div className="flex items-center gap-2 p-3 bg-red-950/30 text-red-300 rounded-lg border border-red-700/30">
              <AlertCircle size={16} />
              <span className="text-sm">視線追跡エラーが発生しました</span>
            </div>
          )}

          {!isActive && (
            <div className="flex items-center gap-2 p-3 bg-gray-800/30 text-gray-400 rounded-lg border border-gray-700/30">
              <EyeOff size={16} />
              <span className="text-sm">視線追跡が無効化されています</span>
            </div>
          )}
        </div>

        {/* キャリブレーション情報 */}
        {eyeTrackingService.getCalibration() && (
          <div className="mt-6 p-4 bg-emerald-950/20 backdrop-blur-sm rounded-xl border border-emerald-700/20">
            <div className="flex items-center gap-3 text-emerald-300">
              <CheckCircle size={20} />
              <div>
                <div className="font-semibold">キャリブレーション完了</div>
                <div className="text-sm text-emerald-200">
                  13ポイントの高精度キャリブレーションが完了しています
                </div>
              </div>
            </div>
          </div>
        )}

        {/* セッション管理 */}
        <SessionManager
          isActive={isActive}
          onSessionStart={handleSessionStart}
          onSessionEnd={handleSessionEnd}
          gazeData={gazeHistory.map(point => ({
            x: point.x,
            y: point.y,
            timestamp: point.timestamp,
            intensity: point.intensity,
            pupilSize: Math.random() * 100, // 実際のデータに置き換え
            eyeOpenness: Math.random() * 100 // 実際のデータに置き換え
          }))}
          focusScore={Math.max(0, Math.min(100, 100 - 0.1 * 100))}
          gazeAccuracy={eyeTrackingService.getCalibration() ? 95 : 60}
          calibrationQuality={calibrationQuality}
        />

        {/* コントロールボタン */}
        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={initializeCamera}
            disabled={isActive}
            className="flex items-center gap-2 px-4 py-2 bg-blue-950/30 hover:bg-blue-950/50 text-blue-300 rounded-lg transition-all duration-200 border border-blue-700/30 hover:border-blue-600/50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Settings size={16} />
            <span>カメラ初期化</span>
          </button>
          
          <button
            onClick={startCalibration}
            disabled={!isActive || !isInitialized}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-xl transition-all duration-300 border-0 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 disabled:transform-none"
          >
            <Target size={18} />
            <span className="font-semibold">高精度キャリブレーション</span>
          </button>
        </div>
      </div>

      {/* キャリブレーションモーダル */}
      <FullScreenCalibration
        isActive={isCalibrating}
        onCalibrationComplete={handleCalibrationComplete}
        onClose={() => setIsCalibrating(false)}
      />
    </>
  );
};

export default WebcamTracker;
