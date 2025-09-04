import { useState, useEffect, useCallback, useRef } from 'react';

export interface FocusMetrics {
  // キーボード指標
  keyboard: {
    wpm: number;
    rhythm: number;
    errorRate: number;
    keyCount: number;
    lastActivity: Date;
    accuracy: number;
    consistency: number;
    burstLength: number;
  };
  
  // マウス指標
  mouse: {
    steadiness: number;
    precision: number;
    clicks: number;
    movement: number;
    velocity: number;
    acceleration: number;
    idleTime: number;
  };
  
  // 視覚指標
  visual: {
    gaze: number;
    blinks: number;
    pupil: number;
    focusTime: number;
    saccades: number;
    fixationDuration: number;
    // Webカメラからの追加データ
    faceConfidence: number;
    eyeTrackingQuality: number;
    gazeHeatmap: Array<{ x: number; y: number; intensity: number }>;
  };
  
  // 生体指標
  bio: {
    hrv: number;
    stress: number;
    alpha: number;
    heartRate: number;
    breathingRate: number;
    skinConductance: number;
  };
  
  // 総合集中度
  overall: {
    score: number;
    trend: 'up' | 'down' | 'stable';
    category: 'high' | 'medium' | 'low';
    lastUpdate: Date;
    confidence: number;
  };
}

export interface FocusData {
  metrics: FocusMetrics;
  isConnected: boolean;
  connectionStatus: 'connected' | 'connecting' | 'disconnected' | 'error';
  lastUpdate: Date;
  webcamStatus: 'active' | 'inactive' | 'error' | 'connecting';
}

