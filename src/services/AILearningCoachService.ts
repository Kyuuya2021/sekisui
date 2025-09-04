// 学習パターンの種類
export type LearningPattern = 
  | 'morning_peak'        // 朝の集中力ピーク
  | 'afternoon_dip'       // 午後の集中力低下
  | 'evening_recovery'    // 夕方の集中力回復
  | 'consistent'          // 一貫した集中力
  | 'variable'            // 変動する集中力
  | 'endurance'           // 長時間集中型
  | 'sprint'              // 短時間集中型
  | 'rhythm'              // リズム型学習
  | 'adaptive';           // 適応型学習

// 学習環境の状態
export type EnvironmentState = 
  | 'optimal'             // 最適
  | 'good'                // 良好
  | 'acceptable'          // 許容
  | 'poor'                // 不良
  | 'critical';           // 危険

// 環境センサーデータ
export interface EnvironmentData {
  timestamp: number;
  brightness: number;     // 明るさ (lux)
  noise: number;          // 騒音 (dB)
  temperature: number;    // 温度 (°C)
  humidity: number;       // 湿度 (%)
  airQuality: number;     // 空気質 (0-100)
  overallScore: number;   // 総合スコア (0-100)
}

// 学習セッションデータ
export interface LearningSessionData {
  id: string;
  startTime: number;
  endTime: number;
  duration: number;       // 分
  focusScores: number[];  // 集中度の時系列データ
  breakSessions: any[];   // 休憩セッション
  environmentData: EnvironmentData[];
  productivity: number;   // 生産性スコア (0-100)
  learningEfficiency: number; // 学習効率 (0-100)
  notes?: string;
}

// 学習パターン分析結果
export interface LearningPatternAnalysis {
  pattern: LearningPattern;
  confidence: number;     // 信頼度 (0-100)
  characteristics: string[];
  optimalSchedule: {
    startTime: string;
    breakIntervals: number[];
    breakDurations: number[];
    totalLearningTime: number;
  };
  recommendations: string[];
  predictedProductivity: number;
}

// 個別化された学習戦略
export interface PersonalizedStrategy {
  userId: string;
  optimalLearningTimes: string[];
  recommendedBreakPatterns: {
    interval: number;      // 分
    duration: number;      // 分
    activities: string[];
  }[];
  environmentPreferences: {
    optimalBrightness: number;
    optimalNoise: number;
    optimalTemperature: number;
    optimalHumidity: number;
  };
  focusEnhancementTechniques: string[];
  productivityTips: string[];
  lastUpdated: number;
}

// AIコーチのアドバイス
export interface CoachAdvice {
  id: string;
  timestamp: number;
  type: 'break' | 'environment' | 'schedule' | 'technique' | 'motivation';
  priority: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  actionable: boolean;
  actionItems?: string[];
  expectedImpact: string;
  followUpTime?: number;
}

class AILearningCoachService {
  private static instance: AILearningCoachService;
  private learningSessions: LearningSessionData[] = [];
  private environmentHistory: EnvironmentData[] = [];
  private userStrategies: Map<string, PersonalizedStrategy> = new Map();
  private patternModels: Map<string, any> = new Map();
  private isInitialized: boolean = false;

  private constructor() {
    this.loadData();
    this.initializePatternModels();
  }

  public static getInstance(): AILearningCoachService {
    if (!AILearningCoachService.instance) {
      AILearningCoachService.instance = new AILearningCoachService();
    }
    return AILearningCoachService.instance;
  }

  // データの読み込み
  private loadData(): void {
    if (typeof window === 'undefined') return;
    
    try {
      const savedSessions = localStorage.getItem('sekisui_learning_sessions');
      const savedEnvironment = localStorage.getItem('sekisui_environment_history');
      const savedStrategies = localStorage.getItem('sekisui_user_strategies');
      
      if (savedSessions) {
        this.learningSessions = JSON.parse(savedSessions);
      }
      if (savedEnvironment) {
        this.environmentHistory = JSON.parse(savedEnvironment);
      }
      if (savedStrategies) {
        const strategies = JSON.parse(savedStrategies);
        Object.entries(strategies).forEach(([userId, strategy]) => {
          this.userStrategies.set(userId, strategy as PersonalizedStrategy);
        });
      }
    } catch (error) {
      console.error('Failed to load AI coach data:', error);
    }
  }

