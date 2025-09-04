// 環境センサーの種類
export type SensorType = 
  | 'brightness'      // 明るさセンサー
  | 'noise'           // 騒音センサー
  | 'temperature'     // 温度センサー
  | 'humidity'        // 湿度センサー
  | 'air_quality'     // 空気質センサー
  | 'motion'          // 動体検知センサー
  | 'proximity';      // 近接センサー

// センサーの状態
export type SensorStatus = 
  | 'active'          // アクティブ
  | 'inactive'        // 非アクティブ
  | 'error'           // エラー
  | 'calibrating'     // キャリブレーション中
  | 'maintenance';    // メンテナンス中

// センサー設定
export interface SensorConfig {
  type: SensorType;
  enabled: boolean;
  samplingRate: number;       // サンプリングレート (Hz)
  threshold: {
    min: number;
    max: number;
    warning: number;
    critical: number;
  };
  calibration: {
    offset: number;
    scale: number;
    lastCalibrated: number;
  };
  location: string;
  description: string;
}

// センサーデータ
export interface SensorData {
  sensorId: string;
  type: SensorType;
  value: number;
  unit: string;
  timestamp: number;
  quality: number;            // データ品質 (0-100)
  status: SensorStatus;
  metadata?: Record<string, any>;
}

// 環境状態の評価
export interface EnvironmentAssessment {
  timestamp: number;
  overallScore: number;       // 総合スコア (0-100)
  status: 'optimal' | 'good' | 'acceptable' | 'poor' | 'critical';
  factors: {
    brightness: { score: number; status: string; recommendation: string };
    noise: { score: number; status: string; recommendation: string };
    temperature: { score: number; status: string; recommendation: string };
    humidity: { score: number; status: string; recommendation: string };
    airQuality: { score: number; status: string; recommendation: string };
  };
  recommendations: string[];
  priority: 'low' | 'medium' | 'high' | 'critical';
}

// 環境最適化提案
export interface EnvironmentOptimization {
  id: string;
  timestamp: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  category: 'lighting' | 'acoustics' | 'climate' | 'air' | 'general';
  title: string;
  description: string;
  currentValue: number;
  targetValue: number;
  unit: string;
  expectedImpact: string;
  implementationSteps: string[];
  estimatedCost: string;
  estimatedTime: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

class EnvironmentSensorService {
  private static instance: EnvironmentSensorService;
  private sensors: Map<string, SensorConfig> = new Map();
  private sensorData: Map<string, SensorData[]> = new Map();
  private isMonitoring: boolean = false;
  private monitoringInterval: NodeJS.Timeout | null = null;
  private callbacks: Map<string, Function[]> = new Map();
  private isInitialized: boolean = false;

  private constructor() {
    this.initializeDefaultSensors();
    this.loadConfiguration();
  }

  public static getInstance(): EnvironmentSensorService {
    if (!EnvironmentSensorService.instance) {
      EnvironmentSensorService.instance = new EnvironmentSensorService();
    }
    return EnvironmentSensorService.instance;
  }