const useFocusData = () => {
  const [data, setData] = useState<FocusData>({
    metrics: {
      keyboard: {
        wpm: 0,
        rhythm: 100,
        errorRate: 0,
        keyCount: 0,
        lastActivity: new Date(),
        accuracy: 100,
        consistency: 100,
        burstLength: 0,
      },
      mouse: {
        steadiness: 75,
        precision: 80,
        clicks: 0,
        movement: 0,
        velocity: 0,
        acceleration: 0,
        idleTime: 0,
      },
      visual: {
        gaze: 70,
        pupil: 85,
        blinks: 20,
        focusTime: 0,
        saccades: 0,
        fixationDuration: 0,
        faceConfidence: 0,
        eyeTrackingQuality: 0,
        gazeHeatmap: [],
      },
      bio: {
        hrv: 70,
        stress: 30,
        alpha: 60,
        heartRate: 72,
        breathingRate: 16,
        skinConductance: 5,
      },
      overall: {
        score: 75,
        trend: 'stable',
        category: 'medium',
        lastUpdate: new Date(),
        confidence: 85,
      },
    },
    isConnected: false,
    connectionStatus: 'disconnected',
    lastUpdate: new Date(),
    webcamStatus: 'inactive',
  });

  const [ws, setWs] = useState<WebSocket | null>(null);
  
  // データ収集のためのref
  const mouseDataRef = useRef({
    lastPosition: { x: 0, y: 0 },
    lastTime: Date.now(),
    velocities: [] as number[],
    accelerations: [] as number[],
    clickPositions: [] as { x: number; y: number; time: number }[],
  });

  const keyboardDataRef = useRef({
    lastKeyTime: Date.now(),
    keyIntervals: [] as number[],
    burstStart: Date.now(),
    currentBurst: 0,
  });

  // Webカメラデータの更新
  const updateWebcamData = useCallback((webcamData: {
    gaze: number;
    pupil: number;
    blinks: number;
    focusTime: number;
    saccades: number;
    fixationDuration: number;
  }) => {
    setData(prev => {
      const newVisual = {
        ...prev.metrics.visual,
        ...webcamData,
        faceConfidence: 85 + Math.random() * 15, // シミュレーション
        eyeTrackingQuality: Math.max(0, Math.min(100, 90 + Math.random() * 10)),
        gazeHeatmap: generateGazeHeatmap(webcamData.gaze),
      };

      const newOverall = calculateOverallScore({
        ...prev.metrics,
        visual: newVisual,
      });

      return {
        ...prev,
        metrics: {
          ...prev.metrics,
          visual: newVisual,
          overall: newOverall,
        },
        webcamStatus: 'active',
        lastUpdate: new Date(),
      };
    });
  }, []);

  // 視線ヒートマップの生成
  const generateGazeHeatmap = useCallback((gazeStability: number) => {
    const heatmap = [];
    const centerX = 0.5;
    const centerY = 0.5;
    
    // 視線の安定性に基づいてヒートマップを生成
    for (let i = 0; i < 20; i++) {
      const x = centerX + (Math.random() - 0.5) * (1 - gazeStability / 100);
      const y = centerY + (Math.random() - 0.5) * (1 - gazeStability / 100);
      const intensity = Math.max(0, 1 - Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2));
      
      heatmap.push({ x, y, intensity });
    }
    
    return heatmap;
  }, []);

  // WebSocket接続の確立
  const connectWebSocket = useCallback(() => {
    try {
      const websocket = new WebSocket('ws://localhost:8080');
      
      websocket.onopen = () => {
        setData(prev => ({
          ...prev,
          isConnected: true,
          connectionStatus: 'connected',
        }));
        console.log('WebSocket接続が確立されました');
      };

      websocket.onmessage = (event) => {
        try {
          const rawData = JSON.parse(event.data);
          
          // キーボード指標の更新
          if (rawData.wpm !== undefined) {
            setData(prev => {
              const newKeyboard = {
                ...prev.metrics.keyboard,
                wpm: rawData.wpm || 0,
                rhythm: rawData.rhythm || 100,
                errorRate: rawData.errorRate || 0,
                lastActivity: new Date(),
                // 精度と一貫性の計算
                accuracy: Math.max(0, 100 - (rawData.errorRate || 0)),
                consistency: rawData.rhythm || 100,
                burstLength: calculateBurstLength(rawData.wpm || 0),
              };

              const newOverall = calculateOverallScore({
                ...prev.metrics,
                keyboard: newKeyboard,
              });

              return {
                ...prev,
                metrics: {
                  ...prev.metrics,
                  keyboard: newKeyboard,
                  overall: newOverall,
                },
                lastUpdate: new Date(),
              };
            });
          }
        } catch (error) {
          console.error('WebSocketデータの解析エラー:', error);
        }
      };

      websocket.onclose = () => {
        setData(prev => ({
          ...prev,
          isConnected: false,
          connectionStatus: 'disconnected',
        }));
        console.log('WebSocket接続が閉じられました');
      };

      websocket.onerror = (error) => {
        setData(prev => ({
          ...prev,
          isConnected: false,
          connectionStatus: 'error',
        }));
        console.error('WebSocketエラー:', error);
      };

      setWs(websocket);
    } catch (error) {
      console.error('WebSocket接続エラー:', error);
      setData(prev => ({
        ...prev,
        connectionStatus: 'error',
      }));
    }
  }, []);

  // バースト長の計算
  const calculateBurstLength = (wpm: number): number => {
    if (wpm < 10) return 0;
    if (wpm < 30) return 1;
    if (wpm < 50) return 2;
    if (wpm < 70) return 3;
    return 4;
  };

  // 総合集中度の計算
  const calculateOverallScore = (metrics: Omit<FocusMetrics, 'overall'>): FocusMetrics['overall'] => {
    const keyboardWeight = 0.25;
    const mouseWeight = 0.15;
    const visualWeight = 0.35; // 視覚指標の重みを増加
    const bioWeight = 0.25;

    // キーボードスコアの詳細計算
    const keyboardScore = Math.max(0, 100 - metrics.keyboard.errorRate) * 
                         (metrics.keyboard.rhythm / 100) * 
                         (metrics.keyboard.accuracy / 100);

    // マウススコアの詳細計算
    const mouseScore = (metrics.mouse.steadiness + metrics.mouse.precision) / 2 * 
                      (1 - metrics.mouse.idleTime / 100);

    // 視覚スコアの詳細計算（Webカメラデータを含む）
    const visualScore = (
      (metrics.visual.gaze * 0.4) + 
      (metrics.visual.pupil * 0.3) + 
      (metrics.visual.faceConfidence * 0.2) + 
      (metrics.visual.eyeTrackingQuality * 0.1)
    ) * (1 - metrics.visual.saccades / 100);

    // 生体スコアの詳細計算
    const bioScore = (100 - metrics.bio.stress + metrics.bio.alpha) / 2 * 
                    (metrics.bio.hrv / 100);

    const overallScore = Math.round(
      keyboardScore * keyboardWeight +
      mouseScore * mouseWeight +
      visualScore * visualWeight +
      bioScore * bioWeight
    );

    // トレンドの決定
    const trend: 'up' | 'down' | 'stable' = 
      overallScore >= 80 ? 'up' : 
      overallScore >= 60 ? 'stable' : 'down';

    // カテゴリの決定
    const category: 'high' | 'medium' | 'low' = 
      overallScore >= 80 ? 'high' : 
      overallScore >= 60 ? 'medium' : 'low';

    // 信頼度の計算（Webカメラデータを含む）
    const confidence = Math.min(100, Math.max(50, 
      (metrics.keyboard.consistency + 
       metrics.mouse.steadiness + 
       metrics.visual.gaze + 
       metrics.visual.faceConfidence) / 4
    ));

    return {
      score: overallScore,
      trend,
      category,
      lastUpdate: new Date(),
      confidence,
    };
  };

  // マウスイベントの詳細監視
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      const timeDiff = now - mouseDataRef.current.lastTime;
      
      if (timeDiff > 0) {
        const distance = Math.sqrt(
          Math.pow(e.clientX - mouseDataRef.current.lastPosition.x, 2) +
          Math.pow(e.clientY - mouseDataRef.current.lastPosition.y, 2)
        );
        
        const velocity = distance / timeDiff;
        mouseDataRef.current.velocities.push(velocity);
        
        // 速度の履歴を保持（最大10個）
        if (mouseDataRef.current.velocities.length > 10) {
          mouseDataRef.current.velocities.shift();
        }
        
        // 加速度の計算
        if (mouseDataRef.current.velocities.length > 1) {
          const acceleration = Math.abs(velocity - mouseDataRef.current.velocities[mouseDataRef.current.velocities.length - 2]);
          mouseDataRef.current.accelerations.push(acceleration);
          if (mouseDataRef.current.accelerations.length > 10) {
            mouseDataRef.current.accelerations.shift();
          }
        }
        
        mouseDataRef.current.lastPosition = { x: e.clientX, y: e.clientY };
        mouseDataRef.current.lastTime = now;
        
        // データの更新
        setData(prev => {
          const avgVelocity = mouseDataRef.current.velocities.reduce((a, b) => a + b, 0) / mouseDataRef.current.velocities.length;
          const avgAcceleration = mouseDataRef.current.accelerations.length > 0 ? 
            mouseDataRef.current.accelerations.reduce((a, b) => a + b, 0) / mouseDataRef.current.accelerations.length : 0;
          
          const newMouse = {
            ...prev.metrics.mouse,
            movement: prev.metrics.mouse.movement + distance,
            velocity: Math.round(avgVelocity * 100) / 100,
            acceleration: Math.round(avgAcceleration * 100) / 100,
            // 滑らかさの計算（速度の一貫性）
            steadiness: Math.max(0, Math.min(100, 100 - (avgAcceleration * 10))),
          };

          const newOverall = calculateOverallScore({
            ...prev.metrics,
            mouse: newMouse,
          });

          return {
            ...prev,
            metrics: {
              ...prev.metrics,
              mouse: newMouse,
              overall: newOverall,
            },
          };
        });
      }
    };

    const handleMouseClick = (e: MouseEvent) => {
      const now = Date.now();
      mouseDataRef.current.clickPositions.push({
        x: e.clientX,
        y: e.clientY,
        time: now,
      });
      
      // クリック位置の履歴を保持（最大20個）
      if (mouseDataRef.current.clickPositions.length > 20) {
        mouseDataRef.current.clickPositions.shift();
      }
      
      // クリック精度の計算
      if (mouseDataRef.current.clickPositions.length > 1) {
        const lastClick = mouseDataRef.current.clickPositions[mouseDataRef.current.clickPositions.length - 2];
        const distance = Math.sqrt(
          Math.pow(e.clientX - lastClick.x, 2) + 
          Math.pow(e.clientY - lastClick.y, 2)
        );
        
        setData(prev => {
          const newMouse = {
            ...prev.metrics.mouse,
            clicks: prev.metrics.mouse.clicks + 1,
            precision: Math.max(0, Math.min(100, 100 - (distance / 2))),
          };

          const newOverall = calculateOverallScore({
            ...prev.metrics,
            mouse: newMouse,
          });

          return {
            ...prev,
            metrics: {
              ...prev.metrics,
              mouse: newMouse,
              overall: newOverall,
            },
          };
        });
      } else {
        setData(prev => ({
          ...prev,
          metrics: {
            ...prev.metrics,
            mouse: {
              ...prev.metrics.mouse,
              clicks: prev.metrics.mouse.clicks + 1,
            },
          },
        }));
      }
    };

    // アイドル時間の監視
    let idleTimer: NodeJS.Timeout;
    const resetIdleTimer = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        setData(prev => ({
          ...prev,
          metrics: {
            ...prev.metrics,
            mouse: {
              ...prev.metrics.mouse,
              idleTime: Math.min(100, prev.metrics.mouse.idleTime + 5),
            },
          },
        }));
      }, 1000);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('click', handleMouseClick);
    document.addEventListener('mousemove', resetIdleTimer);
    document.addEventListener('click', resetIdleTimer);
    document.addEventListener('keydown', resetIdleTimer);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('click', handleMouseClick);
      document.removeEventListener('mousemove', resetIdleTimer);
      document.removeEventListener('click', resetIdleTimer);
      document.removeEventListener('keydown', resetIdleTimer);
      clearTimeout(idleTimer);
    };
  }, []);

  // 視覚指標の詳細シミュレーション（Webカメラがない場合のフォールバック）
  useEffect(() => {
    const interval = setInterval(() => {
      setData(prev => {
        // Webカメラがアクティブでない場合のみシミュレーション
        if (prev.webcamStatus === 'active') return prev;
        
        // 集中度に基づいて視覚指標を調整
        const focusFactor = prev.metrics.overall.score / 100;
        
        const newVisual = {
          ...prev.metrics.visual,
          focusTime: prev.metrics.visual.focusTime + 1,
          gaze: Math.max(50, Math.min(95, 70 + focusFactor * 25 + (Math.random() - 0.5) * 10)),
          pupil: Math.max(60, Math.min(100, 80 + focusFactor * 20 + (Math.random() - 0.5) * 8)),
          blinks: Math.max(10, Math.min(30, 20 - focusFactor * 10 + (Math.random() - 0.5) * 4)),
          saccades: Math.max(0, Math.min(20, 10 - focusFactor * 10 + (Math.random() - 0.5) * 6)),
          fixationDuration: Math.max(100, Math.min(500, 200 + focusFactor * 300 + (Math.random() - 0.5) * 100)),
        };

        const newOverall = calculateOverallScore({
          ...prev.metrics,
          visual: newVisual,
        });

        return {
          ...prev,
          metrics: {
            ...prev.metrics,
            visual: newVisual,
            overall: newOverall,
          },
        };
      });
    }, 3000); // 3秒ごとに更新

    return () => clearInterval(interval);
  }, []);

  // 生体指標の詳細シミュレーション
  useEffect(() => {
    const interval = setInterval(() => {
      setData(prev => {
        const focusFactor = prev.metrics.overall.score / 100;
        const stressVariation = (Math.random() - 0.5) * 8;
        
        const newBio = {
          ...prev.metrics.bio,
          stress: Math.max(0, Math.min(100, Math.max(20, 40 - focusFactor * 20) + stressVariation)),
          hrv: Math.max(50, Math.min(90, 70 + focusFactor * 20 + (Math.random() - 0.5) * 5)),
          alpha: Math.max(40, Math.min(80, 50 + focusFactor * 30 + (Math.random() - 0.5) * 8)),
          heartRate: Math.max(60, Math.min(100, 72 - focusFactor * 12 + (Math.random() - 0.5) * 4)),
          breathingRate: Math.max(12, Math.min(20, 16 - focusFactor * 4 + (Math.random() - 0.5) * 2)),
          skinConductance: Math.max(3, Math.min(8, 5 - focusFactor * 2 + (Math.random() - 0.5) * 1)),
        };

        const newOverall = calculateOverallScore({
          ...prev.metrics,
          bio: newBio,
        });

        return {
          ...prev,
          metrics: {
            ...prev.metrics,
            bio: newBio,
            overall: newOverall,
          },
        };
      });
    }, 4000); // 4秒ごとに更新

    return () => clearInterval(interval);
  }, []);

  // 初期接続
  useEffect(() => {
    connectWebSocket();

    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [connectWebSocket]);

  // 接続の再接続
  useEffect(() => {
    if (data.connectionStatus === 'disconnected' || data.connectionStatus === 'error') {
      const timeout = setTimeout(() => {
        connectWebSocket();
      }, 5000);

      return () => clearTimeout(timeout);
    }
  }, [data.connectionStatus, connectWebSocket]);

  return {
    data,
    connectWebSocket,
    isConnected: data.isConnected,
    connectionStatus: data.connectionStatus,
    updateWebcamData,
    webcamStatus: data.webcamStatus,
  };
};

export default useFocusData;
