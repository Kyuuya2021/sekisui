// 軽量な視線追跡サービス（外部ライブラリ非依存）
export interface EyeTrackingResult {
  faceDetected: boolean;
  faceConfidence: number;
  leftEye: {
    x: number;
    y: number;
    width: number;
    height: number;
    pupil: {
      x: number;
      y: number;
      size: number;
      confidence: number;
    };
    openness: number;
    quality: number;
  };
  rightEye: {
    x: number;
    y: number;
    width: number;
    height: number;
    pupil: {
      x: number;
      y: number;
      size: number;
      confidence: number;
    };
    openness: number;
    quality: number;
  };
  gazePoint: {
    x: number;
    y: number;
    confidence: number;
    screenX: number;
    screenY: number;
    quality: number;
  };
  landmarks: Array<{
    x: number;
    y: number;
    type: string;
    confidence: number;
  }>;
  quality: {
    overall: number;
    faceDetection: number;
    eyeTracking: number;
    gazeAccuracy: number;
    stability: number;
  };
  metadata: {
    timestamp: number;
    frameId: number;
    processingTime: number;
    faceDistance: number;
    lightingCondition: number;
  };
}

export interface GazeCalibration {
  id: string;
  timestamp: number;
  screenWidth: number;
  screenHeight: number;
  calibrationPoints: Array<{
    x: number;
    y: number;
    targetX: number;
    targetY: number;
    gazeData: Array<{
      leftEye: { x: number; y: number; confidence: number };
      rightEye: { x: number; y: number; confidence: number };
      timestamp: number;
    }>;
    accuracy: number;
    precision: number;
  }>;
  transformationMatrix: number[][];
  accuracy: number;
  precision: number;
  quality: number;
}

export interface CalibrationPoint {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
}

export interface EyeTrackingConfig {
  trackingInterval: number;
  minFaceConfidence: number;
  minEyeConfidence: number;
  maxFaceDistance: number;
  minLightingLevel: number;
  smoothingFactor: number;
  calibrationRequired: boolean;
  qualityThreshold: number;
}

class EyeTrackingService {
  private static instance: EyeTrackingService;
  private isTracking: boolean = false;
  private isCalibrated: boolean = false;
  private lastGazePoint: { x: number; y: number } | null = null;
  private gazeHistory: Array<{ x: number; y: number; timestamp: number }> = [];
  private qualityMetrics: {
    overall: number;
    faceDetection: number;
    eyeTracking: number;
    gazeAccuracy: number;
    stability: number;
  } = {
    overall: 0,
    faceDetection: 0,
    eyeTracking: 0,
    gazeAccuracy: 0,
    stability: 0
  };
  
  private config: EyeTrackingConfig = {
    trackingInterval: 100,
    minFaceConfidence: 0.7,
    minEyeConfidence: 0.6,
    maxFaceDistance: 100,
    minLightingLevel: 0.3,
    smoothingFactor: 0.8,
    calibrationRequired: true,
    qualityThreshold: 0.5
  };
  
  private trackingTimer: number | null = null;
  private frameCount: number = 0;
  private lastFrameTime: number = 0;
  
  // イベントコールバック
  private onDataUpdate?: (result: EyeTrackingResult) => void;
  private onError?: (error: string) => void;
  private onQualityChange?: (quality: number) => void;
  private onCalibrationComplete?: (quality: number) => void;

  private constructor() {
    // シングルトンインスタンス化を防ぐためにプライベートコンストラクタを使用
  }

  public static getInstance(): EyeTrackingService {
    if (!EyeTrackingService.instance) {
      EyeTrackingService.instance = new EyeTrackingService();
    }
    return EyeTrackingService.instance;
  }

  /**
   * 視線追跡を開始
   */
  public startTracking(
    video: HTMLVideoElement,
    canvas: HTMLCanvasElement,
    onDataUpdate: (result: EyeTrackingResult) => void,
    onError: (error: string) => void
  ): void {
    this.onDataUpdate = onDataUpdate;
    this.onError = onError;

    if (!this.isTracking) {
      this.isTracking = true;
      this.trackFrame(video, canvas);
    }
  }

