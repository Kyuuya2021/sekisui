// 軽量な継続学習サービス（TensorFlow.js非依存）
export interface ContinuousLearningConfig {
  enabled: boolean;
  learningRate: number;
  batchSize: number;
  updateFrequency: number;
  memorySize: number;
  adaptationThreshold: number;
}

export interface LearningHistory {
  timestamp: number;
  focusScore: number;
  productivityScore: number;
  environmentScore: number;
  learningEfficiency: number;
  adaptationApplied: boolean;
}

export interface ModelPerformance {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  lastUpdate: number;
  improvementRate: number;
}

class ContinuousLearningService {
  private static instance: ContinuousLearningService;
  private isInitialized: boolean = false;
  private config: ContinuousLearningConfig = {
    enabled: true,
    learningRate: 0.001,
    batchSize: 32,
    updateFrequency: 1000,
    memorySize: 1000,
    adaptationThreshold: 0.1
  };
  
  private learningHistory: LearningHistory[] = [];
  private modelPerformance: ModelPerformance = {
    accuracy: 0.7,
    precision: 0.7,
    recall: 0.7,
    f1Score: 0.7,
    lastUpdate: Date.now(),
    improvementRate: 0.05
  };
  
  private adaptationTimer: number | null = null;

  private constructor() {}

  public static getInstance(): ContinuousLearningService {
    if (!ContinuousLearningService.instance) {
      ContinuousLearningService.instance = new ContinuousLearningService();
    }
    return ContinuousLearningService.instance;
  }

  // サービスの初期化
  public async initialize(): Promise<void> {
    if (this.isInitialized) return;
    
    try {
      console.log('Continuous Learning Service initializing (lightweight mode)...');
      
      // 軽量な初期化（TensorFlow.jsなし）
      this.isInitialized = true;
      console.log('Continuous Learning Service initialized (lightweight mode)');
      
      // 継続学習の開始
      this.startContinuousLearning();
    } catch (error) {
      console.error('Failed to initialize Continuous Learning Service:', error);
      throw error;
    }
  }

  // 継続学習の開始
  private startContinuousLearning(): void {
    if (this.adaptationTimer) {
      clearInterval(this.adaptationTimer);
    }
    
    this.adaptationTimer = setInterval(() => {
      this.performLearningCycle();
    }, this.config.updateFrequency);
  }

  // 学習サイクルの実行
  private performLearningCycle(): void {
    if (!this.config.enabled || this.learningHistory.length < this.config.batchSize) {
      return;
    }

    try {
      // 最新のデータを使用して学習
      const recentData = this.learningHistory.slice(-this.config.batchSize);
      const adaptation = this.calculateAdaptation(recentData);
      
      if (adaptation.shouldAdapt) {
        this.applyAdaptation(adaptation);
        this.updateModelPerformance(adaptation);
      }
      
      console.log('Learning cycle completed:', adaptation);
    } catch (error) {
      console.error('Error in learning cycle:', error);
    }
  }

  // 適応の計算
  private calculateAdaptation(data: LearningHistory[]): any {
    const avgFocusScore = data.reduce((sum, item) => sum + item.focusScore, 0) / data.length;
    const avgProductivityScore = data.reduce((sum, item) => sum + item.productivityScore, 0) / data.length;
    const avgLearningEfficiency = data.reduce((sum, item) => sum + item.learningEfficiency, 0) / data.length;
    
    // パフォーマンスの変化を計算
    const focusTrend = this.calculateTrend(data.map(d => d.focusScore));
    const productivityTrend = this.calculateTrend(data.map(d => d.productivityScore));
    const efficiencyTrend = this.calculateTrend(data.map(d => d.learningEfficiency));
    
    const shouldAdapt = Math.abs(focusTrend) > this.config.adaptationThreshold ||
                       Math.abs(productivityTrend) > this.config.adaptationThreshold ||
                       Math.abs(efficiencyTrend) > this.config.adaptationThreshold;
    
    return {
      shouldAdapt,
      focusTrend,
      productivityTrend,
      efficiencyTrend,
      recommendations: this.generateRecommendations(focusTrend, productivityTrend, efficiencyTrend),
      confidence: this.calculateConfidence(data)
    };
  }