  // デフォルトセンサーの初期化
  private initializeDefaultSensors(): void {
    const defaultSensors: SensorConfig[] = [
      {
        type: 'brightness',
        enabled: true,
        samplingRate: 1,
        threshold: { min: 0, max: 10000, warning: 100, critical: 50 },
        calibration: { offset: 0, scale: 1, lastCalibrated: Date.now() },
        location: 'デスクトップ',
        description: '明るさセンサー（Webカメラベース）'
      },
      {
        type: 'noise',
        enabled: true,
        samplingRate: 0.1,
        threshold: { min: 0, max: 120, warning: 60, critical: 70 },
        calibration: { offset: 0, scale: 1, lastCalibrated: Date.now() },
        location: 'マイク',
        description: '騒音センサー（マイクベース）'
      },
      {
        type: 'temperature',
        enabled: true,
        samplingRate: 0.1,
        threshold: { min: 10, max: 35, warning: 26, critical: 28 },
        calibration: { offset: 0, scale: 1, lastCalibrated: Date.now() },
        location: 'システム',
        description: '温度センサー（システムベース）'
      },
      {
        type: 'humidity',
        enabled: true,
        samplingRate: 0.1,
        threshold: { min: 20, max: 80, warning: 65, critical: 70 },
        calibration: { offset: 0, scale: 1, lastCalibrated: Date.now() },
        location: 'システム',
        description: '湿度センサー（システムベース）'
      },
      {
        type: 'air_quality',
        enabled: true,
        samplingRate: 0.1,
        threshold: { min: 0, max: 100, warning: 70, critical: 50 },
        calibration: { offset: 0, scale: 1, lastCalibrated: Date.now() },
        location: 'システム',
        description: '空気質センサー（推定値）'
      }
    ];

    defaultSensors.forEach(sensor => {
      const sensorId = this.generateSensorId(sensor.type);
      this.sensors.set(sensorId, sensor);
      this.sensorData.set(sensorId, []);
    });
  }

  // 設定の読み込み
  private loadConfiguration(): void {
    if (typeof window === 'undefined') return;
    
    try {
      const saved = localStorage.getItem('sekisui_environment_sensors');
      if (saved) {
        const config = JSON.parse(saved);
        Object.entries(config).forEach(([sensorId, sensorConfig]) => {
          this.sensors.set(sensorId, sensorConfig as SensorConfig);
        });
      }
    } catch (error) {
      console.error('Failed to load sensor configuration:', error);
    }
  }

  // 設定の保存
  private saveConfiguration(): void {
    if (typeof window === 'undefined') return;
    
    try {
      const config: Record<string, SensorConfig> = {};
      this.sensors.forEach((sensorConfig, sensorId) => {
        config[sensorId] = sensorConfig;
      });
      localStorage.setItem('sekisui_environment_sensors', JSON.stringify(config));
    } catch (error) {
      console.error('Failed to save sensor configuration:', error);
    }
  }