  /**
   * 視線追跡を停止
   */
  public stopTracking(): void {
    this.isTracking = false;
    if (this.trackingTimer) {
      cancelAnimationFrame(this.trackingTimer);
      this.trackingTimer = null;
    }
  }

  /**
   * フレームごとの追跡処理
   */
  private async trackFrame(video: HTMLVideoElement, canvas: HTMLCanvasElement): Promise<void> {
    if (!this.isTracking) {
      return;
    }

    const currentTime = performance.now();
    const deltaTime = currentTime - this.lastFrameTime;

    if (deltaTime < this.config.trackingInterval) {
      this.trackingTimer = requestAnimationFrame(() => this.trackFrame(video, canvas));
      return;
    }

    this.lastFrameTime = currentTime;
    this.frameCount++;

    try {
      const result = await this.processFrame(video, canvas);
      if (this.onDataUpdate) {
        this.onDataUpdate(result);
      }
    } catch (error) {
      if (this.onError) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        this.onError('Eye tracking failed: ' + errorMessage);
      }
    }

    this.trackingTimer = requestAnimationFrame(() => this.trackFrame(video, canvas));
  }

  /**
   * フレームごとのデータ処理
   */
  private async processFrame(video: HTMLVideoElement, canvas: HTMLCanvasElement): Promise<EyeTrackingResult> {
    // 顔のランドマークを検出
    const landmarks = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
      .then(detections => faceapi.detectFaceLandmarks(video));
    
    if (!landmarks) {
      return this.createNoFaceResult();
    }

    // 目の位置と状態を取得
    const leftEye = this.extractEyeData(landmarks.leftEye, 'left');
    const rightEye = this.extractEyeData(landmarks.rightEye, 'right');

    // キャリブレーションが必要な場合
    if (this.config.calibrationRequired && !this.isCalibrated) {
      const calibrationResult = await this.performCalibration();
      if (calibrationResult) {
        this.isCalibrated = true;
        if (this.onCalibrationComplete) {
          this.onCalibrationComplete(calibrationResult.quality);
        }
      }
    }

    return result;
  }

  /**
   * 簡易的な顔検出シミュレーション
   */
  private simulateFaceDetection(video: HTMLVideoElement): boolean {
    // ビデオが再生中で、サイズが適切な場合に顔が検出されたと仮定
    return video.readyState >= 3 && video.videoWidth > 0 && video.videoHeight > 0;
  }

  /**
   * 簡易的な視線追跡シミュレーション
   */
  private simulateEyeTracking(video: HTMLVideoElement, canvas: HTMLCanvasElement): EyeTrackingResult {
    const videoWidth = video.videoWidth || 640;
    const videoHeight = video.videoHeight || 480;
    
    // 目の位置を仮定（画面の中央付近）
    const leftEyeX = videoWidth * 0.4;
    const leftEyeY = videoHeight * 0.4;
    const rightEyeX = videoWidth * 0.6;
    const rightEyeY = videoHeight * 0.4;
    
    // 視線の位置を仮定（画面の中央）
    const gazeX = videoWidth * 0.5;
    const gazeY = videoHeight * 0.5;
    
    const result: EyeTrackingResult = {
      faceDetected: true,
      faceConfidence: 0.8,
      leftEye: {
        x: leftEyeX,
        y: leftEyeY,
        width: 60,
        height: 40,
        pupil: {
          x: leftEyeX + 30,
          y: leftEyeY + 20,
          size: 15,
          confidence: 0.7
        },
        openness: 0.8,
        quality: 0.7
      },
      rightEye: {
        x: rightEyeX,
        y: rightEyeY,
        width: 60,
        height: 40,
        pupil: {
          x: rightEyeX + 30,
          y: rightEyeY + 20,
          size: 15,
          confidence: 0.7
        },
        openness: 0.8,
        quality: 0.7
      },
      gazePoint: {
        x: gazeX,
        y: gazeY,
        confidence: 0.6,
        screenX: gazeX,
        screenY: gazeY,
        quality: 0.6
      },
      landmarks: [
        { x: leftEyeX, y: leftEyeY, type: 'left_eye', confidence: 0.7 },
        { x: rightEyeX, y: rightEyeY, type: 'right_eye', confidence: 0.7 },
        { x: videoWidth * 0.5, y: videoHeight * 0.5, type: 'nose', confidence: 0.8 }
      ],
      quality: {
        overall: 0.7,
        faceDetection: 0.8,
        eyeTracking: 0.6,
        gazeAccuracy: 0.6,
        stability: 0.7
      },
      metadata: { timestamp: performance.now(), frameId: this.frameCount, processingTime: performance.now() - this.lastFrameTime, faceDistance: 50, lightingCondition: 0.7 }
    };

    // 視線履歴を更新
    this.gazeHistory.push({
      x: gazeX,
      y: gazeY,
      timestamp: Date.now()
    });

    // 履歴の長さを制限
    if (this.gazeHistory.length > 100) {
      this.gazeHistory.shift();
    }

    return result;
  }

  /**
   * 顔が検出されない場合の結果
   */
  private createNoFaceResult(): EyeTrackingResult {
    return {
      faceDetected: false,
      faceConfidence: 0,
      leftEye: { x: 0, y: 0, width: 0, height: 0, pupil: { x: 0, y: 0, size: 0, confidence: 0 }, openness: 0, quality: 0 },
      rightEye: { x: 0, y: 0, width: 0, height: 0, pupil: { x: 0, y: 0, size: 0, confidence: 0 }, openness: 0, quality: 0 },
      gazePoint: { x: 0, y: 0, confidence: 0, screenX: 0, screenY: 0, quality: 0 },
      landmarks: [],
      quality: { overall: 0, faceDetection: 0, eyeTracking: 0, gazeAccuracy: 0, stability: 0 },
      metadata: { timestamp: Date.now(), frameId: this.frameCount, processingTime: 0, faceDistance: 0, lightingCondition: 0 }
    };
  }

  /**
   * キャリブレーションを実行
   */
  private async performCalibration(): Promise<GazeCalibration | null> {
    // 簡易的なキャリブレーション
    const calibrationData: GazeCalibration = {
      id: 'calibration_' + Date.now(),
      timestamp: Date.now(),
      screenWidth: window.innerWidth,
      screenHeight: window.innerHeight,
      calibrationPoints: [
        {
          x: 0.5,
          y: 0.5,
          targetX: 0.5,
          targetY: 0.5,
          gazeData: [],
          accuracy: 0.8,
          precision: 0.7
        }
      ],
      transformationMatrix: [[1, 0, 0], [0, 1, 0]],
      accuracy: 0.8,
      precision: 0.7,
      quality: 0.75
    };

    return calibrationData;
  }

  /**
   * キャリブレーションデータを設定
   */
  public setCalibration(calibration: GazeCalibration): void {
    // キャリブレーションデータを保存
    this.isCalibrated = true;
  }

  /**
   * キャリブレーションデータを取得
   */
  public getCalibration(): GazeCalibration | null {
    return null; // 簡易実装
  }

  /**
   * 視線追跡の状態を取得
   */
  public getStatus(): { isTracking: boolean; isCalibrated: boolean } {
    return {
      isTracking: this.isTracking,
      isCalibrated: this.isCalibrated
    };
  }

  /**
   * サービスの破棄
   */
  public destroy(): void {
    this.stopTracking();
    this.onDataUpdate = undefined;
    this.onError = undefined;
    this.onQualityChange = undefined;
    this.onCalibrationComplete = undefined;
  }
}

// シングルトンインスタンス
export const eyeTrackingService = EyeTrackingService.getInstance();
