// 休憩の種類
export type BreakType = 
  | 'eye_exercise'      // 目の体操
  | 'stretch'           // ストレッチ
  | 'breathing'         // 深呼吸
  | 'walk'              // 軽い散歩
  | 'hydration'         // 水分補給
  | 'posture_correction'; // 姿勢矯正

// 休憩の重要度
export type BreakUrgency = 'low' | 'medium' | 'high' | 'critical';

// 休憩アクティビティ
export interface BreakActivity {
  id: string;
  type: BreakType;
  name: string;
  description: string;
  duration: number;        // 秒
  instructions: string[];
  benefits: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  equipment: string[];     // 必要な道具
  videoUrl?: string;       // 動画ガイドのURL
  imageUrl?: string;       // 画像ガイドのURL
}

// 休憩セッション
export interface BreakSession {
  id: string;
  startTime: number;
  endTime?: number;
  duration: number;        // 秒
  type: BreakType;
  activities: BreakActivity[];
  focusScoreBefore: number;
  focusScoreAfter?: number;
  eyeStrainBefore: number;
  eyeStrainAfter?: number;
  effectiveness: number;   // 0-100
  notes?: string;
}

// 休憩設定
export interface BreakSettings {
  enabled: boolean;
  autoSuggestions: boolean;
  minSessionDuration: number;    // 分
  maxSessionDuration: number;    // 分
  breakInterval: number;         // 分
  breakDuration: number;         // 分
  focusThreshold: number;        // 集中度の閾値（%）
  eyeStrainThreshold: number;    // 目の疲労度の閾値（%）
  learningTimeThreshold: number; // 学習時間の閾値（分）
  preferredActivities: BreakType[];
  customActivities: BreakActivity[];
}

// 休憩効果の測定結果
export interface BreakEffectiveness {
  focusRecovery: number;         // 集中度回復率（%）
  eyeStrainReduction: number;    // 目の疲労度減少率（%）
  productivityBoost: number;     // 生産性向上率（%）
  overallEffectiveness: number;  // 総合効果（%）
  recommendations: string[];     // 改善提案
}

class SmartBreakService {
  private static instance: SmartBreakService;
  private settings: BreakSettings;
  private breakSessions: BreakSession[] = [];
  private currentSession: BreakSession | null = null;
  private lastBreakTime: number = 0;
  private breakTimer: NodeJS.Timeout | null = null;
  private sessionStartTime: number = 0;
  private isActive: boolean = false;

  private constructor() {
    this.settings = this.getDefaultSettings();
    this.loadSettings();
  }

  public static getInstance(): SmartBreakService {
    if (!SmartBreakService.instance) {
      SmartBreakService.instance = new SmartBreakService();
    }
    return SmartBreakService.instance;
  }

  // デフォルト設定
  private getDefaultSettings(): BreakSettings {
    return {
      enabled: true,
      autoSuggestions: true,
      minSessionDuration: 20,     // 20分
      maxSessionDuration: 120,    // 2時間
      breakInterval: 45,          // 45分ごと
      breakDuration: 5,           // 5分
      focusThreshold: 60,         // 60%以下
      eyeStrainThreshold: 70,     // 70%以上
      learningTimeThreshold: 90,  // 90分以上
      preferredActivities: ['eye_exercise', 'stretch', 'breathing'],
      customActivities: []
    };
  }

  // 設定の読み込み
  private loadSettings(): void {
    if (typeof window === 'undefined') return;
    
    try {
      const saved = localStorage.getItem('sekisui_smart_break_settings');
      if (saved) {
        this.settings = { ...this.settings, ...JSON.parse(saved) };
      }
    } catch (error) {
      console.error('Failed to load smart break settings:', error);
    }
  }