  // センサーIDの生成
  private generateSensorId(type: SensorType): string {
    return `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // センサーの追加
  public addSensor(config: SensorConfig): string {
    const sensorId = this.generateSensorId(config.type);
    this.sensors.set(sensorId, config);
    this.sensorData.set(sensorId, []);
    this.saveConfiguration();
    return sensorId;
  }

  // センサーの削除
  public removeSensor(sensorId: string): boolean {
    if (this.sensors.has(sensorId)) {
      this.sensors.delete(sensorId);
      this.sensorData.delete(sensorId);
      this.saveConfiguration();
      return true;
    }
    return false;
  }

  // センサー設定の更新
  public updateSensorConfig(sensorId: string, updates: Partial<SensorConfig>): boolean {
    const sensor = this.sensors.get(sensorId);
    if (sensor) {
      const updatedSensor = { ...sensor, ...updates };
      this.sensors.set(sensorId, updatedSensor);
      this.saveConfiguration();
      return true;
    }
    return false;
  }

  // センサー設定の取得
  public getSensorConfig(sensorId: string): SensorConfig | null {
    return this.sensors.get(sensorId) || null;
  }

  // 全センサー設定の取得
  public getAllSensorConfigs(): SensorConfig[] {
    return Array.from(this.sensors.values());
  }

  // 環境監視の開始
  public startMonitoring(): void {
    if (this.isMonitoring) return;

    this.isMonitoring = true;
    this.monitoringInterval = setInterval(() => {
      this.collectSensorData();
    }, 1000); // 1秒ごとにデータ収集

    console.log('Environment monitoring started');
  }

  // 環境監視の停止
  public stopMonitoring(): void {
    if (!this.isMonitoring) return;

    this.isMonitoring = false;
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }

    console.log('Environment monitoring stopped');
  }

  // センサーデータの収集
  private async collectSensorData(): Promise<void> {
    for (const [sensorId, config] of this.sensors) {
      if (!config.enabled) continue;

      try {
        const data = await this.readSensorData(sensorId, config);
        if (data) {
          this.storeSensorData(sensorId, data);
          this.triggerCallbacks('data', data);
        }
      } catch (error) {
        console.error(`Failed to read sensor ${sensorId}:`, error);
      }
    }
  }

  // センサーデータの読み取り
  private async readSensorData(sensorId: string, config: SensorConfig): Promise<SensorData | null> {
    const timestamp = Date.now();
    let value: number;
    let unit: string;
    let quality: number = 100;

    try {
      switch (config.type) {
        case 'brightness':
          value = await this.readBrightness();
          unit = 'lux';
          break;
        case 'noise':
          value = await this.readNoise();
          unit = 'dB';
          break;
        case 'temperature':
          value = await this.readTemperature();
          unit = '°C';
          break;
        case 'humidity':
          value = await this.readHumidity();
          unit = '%';
          break;
        case 'air_quality':
          value = await this.readAirQuality();
          unit = 'score';
          break;
        default:
          return null;
      }

      // キャリブレーションの適用
      value = (value + config.calibration.offset) * config.calibration.scale;

      // 閾値チェック
      if (value < config.threshold.min || value > config.threshold.max) {
        quality = 50;
      } else if (value < config.threshold.warning || value > config.threshold.critical) {
        quality = 75;
      }

      return {
        sensorId,
        type: config.type,
        value,
        unit,
        timestamp,
        quality,
        status: 'active'
      };

    } catch (error) {
      console.error(`Error reading sensor ${sensorId}:`, error);
      return null;
    }
  }

  // 明るさの読み取り（Webカメラベース）
  private async readBrightness(): Promise<number> {
    try {
      // 実際の実装では、Webカメラの画像を分析して明るさを測定
      // ここでは簡易的な実装
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        // 画面の明るさを推定（実際の実装ではカメラ画像を使用）
        const now = new Date();
        const hour = now.getHours();
        
        // 時間帯による明るさの推定
        if (hour >= 6 && hour <= 18) {
          // 日中
          return 300 + Math.random() * 400;
        } else if (hour >= 19 && hour <= 21) {
          // 夕方
          return 100 + Math.random() * 200;
        } else {
          // 夜間
          return 50 + Math.random() * 100;
        }
      }
      
      return 500; // デフォルト値
    } catch (error) {
      console.error('Error reading brightness:', error);
      return 500;
    }
  }

  // 騒音の読み取り（マイクベース）
  private async readNoise(): Promise<number> {
    try {
      // 実際の実装では、マイクからの音声データを分析
      // ここでは簡易的な実装
      const now = new Date();
      const hour = now.getHours();
      
      // 時間帯による騒音レベルの推定
      if (hour >= 8 && hour <= 18) {
        // 日中（活動時間）
        return 45 + Math.random() * 15;
      } else if (hour >= 19 && hour <= 22) {
        // 夕方
        return 40 + Math.random() * 10;
      } else {
        // 夜間
        return 35 + Math.random() * 10;
      }
    } catch (error) {
      console.error('Error reading noise:', error);
      return 40;
    }
  }

  // 温度の読み取り
  private async readTemperature(): Promise<number> {
    try {
      // 実際の実装では、システムの温度センサーや外部センサーを使用
      // ここでは簡易的な実装
      const baseTemp = 22;
      const variation = (Math.random() - 0.5) * 4; // ±2度の変動
      return baseTemp + variation;
    } catch (error) {
      console.error('Error reading temperature:', error);
      return 22;
    }
  }

  // 湿度の読み取り
  private async readHumidity(): Promise<number> {
    try {
      // 実際の実装では、湿度センサーを使用
      // ここでは簡易的な実装
      const baseHumidity = 50;
      const variation = (Math.random() - 0.5) * 20; // ±10%の変動
      return Math.max(20, Math.min(80, baseHumidity + variation));
    } catch (error) {
      console.error('Error reading humidity:', error);
      return 50;
    }
  }

  // 空気質の読み取り
  private async readAirQuality(): Promise<number> {
    try {
      // 実際の実装では、空気質センサーを使用
      // ここでは簡易的な実装
      const baseQuality = 80;
      const variation = (Math.random() - 0.5) * 20; // ±10の変動
      return Math.max(0, Math.min(100, baseQuality + variation));
    } catch (error) {
      console.error('Error reading air quality:', error);
      return 80;
    }
  }

  // センサーデータの保存
  private storeSensorData(sensorId: string, data: SensorData): void {
    const sensorDataArray = this.sensorData.get(sensorId);
    if (sensorDataArray) {
      sensorDataArray.push(data);
      
      // 最新1000件のみ保持
      if (sensorDataArray.length > 1000) {
        sensorDataArray.splice(0, sensorDataArray.length - 1000);
      }
    }
  }

  // センサーデータの取得
  public getSensorData(sensorId: string, timeRange: number = 24): SensorData[] {
    const sensorDataArray = this.sensorData.get(sensorId);
    if (!sensorDataArray) return [];

    const cutoffTime = Date.now() - (timeRange * 60 * 60 * 1000);
    return sensorDataArray.filter(data => data.timestamp >= cutoffTime);
  }

  // 全センサーデータの取得
  public getAllSensorData(timeRange: number = 24): Record<string, SensorData[]> {
    const allData: Record<string, SensorData[]> = {};
    
    this.sensors.forEach((_, sensorId) => {
      allData[sensorId] = this.getSensorData(sensorId, timeRange);
    });

    return allData;
  }

  // 環境状態の評価
  public assessEnvironment(): EnvironmentAssessment {
    const allData = this.getAllSensorData(1); // 過去1時間のデータ
    const assessment: EnvironmentAssessment = {
      timestamp: Date.now(),
      overallScore: 0,
      status: 'optimal',
      factors: {
        brightness: { score: 0, status: '', recommendation: '' },
        noise: { score: 0, status: '', recommendation: '' },
        temperature: { score: 0, status: '', recommendation: '' },
        humidity: { score: 0, status: '', recommendation: '' },
        airQuality: { score: 0, status: '', recommendation: '' }
      },
      recommendations: [],
      priority: 'low'
    };

    let totalScore = 0;
    let factorCount = 0;

    // 各要因の評価
    Object.entries(allData).forEach(([sensorId, dataArray]) => {
      if (dataArray.length === 0) return;

      const config = this.sensors.get(sensorId);
      if (!config) return;

      const recentData = dataArray[dataArray.length - 1];
      const factorScore = this.evaluateFactor(config.type, recentData.value, config.threshold);
      
      // トレンド分析を追加
      const trend = this.analyzeTrend(dataArray, config.type);
      if (trend.direction === 'declining') {
        factorScore.score *= 0.9; // 悪化傾向の場合はスコアを下げる
      } else if (trend.direction === 'improving') {
        factorScore.score *= 1.1; // 改善傾向の場合はスコアを上げる
      }
      
      assessment.factors[config.type as keyof typeof assessment.factors] = {
        score: Math.min(100, Math.max(0, factorScore.score)),
        status: factorScore.status,
        recommendation: factorScore.recommendation
      };

      totalScore += factorScore.score;
      factorCount++;
    });

    // 総合スコアの計算
    assessment.overallScore = factorCount > 0 ? Math.round(totalScore / factorCount) : 0;

    // 総合状態の判定
    if (assessment.overallScore >= 90) {
      assessment.status = 'optimal';
      assessment.priority = 'low';
    } else if (assessment.overallScore >= 75) {
      assessment.status = 'good';
      assessment.priority = 'low';
    } else if (assessment.overallScore >= 60) {
      assessment.status = 'acceptable';
      assessment.priority = 'medium';
    } else if (assessment.overallScore >= 40) {
      assessment.status = 'poor';
      assessment.priority = 'high';
    } else {
      assessment.status = 'critical';
      assessment.priority = 'critical';
    }

    // 推奨事項の生成
    assessment.recommendations = this.generateRecommendations(assessment);

    return assessment;
  }

  // 個別要因の評価
  private evaluateFactor(type: SensorType, value: number, threshold: any): any {
    let score = 100;
    let status = 'optimal';
    let recommendation = '';

    if (value < threshold.warning || value > threshold.critical) {
      score = 60;
      status = 'poor';
    } else if (value < threshold.min || value > threshold.max) {
      score = 80;
      status = 'acceptable';
    }

    // 個別の推奨事項
    switch (type) {
      case 'brightness':
        if (value < 300) {
          recommendation = '明るさが不足しています。照明を明るくしてください。';
        } else if (value > 750) {
          recommendation = '明るさが強すぎます。照明を調整してください。';
        }
        break;
      case 'noise':
        if (value > 60) {
          recommendation = '騒音レベルが高すぎます。静かな環境を確保してください。';
        }
        break;
      case 'temperature':
        if (value < 18) {
          recommendation = '温度が低すぎます。暖房を調整してください。';
        } else if (value > 26) {
          recommendation = '温度が高すぎます。冷房を調整してください。';
        }
        break;
      case 'humidity':
        if (value < 40) {
          recommendation = '湿度が低すぎます。加湿器の使用を検討してください。';
        } else if (value > 65) {
          recommendation = '湿度が高すぎます。除湿器の使用を検討してください。';
        }
        break;
      case 'air_quality':
        if (value < 70) {
          recommendation = '空気質が悪いです。換気を改善してください。';
        }
        break;
    }

    return { score, status, recommendation };
  }

  // 推奨事項の生成
  private generateRecommendations(assessment: EnvironmentAssessment): string[] {
    const recommendations: string[] = [];

    // 優先度の高い要因から推奨事項を生成
    Object.entries(assessment.factors).forEach(([factor, data]) => {
      if (data.score < 60) {
        recommendations.push(data.recommendation);
      }
    });

    // 総合的な推奨事項
    if (assessment.overallScore < 60) {
      recommendations.push('学習環境の大幅な改善が必要です。専門家のアドバイスを求めることをお勧めします。');
    } else if (assessment.overallScore < 75) {
      recommendations.push('学習環境の改善により、学習効率の向上が期待できます。');
    }

    return recommendations;
  }

  // トレンド分析
  private analyzeTrend(dataArray: SensorData[], sensorType: SensorType): { direction: 'improving' | 'stable' | 'declining', slope: number } {
    if (dataArray.length < 3) {
      return { direction: 'stable', slope: 0 };
    }

    // 最新10データポイントを使用
    const recentData = dataArray.slice(-10);
    const n = recentData.length;
    
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    
    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += recentData[i].value;
      sumXY += i * recentData[i].value;
      sumX2 += i * i;
    }
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    
    // スロープの閾値はセンサータイプによって調整
    let threshold = 0.1;
    switch (sensorType) {
      case 'brightness':
        threshold = 50; // lux/分
        break;
      case 'noise':
        threshold = 0.5; // dB/分
        break;
      case 'temperature':
        threshold = 0.1; // °C/分
        break;
      case 'humidity':
        threshold = 0.5; // %/分
        break;
      case 'air_quality':
        threshold = 0.2; // score/分
        break;
    }
    
    if (Math.abs(slope) < threshold) {
      return { direction: 'stable', slope };
    } else if (slope > 0) {
      return { direction: 'improving', slope };
    } else {
      return { direction: 'declining', slope };
    }
  }

  // 環境最適化提案の生成（強化版）
  public generateOptimizationProposals(): EnvironmentOptimization[] {
    const assessment = this.assessEnvironment();
    const proposals: EnvironmentOptimization[] = [];

    // 各要因の最適化提案
    Object.entries(assessment.factors).forEach(([factor, data]) => {
      if (data.score < 75) {
        const proposal = this.createOptimizationProposal(factor as any, data, assessment);
        if (proposal) {
          proposals.push(proposal);
        }
      }
    });

    // 総合的な環境改善提案
    if (assessment.overallScore < 70) {
      proposals.push(this.createComprehensiveOptimizationProposal(assessment));
    }

    // 学習効率向上のための提案
    proposals.push(...this.createLearningEfficiencyProposals(assessment));

    // 優先度でソート
    const priorityOrder = { 'critical': 4, 'high': 3, 'medium': 2, 'low': 1 };
    proposals.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);

    return proposals;
  }

  // 最適化提案の作成
  private createOptimizationProposal(factor: string, data: any, assessment: EnvironmentAssessment): EnvironmentOptimization | null {
    const proposal: EnvironmentOptimization = {
      id: this.generateId(),
      timestamp: Date.now(),
      priority: assessment.priority,
      category: this.getFactorCategory(factor),
      title: `${this.getFactorDisplayName(factor)}の最適化`,
      description: data.recommendation,
      currentValue: 0, // 実際の値は別途取得
      targetValue: 0,  // 目標値は別途設定
      unit: this.getFactorUnit(factor),
      expectedImpact: '学習効率の向上が期待できます',
      implementationSteps: this.getImplementationSteps(factor),
      estimatedCost: '低',
      estimatedTime: '即座',
      difficulty: 'easy'
    };

    return proposal;
  }

  // 総合的な環境改善提案
  private createComprehensiveOptimizationProposal(assessment: EnvironmentAssessment): EnvironmentOptimization {
    return {
      id: this.generateId(),
      timestamp: Date.now(),
      priority: assessment.priority,
      category: 'general',
      title: '学習環境の総合改善',
      description: '複数の環境要因を総合的に改善することで、学習効率の大幅な向上が期待できます。',
      currentValue: assessment.overallScore,
      targetValue: 85,
      unit: 'score',
      expectedImpact: '学習効率が20-30%向上し、集中力の持続時間が延長されます。',
      implementationSteps: [
        '優先度の高い環境要因から順次改善',
        '環境改善の効果を定期的に測定',
        '学習パフォーマンスとの相関を分析',
        '継続的な環境最適化の実施'
      ],
      estimatedCost: '中',
      estimatedTime: '1-2週間',
      difficulty: 'medium'
    };
  }

  // 学習効率向上のための提案
  private createLearningEfficiencyProposals(assessment: EnvironmentAssessment): EnvironmentOptimization[] {
    const proposals: EnvironmentOptimization[] = [];

    // 明るさの最適化
    if (assessment.factors.brightness.score < 80) {
      proposals.push({
        id: this.generateId(),
        timestamp: Date.now(),
        priority: 'medium',
        category: 'lighting',
        title: '学習用照明の最適化',
        description: '適切な明るさで目の疲労を軽減し、長時間の学習をサポートします。',
        currentValue: assessment.factors.brightness.score,
        targetValue: 90,
        unit: 'score',
        expectedImpact: '目の疲労が30%軽減され、学習継続時間が延長されます。',
        implementationSteps: [
          'デスクライトの明るさを調整',
          '自然光の活用',
          'ブルーライトカットフィルターの使用',
          '定期的な明るさの確認'
        ],
        estimatedCost: '低',
        estimatedTime: '即座',
        difficulty: 'easy'
      });
    }

    // 騒音対策
    if (assessment.factors.noise.score < 80) {
      proposals.push({
        id: this.generateId(),
        timestamp: Date.now(),
        priority: 'high',
        category: 'acoustics',
        title: '静寂な学習環境の構築',
        description: '騒音を軽減することで集中力が向上し、学習効率が改善されます。',
        currentValue: assessment.factors.noise.score,
        targetValue: 85,
        unit: 'score',
        expectedImpact: '集中力が25%向上し、学習内容の理解度が向上します。',
        implementationSteps: [
          '騒音の原因を特定',
          '防音材の設置',
          'ノイズキャンセリングヘッドフォンの使用',
          '学習時間帯の調整'
        ],
        estimatedCost: '中',
        estimatedTime: '1週間',
        difficulty: 'medium'
      });
    }

    // 温度・湿度の最適化
    if (assessment.factors.temperature.score < 80 || assessment.factors.humidity.score < 80) {
      proposals.push({
        id: this.generateId(),
        timestamp: Date.now(),
        priority: 'medium',
        category: 'climate',
        title: '快適な学習環境の温度・湿度管理',
        description: '適切な温度・湿度で体調を維持し、学習に集中できる環境を作ります。',
        currentValue: Math.min(assessment.factors.temperature.score, assessment.factors.humidity.score),
        targetValue: 85,
        unit: 'score',
        expectedImpact: '体調不良による学習中断が50%減少し、学習継続性が向上します。',
        implementationSteps: [
          '空調設備の適切な設定',
          '加湿器・除湿器の使用',
          '定期的な換気の実施',
          '温度・湿度の継続監視'
        ],
        estimatedCost: '低',
        estimatedTime: '即座',
        difficulty: 'easy'
      });
    }

    return proposals;
  }

  // 要因のカテゴリ取得
  private getFactorCategory(factor: string): any {
    switch (factor) {
      case 'brightness': return 'lighting';
      case 'noise': return 'acoustics';
      case 'temperature':
      case 'humidity': return 'climate';
      case 'airQuality': return 'air';
      default: return 'general';
    }
  }

  // 要因の表示名取得
  private getFactorDisplayName(factor: string): string {
    switch (factor) {
      case 'brightness': return '明るさ';
      case 'noise': return '騒音';
      case 'temperature': return '温度';
      case 'humidity': return '湿度';
      case 'airQuality': return '空気質';
      default: return factor;
    }
  }

  // 要因の単位取得
  private getFactorUnit(factor: string): string {
    switch (factor) {
      case 'brightness': return 'lux';
      case 'noise': return 'dB';
      case 'temperature': return '°C';
      case 'humidity': return '%';
      case 'airQuality': return 'score';
      default: return '';
    }
  }

  // 実装手順の取得
  private getImplementationSteps(factor: string): string[] {
    switch (factor) {
      case 'brightness':
        return [
          '現在の照明の明るさを確認',
          '必要に応じて照明を追加・調整',
          '自然光の活用を検討'
        ];
      case 'noise':
        return [
          '騒音の原因を特定',
          '静音化対策を実施',
          '必要に応じて防音材を使用'
        ];
      case 'temperature':
        return [
          '現在の温度を確認',
          '空調設備の調整',
          '適切な温度設定の維持'
        ];
      case 'humidity':
        return [
          '現在の湿度を確認',
          '加湿器・除湿器の使用',
          '適切な湿度範囲の維持'
        ];
      case 'airQuality':
        return [
          '換気の改善',
          '空気清浄機の使用',
          '定期的な空気の入れ替え'
        ];
      default:
        return ['現状の確認', '改善策の検討', '実装と効果測定'];
    }
  }

  // イベントコールバックの登録
  public addEventListener(event: string, callback: Function): void {
    if (!this.callbacks.has(event)) {
      this.callbacks.set(event, []);
    }
    this.callbacks.get(event)!.push(callback);
  }

  // イベントコールバックの削除
  public removeEventListener(event: string, callback: Function): void {
    const callbacks = this.callbacks.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  // コールバックの実行
  private triggerCallbacks(event: string, data: any): void {
    const callbacks = this.callbacks.get(event);
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Error in environment sensor callback:', error);
        }
      });
    }
  }

  // サービスの初期化
  public async initialize(): Promise<void> {
    this.isInitialized = true;
    console.log('Environment Sensor Service initialized');
  }

  // サービスの状態確認
  public isServiceReady(): boolean {
    return this.isInitialized;
  }

  // 監視状態の確認
  public isMonitoringActive(): boolean {
    return this.isMonitoring;
  }

  // ユニークIDの生成
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}

export const environmentSensorService = EnvironmentSensorService.getInstance();
export default EnvironmentSensorService;