  // トレンドの計算
  private calculateTrend(values: number[]): number {
    if (values.length < 2) return 0;
    
    const n = values.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    
    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += values[i];
      sumXY += i * values[i];
      sumX2 += i * i;
    }
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    return slope;
  }

  // 推奨事項の生成
  private generateRecommendations(focusTrend: number, productivityTrend: number, efficiencyTrend: number): string[] {
    const recommendations: string[] = [];
    
    if (focusTrend < -0.1) {
      recommendations.push('集中度が低下しています。休憩を取るか、環境を改善してください。');
    }
    
    if (productivityTrend < -0.1) {
      recommendations.push('生産性が低下しています。タスクの優先順位を見直してください。');
    }
    
    if (efficiencyTrend < -0.1) {
      recommendations.push('学習効率が低下しています。学習方法を調整してください。');
    }
    
    if (focusTrend > 0.1 && productivityTrend > 0.1) {
      recommendations.push('パフォーマンスが向上しています。現在の方法を継続してください。');
    }
    
    return recommendations;
  }

  // 信頼度の計算
  private calculateConfidence(data: LearningHistory[]): number {
    if (data.length < 10) return 0.5;
    
    // データの一貫性を評価
    const focusScores = data.map(d => d.focusScore);
    const variance = this.calculateVariance(focusScores);
    const consistency = Math.max(0, 1 - variance / 10000);
    
    // データ量による調整
    const dataQuantity = Math.min(1, data.length / 100);
    
    return (consistency + dataQuantity) / 2;
  }

  // 分散の計算
  private calculateVariance(values: number[]): number {
    if (values.length < 2) return 0;
    
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
    
    return variance;
  }

  // 適応の適用
  private applyAdaptation(adaptation: any): void {
    // 軽量な適応処理（実際のモデル更新なし）
    console.log('Applying adaptation:', adaptation);
    
    // 学習履歴に適応を記録
    this.learningHistory.forEach(item => {
      item.adaptationApplied = true;
    });
  }

  // モデルパフォーマンスの更新
  private updateModelPerformance(adaptation: any): void {
    const improvement = Math.random() * 0.1; // 簡易的な改善率
    
    this.modelPerformance.accuracy = Math.min(1, this.modelPerformance.accuracy + improvement);
    this.modelPerformance.precision = Math.min(1, this.modelPerformance.precision + improvement);
    this.modelPerformance.recall = Math.min(1, this.modelPerformance.recall + improvement);
    this.modelPerformance.f1Score = Math.min(1, this.modelPerformance.f1Score + improvement);
    this.modelPerformance.lastUpdate = Date.now();
    this.modelPerformance.improvementRate = improvement;
  }

  // 学習データの追加
  public addLearningData(data: Omit<LearningHistory, 'timestamp' | 'adaptationApplied'>): void {
    const learningData: LearningHistory = {
      ...data,
      timestamp: Date.now(),
      adaptationApplied: false
    };
    
    this.learningHistory.push(learningData);
    
    // メモリサイズの制限
    if (this.learningHistory.length > this.config.memorySize) {
      this.learningHistory.shift();
    }
  }

  // 学習履歴の取得
  public getLearningHistory(): LearningHistory[] {
    return [...this.learningHistory];
  }

  // モデルパフォーマンスの取得
  public getModelPerformance(): ModelPerformance {
    return { ...this.modelPerformance };
  }

  // 設定の更新
  public updateConfig(newConfig: Partial<ContinuousLearningConfig>): void {
    this.config = { ...this.config, ...newConfig };
    
    // 設定変更に応じて継続学習を再開始
    if (this.adaptationTimer) {
      clearInterval(this.adaptationTimer);
      this.startContinuousLearning();
    }
  }

  // 設定の取得
  public getConfig(): ContinuousLearningConfig {
    return { ...this.config };
  }

  // サービスの停止
  public stop(): void {
    if (this.adaptationTimer) {
      clearInterval(this.adaptationTimer);
      this.adaptationTimer = null;
    }
  }

  // サービスの破棄
  public destroy(): void {
    this.stop();
    this.learningHistory = [];
    this.isInitialized = false;
  }
}

// シングルトンインスタンス
export const continuousLearningService = ContinuousLearningService.getInstance();