  // 設定の保存
  public saveSettings(settings: Partial<BreakSettings>): void {
    this.settings = { ...this.settings, ...settings };
    
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('sekisui_smart_break_settings', JSON.stringify(this.settings));
      } catch (error) {
        console.error('Failed to save smart break settings:', error);
      }
    }
  }

  // 設定の取得
  public getSettings(): BreakSettings {
    return { ...this.settings };
  }

  // 休憩の必要性を評価
  public evaluateBreakNeed(
    focusScore: number,
    eyeStrain: number,
    learningTime: number,
    blinkRate: number
  ): { needed: boolean; urgency: BreakUrgency; reason: string; suggestedDuration: number } {
    if (!this.settings.enabled) {
      return { needed: false, urgency: 'low', reason: '休憩システムが無効です', suggestedDuration: 0 };
    }

    const reasons: string[] = [];
    let urgency: BreakUrgency = 'low';
    let suggestedDuration = this.settings.breakDuration;

    // 集中度の評価
    if (focusScore <= this.settings.focusThreshold) {
      reasons.push(`集中度が低下しています（${focusScore}%）`);
      urgency = Math.max(urgency === 'low' ? 1 : urgency === 'medium' ? 2 : urgency === 'high' ? 3 : 4, 2);
      suggestedDuration = Math.max(suggestedDuration, 8); // より長い休憩
    }

    // 目の疲労度の評価
    if (eyeStrain >= this.settings.eyeStrainThreshold) {
      reasons.push(`目の疲労が蓄積しています（${eyeStrain}%）`);
      urgency = Math.max(urgency === 'low' ? 1 : urgency === 'medium' ? 2 : urgency === 'high' ? 3 : 4, 3);
      suggestedDuration = Math.max(suggestedDuration, 10); // 目の疲労には長めの休憩
    }

    // 学習時間の評価
    if (learningTime >= this.settings.learningTimeThreshold) {
      reasons.push(`長時間の学習が続いています（${learningTime}分）`);
      urgency = Math.max(urgency === 'low' ? 1 : urgency === 'medium' ? 2 : urgency === 'high' ? 3 : 4, 2);
      suggestedDuration = Math.max(suggestedDuration, 15); // 長時間学習後の休憩
    }

    // まばたき頻度の評価
    if (blinkRate < 15) { // 1分間に15回未満
      reasons.push('まばたきの頻度が低くなっています');
      urgency = Math.max(urgency === 'low' ? 1 : urgency === 'medium' ? 2 : urgency === 'high' ? 3 : 4, 2);
      suggestedDuration = Math.max(suggestedDuration, 8);
    }

    // 前回の休憩からの時間
    const timeSinceLastBreak = Date.now() - this.lastBreakTime;
    const timeSinceLastBreakMinutes = timeSinceLastBreak / (1000 * 60);
    
    if (timeSinceLastBreakMinutes >= this.settings.breakInterval) {
      reasons.push(`前回の休憩から${Math.floor(timeSinceLastBreakMinutes)}分経過しています`);
      urgency = Math.max(urgency === 'low' ? 1 : urgency === 'medium' ? 2 : urgency === 'high' ? 3 : 4, 1);
    }

    const needed = reasons.length > 0;
    const urgencyLevel = ['low', 'medium', 'high', 'critical'][urgency - 1] as BreakUrgency;

    return {
      needed,
      urgency: urgencyLevel,
      reason: reasons.join('、'),
      suggestedDuration: Math.min(suggestedDuration, 20) // 最大20分
    };
  }

  // 最適な休憩アクティビティを提案
  public suggestBreakActivities(
    urgency: BreakUrgency,
    duration: number,
    userPreferences?: BreakType[]
  ): BreakActivity[] {
    const allActivities = this.getAvailableActivities();
    const preferences = userPreferences || this.settings.preferredActivities;
    
    // 重要度に基づくフィルタリング
    let filteredActivities = allActivities;
    
    if (urgency === 'critical') {
      filteredActivities = allActivities.filter(a => 
        a.type === 'eye_exercise' || a.type === 'breathing'
      );
    } else if (urgency === 'high') {
      filteredActivities = allActivities.filter(a => 
        a.type !== 'walk' && a.type !== 'posture_correction'
      );
    }

    // 時間に基づくフィルタリング
    filteredActivities = filteredActivities.filter(a => a.duration <= duration * 60);

    // ユーザーの好みを優先
    const preferred = filteredActivities.filter(a => preferences.includes(a.type));
    const others = filteredActivities.filter(a => !preferences.includes(a.type));

    // 組み合わせの最適化
    const selected: BreakActivity[] = [];
    let remainingTime = duration * 60;

    // 好みのアクティビティを優先的に追加
    for (const activity of preferred) {
      if (activity.duration <= remainingTime) {
        selected.push(activity);
        remainingTime -= activity.duration;
      }
    }

    // 残り時間で他のアクティビティを追加
    for (const activity of others) {
      if (activity.duration <= remainingTime) {
        selected.push(activity);
        remainingTime -= activity.duration;
      }
    }

    return selected.slice(0, 4); // 最大4つのアクティビティ
  }

  // 利用可能なアクティビティを取得
  public getAvailableActivities(): BreakActivity[] {
    const defaultActivities: BreakActivity[] = [
      {
        id: 'eye_exercise_1',
        type: 'eye_exercise',
        name: '20-20-20ルール',
        description: '20分ごとに20フィート（約6m）先を20秒間見つめる',
        duration: 20,
        instructions: [
          '画面から目を離す',
          '20フィート（約6m）先の物体を見つめる',
          '20秒間集中して見つめる',
          'ゆっくりと目を閉じて開く'
        ],
        benefits: ['目の疲労軽減', '視力保護', '集中力回復'],
        difficulty: 'easy',
        equipment: []
      },
      {
        id: 'eye_exercise_2',
        type: 'eye_exercise',
        name: '眼球運動',
        description: '目を上下左右に動かして目の筋肉をほぐす',
        duration: 60,
        instructions: [
          'まっすぐ前を見る',
          'ゆっくりと上を見る（3秒）',
          'ゆっくりと下を見る（3秒）',
          'ゆっくりと左を見る（3秒）',
          'ゆっくりと右を見る（3秒）',
          '円を描くように目を動かす（時計回り・反時計回り）'
        ],
        benefits: ['目の筋肉の柔軟性向上', '目の疲労軽減', '視力改善'],
        difficulty: 'easy',
        equipment: []
      },
      {
        id: 'stretch_1',
        type: 'stretch',
        name: '首・肩のストレッチ',
        description: '長時間のデスクワークによる首・肩の緊張をほぐす',
        duration: 120,
        instructions: [
          '背筋を伸ばして座る',
          '首をゆっくりと右に傾ける（15秒）',
          '首をゆっくりと左に傾ける（15秒）',
          '首をゆっくりと前に倒す（15秒）',
          '首をゆっくりと後ろに倒す（15秒）',
          '肩を上下に動かす（10回）',
          '肩を前後に回す（10回）'
        ],
        benefits: ['首・肩の緊張緩和', '血行促進', '姿勢改善'],
        difficulty: 'easy',
        equipment: []
      },
      {
        id: 'stretch_2',
        type: 'stretch',
        name: '手首・指のストレッチ',
        description: 'キーボード操作による手首・指の疲労を軽減',
        duration: 90,
        instructions: [
          '手の平を上に向ける',
          '反対の手で指を手の甲側に曲げる（15秒）',
          '手の平を下に向ける',
          '反対の手で指を手の平側に曲げる（15秒）',
          '手首を時計回り・反時計回りに回す（各10回）',
          '指を開いて閉じる（10回）'
        ],
        benefits: ['手首・指の疲労軽減', '血行促進', '関節の柔軟性向上'],
        difficulty: 'easy',
        equipment: []
      },
      {
        id: 'breathing_1',
        type: 'breathing',
        name: '4-7-8呼吸法',
        description: 'リラックス効果のある呼吸法で心身を整える',
        duration: 120,
        instructions: [
          '背筋を伸ばして座る',
          '4秒かけて鼻から息を吸う',
          '7秒間息を止める',
          '8秒かけて口から息を吐く',
          'このサイクルを5回繰り返す'
        ],
        benefits: ['リラックス効果', '集中力向上', 'ストレス軽減'],
        difficulty: 'easy',
        equipment: []
      },
      {
        id: 'breathing_2',
        type: 'breathing',
        name: 'ボックス呼吸法',
        description: '集中力を高めるための呼吸法',
        duration: 90,
        instructions: [
          '背筋を伸ばして座る',
          '4秒かけて息を吸う',
          '4秒間息を止める',
          '4秒かけて息を吐く',
          '4秒間息を止める',
          'このサイクルを5回繰り返す'
        ],
        benefits: ['集中力向上', '心拍数安定', 'リラックス効果'],
        difficulty: 'easy',
        equipment: []
      },
      {
        id: 'walk_1',
        type: 'walk',
        name: '軽い散歩',
        description: '座りっぱなしを避けて血行を促進',
        duration: 300, // 5分
        instructions: [
          '立ち上がって軽く歩く',
          '可能であれば外に出る',
          '自然光を浴びる',
          '深呼吸をしながら歩く'
        ],
        benefits: ['血行促進', '気分転換', '自然光浴'],
        difficulty: 'easy',
        equipment: []
      },
      {
        id: 'hydration_1',
        type: 'hydration',
        name: '水分補給',
        description: '適切な水分補給で集中力を維持',
        duration: 60,
        instructions: [
          'コップ1杯の水を飲む',
          'ゆっくりと飲む',
          '水分補給の時間を楽しむ',
          '必要に応じてトイレに行く'
        ],
        benefits: ['脱水症状予防', '集中力維持', '健康維持'],
        difficulty: 'easy',
        equipment: ['水']
      },
      {
        id: 'posture_correction_1',
        type: 'posture_correction',
        name: '姿勢矯正',
        description: '正しい姿勢で学習効率を向上',
        duration: 90,
        instructions: [
          '背筋を伸ばして座る',
          '肩の力を抜く',
          '顎を引く',
          '足を床にしっかりとつける',
          'この姿勢を1分間維持する'
        ],
        benefits: ['姿勢改善', '疲労軽減', '学習効率向上'],
        difficulty: 'easy',
        equipment: []
      }
    ];

    return [...defaultActivities, ...this.settings.customActivities];
  }

  // 休憩セッションの開始
  public startBreakSession(
    activities: BreakActivity[],
    focusScoreBefore: number,
    eyeStrainBefore: number
  ): string {
    const sessionId = this.generateId();
    
    this.currentSession = {
      id: sessionId,
      startTime: Date.now(),
      duration: activities.reduce((total, activity) => total + activity.duration, 0),
      type: activities[0]?.type || 'custom',
      activities,
      focusScoreBefore,
      eyeStrainBefore,
      effectiveness: 0
    };

    this.isActive = true;
    this.lastBreakTime = Date.now();

    return sessionId;
  }

  // 休憩セッションの終了
  public endBreakSession(
    sessionId: string,
    focusScoreAfter: number,
    eyeStrainAfter: number,
    notes?: string
  ): BreakSession | null {
    if (!this.currentSession || this.currentSession.id !== sessionId) {
      return null;
    }

    this.currentSession.endTime = Date.now();
    this.currentSession.focusScoreAfter = focusScoreAfter;
    this.currentSession.eyeStrainAfter = eyeStrainAfter;
    this.currentSession.notes = notes;

    // 効果の計算
    this.currentSession.effectiveness = this.calculateEffectiveness(
      this.currentSession.focusScoreBefore,
      focusScoreAfter,
      this.currentSession.eyeStrainBefore,
      eyeStrainAfter
    );

    // 履歴に追加
    this.breakSessions.push({ ...this.currentSession });
    this.breakSessions = this.breakSessions.slice(-100); // 最新100件のみ保持

    const completedSession = { ...this.currentSession };
    this.currentSession = null;
    this.isActive = false;

    return completedSession;
  }

  // 休憩効果の計算
  private calculateEffectiveness(
    focusBefore: number,
    focusAfter: number,
    eyeStrainBefore: number,
    eyeStrainAfter: number
  ): number {
    const focusRecovery = Math.max(0, focusAfter - focusBefore);
    const eyeStrainReduction = Math.max(0, eyeStrainBefore - eyeStrainAfter);
    
    // 集中度回復と目の疲労軽減を組み合わせて効果を計算
    const effectiveness = (focusRecovery * 0.6) + (eyeStrainReduction * 0.4);
    
    return Math.min(100, Math.max(0, effectiveness));
  }

  // 休憩効果の分析
  public analyzeBreakEffectiveness(sessionId: string): BreakEffectiveness | null {
    const session = this.breakSessions.find(s => s.id === sessionId);
    if (!session || !session.focusScoreAfter || !session.eyeStrainAfter) {
      return null;
    }

    const focusRecovery = Math.max(0, (session.focusScoreAfter - session.focusScoreBefore) / session.focusScoreBefore * 100);
    const eyeStrainReduction = Math.max(0, (session.eyeStrainBefore - session.eyeStrainAfter) / session.eyeStrainBefore * 100);
    const productivityBoost = focusRecovery * 0.8; // 集中度回復の80%を生産性向上として計算
    const overallEffectiveness = session.effectiveness;

    const recommendations: string[] = [];
    
    if (focusRecovery < 20) {
      recommendations.push('休憩時間を長くすることを検討してください');
    }
    if (eyeStrainReduction < 15) {
      recommendations.push('目の体操をより積極的に行ってください');
    }
    if (overallEffectiveness < 50) {
      recommendations.push('休憩の質を向上させるため、環境を整えてください');
    }

    return {
      focusRecovery,
      eyeStrainReduction,
      productivityBoost,
      overallEffectiveness,
      recommendations
    };
  }

  // 休憩履歴の取得
  public getBreakHistory(): BreakSession[] {
    return [...this.breakSessions];
  }

  // 休憩統計の取得
  public getBreakStats(): {
    totalSessions: number;
    averageEffectiveness: number;
    totalBreakTime: number;
    mostEffectiveActivity: BreakType | null;
    averageFocusRecovery: number;
  } {
    if (this.breakSessions.length === 0) {
      return {
        totalSessions: 0,
        averageEffectiveness: 0,
        totalBreakTime: 0,
        mostEffectiveActivity: null,
        averageFocusRecovery: 0
      };
    }

    const totalSessions = this.breakSessions.length;
    const averageEffectiveness = this.breakSessions.reduce((sum, session) => sum + session.effectiveness, 0) / totalSessions;
    const totalBreakTime = this.breakSessions.reduce((sum, session) => sum + session.duration, 0);

    // 最も効果的なアクティビティ
    const activityEffectiveness: Record<BreakType, number[]> = {} as any;
    this.breakSessions.forEach(session => {
      if (!activityEffectiveness[session.type]) {
        activityEffectiveness[session.type] = [];
      }
      activityEffectiveness[session.type].push(session.effectiveness);
    });

    let mostEffectiveActivity: BreakType | null = null;
    let highestEffectiveness = 0;
    
    Object.entries(activityEffectiveness).forEach(([type, scores]) => {
      const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
      if (average > highestEffectiveness) {
        highestEffectiveness = average;
        mostEffectiveActivity = type as BreakType;
      }
    });

    // 平均集中度回復
    const sessionsWithFocusData = this.breakSessions.filter(s => s.focusScoreAfter !== undefined);
    const averageFocusRecovery = sessionsWithFocusData.length > 0 
      ? sessionsWithFocusData.reduce((sum, session) => {
          const recovery = (session.focusScoreAfter! - session.focusScoreBefore) / session.focusScoreBefore * 100;
          return sum + Math.max(0, recovery);
        }, 0) / sessionsWithFocusData.length
      : 0;

    return {
      totalSessions,
      averageEffectiveness,
      totalBreakTime,
      mostEffectiveActivity,
      averageFocusRecovery
    };
  }

  // 現在のセッション状態
  public getCurrentSession(): BreakSession | null {
    return this.currentSession;
  }

  // サービスの状態
  public isServiceActive(): boolean {
    return this.isActive;
  }

  // ユニークIDの生成
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}

export const smartBreakService = SmartBreakService.getInstance();
export default SmartBreakService;