  // データの保存
  private saveData(): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem('sekisui_learning_sessions', JSON.stringify(this.learningSessions));
      localStorage.setItem('sekisui_environment_history', JSON.stringify(this.environmentHistory));
      
      const strategies: Record<string, PersonalizedStrategy> = {};
      this.userStrategies.forEach((strategy, userId) => {
        strategies[userId] = strategy;
      });
      localStorage.setItem('sekisui_user_strategies', JSON.stringify(strategies));
    } catch (error) {
      console.error('Failed to save AI coach data:', error);
    }
  }

  // パターンモデルの初期化
  private initializePatternModels(): void {
    // シンプルな機械学習モデル（実際の実装ではTensorFlow.js等を使用）
    this.patternModels.set('focus_pattern', {
      type: 'time_series_analysis',
      parameters: {
        windowSize: 10,
        threshold: 0.1,
        smoothingFactor: 0.3
      }
    });
    
    this.patternModels.set('environment_correlation', {
      type: 'correlation_analysis',
      parameters: {
        minCorrelation: 0.3,
        significanceLevel: 0.05
      }
    });
    
    this.patternModels.set('productivity_prediction', {
      type: 'regression',
      parameters: {
        features: ['focus_score', 'environment_score', 'break_effectiveness', 'time_of_day'],
        learningRate: 0.01
      }
    });
  }

  // 学習セッションの記録
  public recordLearningSession(sessionData: Omit<LearningSessionData, 'id'>): string {
    const sessionId = this.generateId();
    const session: LearningSessionData = {
      ...sessionData,
      id: sessionId
    };

    this.learningSessions.push(session);
    this.learningSessions = this.learningSessions.slice(-1000); // 最新1000件のみ保持
    
    // パターンの更新
    this.updateLearningPatterns(session);
    
    this.saveData();
    return sessionId;
  }

  // 環境データの記録
  public recordEnvironmentData(data: Omit<EnvironmentData, 'timestamp' | 'overallScore'>): void {
    const environmentData: EnvironmentData = {
      ...data,
      timestamp: Date.now(),
      overallScore: this.calculateEnvironmentScore(data)
    };

    this.environmentHistory.push(environmentData);
    this.environmentHistory = this.environmentHistory.slice(-10000); // 最新10000件のみ保持
    
    this.saveData();
  }

  // 環境スコアの計算
  private calculateEnvironmentScore(data: Omit<EnvironmentData, 'timestamp' | 'overallScore'>): number {
    let score = 100;

    // 明るさの評価 (300-750 luxが最適)
    if (data.brightness < 100 || data.brightness > 1000) {
      score -= 30;
    } else if (data.brightness < 300 || data.brightness > 750) {
      score -= 15;
    }

    // 騒音の評価 (30-50 dBが最適)
    if (data.noise > 70) {
      score -= 40;
    } else if (data.noise > 60) {
      score -= 25;
    } else if (data.noise < 20) {
      score -= 10; // 静かすぎるのも問題
    }

    // 温度の評価 (18-24°Cが最適)
    if (data.temperature < 15 || data.temperature > 28) {
      score -= 35;
    } else if (data.temperature < 18 || data.temperature > 24) {
      score -= 20;
    }

    // 湿度の評価 (40-60%が最適)
    if (data.humidity < 30 || data.humidity > 70) {
      score -= 20;
    } else if (data.humidity < 40 || data.humidity > 60) {
      score -= 10;
    }

    // 空気質の評価
    if (data.airQuality < 50) {
      score -= 30;
    } else if (data.airQuality < 70) {
      score -= 15;
    }

    return Math.max(0, Math.min(100, score));
  }

  // 学習パターンの分析
  public analyzeLearningPatterns(userId: string, timeRange: number = 30): LearningPatternAnalysis {
    const recentSessions = this.learningSessions.filter(session => 
      session.startTime > Date.now() - (timeRange * 24 * 60 * 60 * 1000)
    );

    if (recentSessions.length === 0) {
      return this.getDefaultPatternAnalysis();
    }

    // 時間帯別の集中度分析
    const timeBasedFocus = this.analyzeTimeBasedFocus(recentSessions);
    
    // 集中力の一貫性分析
    const focusConsistency = this.analyzeFocusConsistency(recentSessions);
    
    // 学習時間パターン分析
    const durationPattern = this.analyzeDurationPattern(recentSessions);
    
    // パターンの判定
    const pattern = this.determineLearningPattern(timeBasedFocus, focusConsistency, durationPattern);
    
    // 最適スケジュールの生成
    const optimalSchedule = this.generateOptimalSchedule(pattern, recentSessions);
    
    // 推奨事項の生成
    const recommendations = this.generateRecommendations(pattern, recentSessions);
    
    // 生産性予測
    const predictedProductivity = this.predictProductivity(pattern, recentSessions);

    return {
      pattern,
      confidence: this.calculateConfidence(recentSessions),
      characteristics: this.getPatternCharacteristics(pattern),
      optimalSchedule,
      recommendations,
      predictedProductivity
    };
  }

  // 時間帯別集中度分析
  private analyzeTimeBasedFocus(sessions: LearningSessionData[]): any {
    const hourlyFocus: Record<number, number[]> = {};
    
    sessions.forEach(session => {
      const startHour = new Date(session.startTime).getHours();
      if (!hourlyFocus[startHour]) {
        hourlyFocus[startHour] = [];
      }
      hourlyFocus[startHour].push(session.learningEfficiency);
    });

    const hourlyAverages: Record<number, number> = {};
    Object.entries(hourlyFocus).forEach(([hour, scores]) => {
      hourlyAverages[parseInt(hour)] = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    });

    return hourlyAverages;
  }

  // 集中力の一貫性分析
  private analyzeFocusConsistency(sessions: LearningSessionData[]): number {
    const focusScores = sessions.map(s => s.learningEfficiency);
    const mean = focusScores.reduce((sum, score) => sum + score, 0) / focusScores.length;
    const variance = focusScores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) / focusScores.length;
    const standardDeviation = Math.sqrt(variance);
    
    // 標準偏差が小さいほど一貫性が高い
    return Math.max(0, 100 - (standardDeviation * 2));
  }

  // 学習時間パターン分析
  private analyzeDurationPattern(sessions: LearningSessionData[]): any {
    const durations = sessions.map(s => s.duration);
    const avgDuration = durations.reduce((sum, d) => sum + d, 0) / durations.length;
    
    return {
      average: avgDuration,
      variance: Math.sqrt(durations.reduce((sum, d) => sum + Math.pow(d - avgDuration, 2), 0) / durations.length),
      distribution: this.categorizeDurations(durations)
    };
  }

  // 学習パターンの判定
  private determineLearningPattern(
    timeBasedFocus: any,
    focusConsistency: number,
    durationPattern: any
  ): LearningPattern {
    // 時間帯別パターンの判定
    const morningFocus = (timeBasedFocus[6] || 0) + (timeBasedFocus[7] || 0) + (timeBasedFocus[8] || 0);
    const afternoonFocus = (timeBasedFocus[12] || 0) + (timeBasedFocus[13] || 0) + (timeBasedFocus[14] || 0);
    const eveningFocus = (timeBasedFocus[18] || 0) + (timeBasedFocus[19] || 0) + (timeBasedFocus[20] || 0);

    if (morningFocus > afternoonFocus && morningFocus > eveningFocus) {
      return 'morning_peak';
    } else if (eveningFocus > morningFocus && eveningFocus > afternoonFocus) {
      return 'evening_recovery';
    } else if (afternoonFocus < (morningFocus + eveningFocus) / 2) {
      return 'afternoon_dip';
    }

    // 一貫性の判定
    if (focusConsistency > 80) {
      return 'consistent';
    } else if (focusConsistency < 40) {
      return 'variable';
    }

    // 学習時間パターンの判定
    if (durationPattern.average > 120) {
      return 'endurance';
    } else if (durationPattern.average < 45) {
      return 'sprint';
    }

    // 適応性の判定
    const focusVariance = durationPattern.variance;
    if (focusVariance < 20) {
      return 'rhythm';
    } else {
      return 'adaptive';
    }
  }

  // 最適スケジュールの生成
  private generateOptimalSchedule(pattern: LearningPattern, sessions: LearningSessionData[]): any {
    const baseSchedule = {
      startTime: '09:00',
      breakIntervals: [45, 45, 45],
      breakDurations: [5, 5, 10],
      totalLearningTime: 180
    };

    switch (pattern) {
      case 'morning_peak':
        return {
          ...baseSchedule,
          startTime: '07:00',
          breakIntervals: [60, 60, 60],
          breakDurations: [5, 5, 15],
          totalLearningTime: 240
        };
      case 'afternoon_dip':
        return {
          ...baseSchedule,
          startTime: '08:00',
          breakIntervals: [30, 30, 45, 45],
          breakDurations: [10, 10, 15, 15],
          totalLearningTime: 180
        };
      case 'evening_recovery':
        return {
          ...baseSchedule,
          startTime: '14:00',
          breakIntervals: [45, 45, 45],
          breakDurations: [5, 5, 10],
          totalLearningTime: 180
        };
      case 'endurance':
        return {
          ...baseSchedule,
          startTime: '09:00',
          breakIntervals: [90, 90, 90],
          breakDurations: [15, 15, 20],
          totalLearningTime: 360
        };
      case 'sprint':
        return {
          ...baseSchedule,
          startTime: '09:00',
          breakIntervals: [25, 25, 25, 25],
          breakDurations: [3, 3, 5, 5],
          totalLearningTime: 120
        };
      default:
        return baseSchedule;
    }
  }

  // 推奨事項の生成
  private generateRecommendations(pattern: LearningPattern, sessions: LearningSessionData[]): string[] {
    const recommendations: string[] = [];

    switch (pattern) {
      case 'morning_peak':
        recommendations.push(
          '朝の集中力が高いため、重要な学習タスクを朝に配置することをお勧めします',
          '午後の集中力低下を防ぐため、軽いタスクや復習を午後に配置してください',
          '朝の学習時間を最大限活用し、午後は休憩を多めに取りましょう'
        );
        break;
      case 'afternoon_dip':
        recommendations.push(
          '午後の集中力低下が顕著です。昼食後の休憩を長めに取りましょう',
          '午後の学習は、復習や軽いタスクに限定することをお勧めします',
          '午前中に重要な学習を完了させ、午後は環境改善に時間を使いましょう'
        );
        break;
      case 'evening_recovery':
        recommendations.push(
          '夕方の集中力回復を活用し、午後の学習時間を延長しましょう',
          '朝は軽いタスクから始め、夕方に重要な学習を行うことをお勧めします',
          '夕方の学習効率を最大限活用するため、適切な休憩を取ってください'
        );
        break;
      case 'consistent':
        recommendations.push(
          '一貫した集中力を維持できています。現在の学習パターンを継続しましょう',
          '集中力の波を活用し、効率的な学習スケジュールを維持してください',
          '定期的な休憩を取り入れ、長期的な学習継続を目指しましょう'
        );
        break;
      case 'variable':
        recommendations.push(
          '集中力の変動が大きいです。学習環境の改善を検討してください',
          '短時間の集中学習を繰り返し、集中力の安定化を図りましょう',
          '集中力が高い時間帯を特定し、重要な学習をその時間に配置してください'
        );
        break;
      case 'endurance':
        recommendations.push(
          '長時間の集中学習が得意です。大きなプロジェクトに取り組むことをお勧めします',
          '適切な休憩を取り入れ、集中力の持続性を維持しましょう',
          '学習セッションの間隔を空け、回復時間を十分に確保してください'
        );
        break;
      case 'sprint':
        recommendations.push(
          '短時間の集中学習が効果的です。ポモドーロテクニックの活用をお勧めします',
          '学習セッションを短く区切り、頻繁な休憩を取りましょう',
          '集中力のピークを活用し、効率的な学習を心がけてください'
        );
        break;
    }

    // 環境要因の推奨事項
    const recentEnvironment = this.environmentHistory.slice(-100);
    if (recentEnvironment.length > 0) {
      const avgEnvironmentScore = recentEnvironment.reduce((sum, e) => sum + e.overallScore, 0) / recentEnvironment.length;
      
      if (avgEnvironmentScore < 60) {
        recommendations.push(
          '学習環境の改善が必要です。明るさ、騒音、温度の調整を検討してください',
          '環境センサーのデータを確認し、最適な学習環境を作りましょう'
        );
      }
    }

    return recommendations;
  }

  // 生産性予測
  private predictProductivity(pattern: LearningPattern, sessions: LearningSessionData[]): number {
    const baseProductivity = 75;
    let modifier = 0;

    switch (pattern) {
      case 'morning_peak':
        modifier = 15;
        break;
      case 'afternoon_dip':
        modifier = -10;
        break;
      case 'evening_recovery':
        modifier = 5;
        break;
      case 'consistent':
        modifier = 10;
        break;
      case 'variable':
        modifier = -5;
        break;
      case 'endurance':
        modifier = 8;
        break;
      case 'sprint':
        modifier = 3;
        break;
      default:
        modifier = 0;
    }

    // 最近のセッションの傾向を考慮
    const recentSessions = sessions.slice(-10);
    if (recentSessions.length > 0) {
      const recentTrend = recentSessions.reduce((sum, s) => sum + s.productivity, 0) / recentSessions.length;
      const trendModifier = (recentTrend - baseProductivity) * 0.3;
      modifier += trendModifier;
    }

    return Math.max(0, Math.min(100, baseProductivity + modifier));
  }

  // 個別化された学習戦略の生成
  public generatePersonalizedStrategy(userId: string): PersonalizedStrategy {
    const patternAnalysis = this.analyzeLearningPatterns(userId);
    const environmentPreferences = this.analyzeEnvironmentPreferences(userId);
    
    const strategy: PersonalizedStrategy = {
      userId,
      optimalLearningTimes: this.getOptimalLearningTimes(patternAnalysis.pattern),
      recommendedBreakPatterns: this.getRecommendedBreakPatterns(patternAnalysis.pattern),
      environmentPreferences,
      focusEnhancementTechniques: this.getFocusEnhancementTechniques(patternAnalysis.pattern),
      productivityTips: this.getProductivityTips(patternAnalysis.pattern),
      lastUpdated: Date.now()
    };

    this.userStrategies.set(userId, strategy);
    this.saveData();
    
    return strategy;
  }

  // 最適学習時間の取得
  private getOptimalLearningTimes(pattern: LearningPattern): string[] {
    switch (pattern) {
      case 'morning_peak':
        return ['07:00-09:00', '09:30-11:30'];
      case 'afternoon_dip':
        return ['08:00-10:00', '15:00-17:00'];
      case 'evening_recovery':
        return ['14:00-16:00', '18:00-20:00'];
      case 'consistent':
        return ['09:00-11:00', '14:00-16:00', '19:00-21:00'];
      default:
        return ['09:00-11:00', '14:00-16:00'];
    }
  }

  // 推奨休憩パターンの取得
  private getRecommendedBreakPatterns(pattern: LearningPattern): any[] {
    switch (pattern) {
      case 'morning_peak':
        return [
          { interval: 60, duration: 5, activities: ['eye_exercise', 'breathing'] },
          { interval: 60, duration: 10, activities: ['stretch', 'hydration'] },
          { interval: 60, duration: 15, activities: ['walk', 'posture_correction'] }
        ];
      case 'afternoon_dip':
        return [
          { interval: 30, duration: 8, activities: ['eye_exercise', 'breathing'] },
          { interval: 30, duration: 10, activities: ['stretch', 'hydration'] },
          { interval: 45, duration: 15, activities: ['walk', 'posture_correction'] }
        ];
      case 'sprint':
        return [
          { interval: 25, duration: 3, activities: ['eye_exercise'] },
          { interval: 25, duration: 5, activities: ['breathing', 'stretch'] }
        ];
      default:
        return [
          { interval: 45, duration: 5, activities: ['eye_exercise', 'breathing'] },
          { interval: 45, duration: 10, activities: ['stretch', 'hydration'] }
        ];
    }
  }

  // 環境設定の分析
  private analyzeEnvironmentPreferences(userId: string): any {
    const recentEnvironment = this.environmentHistory.slice(-500);
    if (recentEnvironment.length === 0) {
      return {
        optimalBrightness: 500,
        optimalNoise: 40,
        optimalTemperature: 22,
        optimalHumidity: 50
      };
    }

    // 高生産性セッション時の環境データを分析
    const highProductivitySessions = this.learningSessions
      .filter(s => s.productivity > 80)
      .slice(-50);

    const optimalConditions: any = {};
    
    if (highProductivitySessions.length > 0) {
      highProductivitySessions.forEach(session => {
        const sessionEnvironment = recentEnvironment.filter(e => 
          e.timestamp >= session.startTime && e.timestamp <= session.endTime
        );
        
        if (sessionEnvironment.length > 0) {
          const avgBrightness = sessionEnvironment.reduce((sum, e) => sum + e.brightness, 0) / sessionEnvironment.length;
          const avgNoise = sessionEnvironment.reduce((sum, e) => sum + e.noise, 0) / sessionEnvironment.length;
          const avgTemperature = sessionEnvironment.reduce((sum, e) => sum + e.temperature, 0) / sessionEnvironment.length;
          const avgHumidity = sessionEnvironment.reduce((sum, e) => sum + e.humidity, 0) / sessionEnvironment.length;

          if (!optimalConditions.brightness) optimalConditions.brightness = [];
          if (!optimalConditions.noise) optimalConditions.noise = [];
          if (!optimalConditions.temperature) optimalConditions.temperature = [];
          if (!optimalConditions.humidity) optimalConditions.humidity = [];

          optimalConditions.brightness.push(avgBrightness);
          optimalConditions.noise.push(avgNoise);
          optimalConditions.temperature.push(avgTemperature);
          optimalConditions.humidity.push(avgHumidity);
        }
      });
    }

    return {
      optimalBrightness: optimalConditions.brightness ? 
        Math.round(optimalConditions.brightness.reduce((sum, b) => sum + b, 0) / optimalConditions.brightness.length) : 500,
      optimalNoise: optimalConditions.noise ? 
        Math.round(optimalConditions.noise.reduce((sum, n) => sum + n, 0) / optimalConditions.noise.length) : 40,
      optimalTemperature: optimalConditions.temperature ? 
        Math.round(optimalConditions.temperature.reduce((sum, t) => sum + t, 0) / optimalConditions.temperature.length * 10) / 10 : 22,
      optimalHumidity: optimalConditions.humidity ? 
        Math.round(optimalConditions.humidity.reduce((sum, h) => sum + h, 0) / optimalConditions.humidity.length) : 50
    };
  }

  // 集中力向上テクニックの取得
  private getFocusEnhancementTechniques(pattern: LearningPattern): string[] {
    const baseTechniques = ['ポモドーロテクニック', '環境の最適化', '適切な休憩'];
    
    switch (pattern) {
      case 'morning_peak':
        return [...baseTechniques, '朝のルーティン確立', '重要なタスクの朝配置'];
      case 'afternoon_dip':
        return [...baseTechniques, '昼食後の軽い運動', '午後の環境改善', '短時間集中法'];
      case 'variable':
        return [...baseTechniques, '集中力の波を活用', '環境センサーの活用', '個別化された休憩'];
      case 'sprint':
        return [...baseTechniques, '短時間集中法', '頻繁な休憩', '集中力のピーク活用'];
      default:
        return baseTechniques;
    }
  }

  // 生産性向上のヒント
  private getProductivityTips(pattern: LearningPattern): string[] {
    const baseTips = ['学習環境の最適化', '適切な休憩の取り方', '集中力の管理'];
    
    switch (pattern) {
      case 'morning_peak':
        return [...baseTips, '朝の時間を最大限活用', '午後の軽いタスク配置'];
      case 'endurance':
        return [...baseTips, '長時間学習の効率化', '適切な休憩スケジュール'];
      case 'rhythm':
        return [...baseTips, '学習リズムの確立', '一貫したスケジュール'];
      default:
        return baseTips;
    }
  }

  // 学習パターンの更新
  private updateLearningPatterns(session: LearningSessionData): void {
    // パターンモデルの更新（簡易版）
    // 実際の実装では、より高度な機械学習アルゴリズムを使用
    console.log('Learning pattern updated for session:', session.id);
  }

  // 信頼度の計算
  private calculateConfidence(sessions: LearningSessionData[]): number {
    if (sessions.length < 5) return 30;
    if (sessions.length < 10) return 60;
    if (sessions.length < 20) return 80;
    return 95;
  }

  // パターンの特徴
  private getPatternCharacteristics(pattern: LearningPattern): string[] {
    switch (pattern) {
      case 'morning_peak':
        return ['朝の集中力が高い', '午後に集中力が低下', '早朝学習が効果的'];
      case 'afternoon_dip':
        return ['午後の集中力低下', '朝の学習が重要', '適切な休憩が必要'];
      case 'evening_recovery':
        return ['夕方の集中力回復', '午後の学習時間延長', '夕方の効率性'];
      case 'consistent':
        return ['一貫した集中力', '安定した学習パターン', '継続的な学習'];
      case 'variable':
        return ['集中力の変動', '環境の影響を受けやすい', '個別化が必要'];
      case 'endurance':
        return ['長時間集中', '大きなプロジェクト対応', '持続的な学習'];
      case 'sprint':
        return ['短時間集中', '効率的な学習', '頻繁な休憩'];
      case 'rhythm':
        return ['学習リズム', '規則的なパターン', '習慣化された学習'];
      case 'adaptive':
        return ['適応型学習', '環境への対応', '柔軟な学習'];
      default:
        return ['標準的な学習パターン'];
    }
  }

  // デフォルトパターン分析
  private getDefaultPatternAnalysis(): LearningPatternAnalysis {
    return {
      pattern: 'consistent',
      confidence: 0,
      characteristics: ['データ不足のため分析できません'],
      optimalSchedule: {
        startTime: '09:00',
        breakIntervals: [45, 45, 45],
        breakDurations: [5, 5, 10],
        totalLearningTime: 180
      },
      recommendations: ['より多くの学習データを収集してください'],
      predictedProductivity: 75
    };
  }

  // 学習時間の分類
  private categorizeDurations(durations: number[]): any {
    const short = durations.filter(d => d < 45).length;
    const medium = durations.filter(d => d >= 45 && d < 90).length;
    const long = durations.filter(d => d >= 90).length;
    
    return { short, medium, long };
  }

  // ユーザー戦略の取得
  public getUserStrategy(userId: string): PersonalizedStrategy | null {
    return this.userStrategies.get(userId) || null;
  }

  // 学習履歴の取得
  public getLearningHistory(userId: string, timeRange: number = 30): LearningSessionData[] {
    return this.learningSessions.filter(session => 
      session.startTime > Date.now() - (timeRange * 24 * 60 * 60 * 1000)
    );
  }

  // 環境履歴の取得
  public getEnvironmentHistory(timeRange: number = 7): EnvironmentData[] {
    return this.environmentHistory.filter(data => 
      data.timestamp > Date.now() - (timeRange * 24 * 60 * 60 * 1000)
    );
  }

  // サービスの初期化
  public async initialize(): Promise<void> {
    this.isInitialized = true;
    console.log('AI Learning Coach Service initialized');
  }

  // サービスの状態確認
  public isServiceReady(): boolean {
    return this.isInitialized;
  }

  // ユニークIDの生成
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}

export const aiLearningCoachService = AILearningCoachService.getInstance();
export default AILearningCoachService;
