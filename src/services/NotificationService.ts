// 通知の種類
export type NotificationType = 
  | 'focus_alert'           // 集中度低下アラート
  | 'break_reminder'        // 休憩リマインダー
  | 'achievement'           // 目標達成通知
  | 'session_end'           // セッション終了リマインダー
  | 'streak_milestone'      // 連続学習マイルストーン
  | 'calibration_reminder'  // キャリブレーションリマインダー
  | 'health_warning'        // 健康警告
  | 'custom';               // カスタム通知

// 通知の重要度
export type NotificationPriority = 'low' | 'medium' | 'high' | 'critical';

// 通知設定
export interface NotificationSettings {
  enabled: boolean;
  sound: boolean;
  desktop: boolean;
  browser: boolean;
  focusAlerts: {
    enabled: boolean;
    threshold: number;      // 集中度の閾値（%）
    cooldown: number;       // 通知のクールダウン時間（分）
    message: string;        // カスタムメッセージ
  };
  breakReminders: {
    enabled: boolean;
    interval: number;       // 休憩の間隔（分）
    duration: number;       // 推奨休憩時間（分）
    message: string;        // カスタムメッセージ
  };
  achievements: {
    enabled: boolean;
    milestones: number[];   // 達成マイルストーン
    rewards: string[];      // 報酬メッセージ
  };
  sessionEnd: {
    enabled: boolean;
    maxDuration: number;    // 最大セッション時間（分）
    warningThreshold: number; // 警告の閾値（分）
  };
  streaks: {
    enabled: boolean;
    milestones: number[];   // 連続日数のマイルストーン
  };
}

// 通知データ
export interface NotificationData {
  id: string;
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  actionUrl?: string;
  actionText?: string;
  metadata?: Record<string, any>;
}

// 通知イベント
export interface NotificationEvent {
  type: NotificationType;
  data: any;
  timestamp: number;
}

class NotificationService {
  private static instance: NotificationService;
  private settings: NotificationSettings;
  private notifications: NotificationData[] = [];
  private eventListeners: Map<NotificationType, Function[]> = new Map();
  private lastFocusAlert: number = 0;
  private lastBreakReminder: number = 0;
  private breakTimer: NodeJS.Timeout | null = null;
  private sessionStartTime: number = 0;
  private sessionTimer: NodeJS.Timeout | null = null;
  private isInitialized: boolean = false;

  private constructor() {
    this.settings = this.getDefaultSettings();
    this.loadSettings();
    this.requestPermission();
  }

  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  // デフォルト設定
  private getDefaultSettings(): NotificationSettings {
    return {
      enabled: true,
      sound: true,
      desktop: true,
      browser: true,
      focusAlerts: {
        enabled: true,
        threshold: 60,       // 60%以下でアラート
        cooldown: 5,         // 5分間隔
        message: '集中度が低下しています。深呼吸をしてリフレッシュしましょう。'
      },
      breakReminders: {
        enabled: true,
        interval: 45,        // 45分ごと
        duration: 5,         // 5分休憩
        message: '休憩時間です。目を休ませて、軽いストレッチをしましょう。'
      },
      achievements: {
        enabled: true,
        milestones: [25, 50, 100, 200, 500], // セッション数のマイルストーン
        rewards: [
          '初回セッション完了！🎉',
          '50セッション達成！🌟',
          '100セッション達成！🏆',
          '200セッション達成！👑',
          '500セッション達成！💎'
        ]
      },
      sessionEnd: {
        enabled: true,
        maxDuration: 120,    // 最大2時間
        warningThreshold: 90 // 90分で警告
      },
      streaks: {
        enabled: true,
        milestones: [3, 7, 14, 30, 100] // 連続日数のマイルストーン
      }
    };
  }

  // 設定の読み込み
  private loadSettings(): void {
    if (typeof window === 'undefined') return;
    
    try {
      const saved = localStorage.getItem('sekisui_notification_settings');
      if (saved) {
        this.settings = { ...this.settings, ...JSON.parse(saved) };
      }
    } catch (error) {
      console.error('Failed to load notification settings:', error);
    }
  }

  // 設定の保存
  public saveSettings(settings: Partial<NotificationSettings>): void {
    this.settings = { ...this.settings, ...settings };
    
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('sekisui_notification_settings', JSON.stringify(this.settings));
      } catch (error) {
        console.error('Failed to save notification settings:', error);
      }
    }
  }

  // 設定の取得
  public getSettings(): NotificationSettings {
    return { ...this.settings };
  }

  // 通知権限の要求
  private async requestPermission(): Promise<void> {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    
    if (Notification.permission === 'default') {
      try {
        const permission = await Notification.requestPermission();
        console.log('Notification permission:', permission);
      } catch (error) {
        console.error('Failed to request notification permission:', error);
      }
    }
    
    this.isInitialized = true;
  }

  // 通知の作成
  public createNotification(
    type: NotificationType,
    title: string,
    message: string,
    priority: NotificationPriority = 'medium',
    metadata?: Record<string, any>
  ): string {
    const id = this.generateId();
    const notification: NotificationData = {
      id,
      type,
      priority,
      title,
      message,
      timestamp: Date.now(),
      read: false,
      metadata
    };

    this.notifications.unshift(notification);
    this.notifications = this.notifications.slice(0, 100); // 最新100件のみ保持

    // 通知の送信
    this.sendNotification(notification);

    // イベントリスナーの呼び出し
    this.triggerEventListeners(type, notification);

    return id;
  }

  // 通知の送信
  private sendNotification(notification: NotificationData): void {
    if (!this.settings.enabled) return;

    // ブラウザ通知
    if (this.settings.browser && this.isInitialized && Notification.permission === 'granted') {
      try {
        const browserNotification = new Notification(notification.title, {
          body: notification.message,
          icon: '/favicon.ico',
          badge: '/favicon.ico',
          tag: notification.id,
          requireInteraction: notification.priority === 'critical',
          silent: !this.settings.sound
        });

        // 通知のクリックイベント
        browserNotification.onclick = () => {
          window.focus();
          this.markAsRead(notification.id);
          browserNotification.close();
        };

        // 自動クローズ（重要度が低い場合）
        if (notification.priority !== 'critical') {
          setTimeout(() => {
            browserNotification.close();
          }, 5000);
        }
      } catch (error) {
        console.error('Failed to send browser notification:', error);
      }
    }

    // デスクトップ通知（Electron等）
    if (this.settings.desktop && typeof window !== 'undefined' && (window as any).electronAPI) {
      try {
        (window as any).electronAPI.sendNotification(notification);
      } catch (error) {
        console.error('Failed to send desktop notification:', error);
      }
    }

    // サウンド通知
    if (this.settings.sound) {
      this.playNotificationSound(notification.priority);
    }
  }

  // 通知音の再生（CSP完全対応）
  private playNotificationSound(priority: NotificationPriority): void {
    // 設定で通知音が無効化されている場合は何もしない
    if (!this.settings.sound) {
      return;
    }
    
    // CSPエラーを避けるため、通知音を無効化
    // 必要に応じて、この行をコメントアウトして有効化できます
    return;
    
    /*
    try {
      // CSP安全な方法：最もシンプルな実装
      if (typeof window !== 'undefined' && 'AudioContext' in window) {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        
        // シンプルなビープ音の生成
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // 重要度に応じた周波数
        let frequency = 400;
        switch (priority) {
          case 'critical': frequency = 800; break;
          case 'high': frequency = 600; break;
          case 'medium': frequency = 400; break;
          case 'low': frequency = 200; break;
        }
        
        // 直接プロパティを設定（CSP安全）
        oscillator.frequency.value = frequency;
        gainNode.gain.value = 0.03; // 音量をさらに下げる
        
        const now = audioContext.currentTime;
        oscillator.start(now);
        oscillator.stop(now + 0.1);
        
      }
    } catch (error) {
      console.error('Failed to play notification sound:', error);
      // 音声再生に失敗しても通知は続行
    }
    */
  }

  // 集中度アラート
  public checkFocusAlert(focusScore: number): void {
    if (!this.settings.focusAlerts.enabled) return;
    
    const now = Date.now();
    const cooldownMs = this.settings.focusAlerts.cooldown * 60 * 1000;
    
    if (focusScore <= this.settings.focusAlerts.threshold && 
        now - this.lastFocusAlert > cooldownMs) {
      
      this.createNotification(
        'focus_alert',
        '集中度低下アラート',
        this.settings.focusAlerts.message,
        'high',
        { focusScore, timestamp: now }
      );
      
      this.lastFocusAlert = now;
    }
  }

  // 休憩リマインダーの開始
  public startBreakReminders(): void {
    if (!this.settings.breakReminders.enabled) return;
    
    this.sessionStartTime = Date.now();
    this.scheduleBreakReminder();
  }

  // 休憩リマインダーの停止
  public stopBreakReminders(): void {
    if (this.breakTimer) {
      clearTimeout(this.breakTimer);
      this.breakTimer = null;
    }
    if (this.sessionTimer) {
      clearTimeout(this.sessionTimer);
      this.sessionTimer = null;
    }
  }

  // 休憩リマインダーのスケジュール
  private scheduleBreakReminder(): void {
    if (!this.settings.breakReminders.enabled) return;
    
    const intervalMs = this.settings.breakReminders.interval * 60 * 1000;
    
    this.breakTimer = setTimeout(() => {
      this.createNotification(
        'break_reminder',
        '休憩時間です',
        this.settings.breakReminders.message,
        'medium',
        { 
          sessionDuration: Date.now() - this.sessionStartTime,
          recommendedBreak: this.settings.breakReminders.duration
        }
      );
      
      this.lastBreakReminder = Date.now();
      this.scheduleBreakReminder(); // 次の休憩をスケジュール
    }, intervalMs);
  }

  // セッション終了リマインダー
  public checkSessionDuration(currentDuration: number): void {
    if (!this.settings.sessionEnd.enabled) return;
    
    const durationMinutes = Math.floor(currentDuration / 60 / 1000);
    
    // 警告閾値のチェック
    if (durationMinutes >= this.settings.sessionEnd.warningThreshold && 
        durationMinutes < this.settings.sessionEnd.maxDuration) {
      
      this.createNotification(
        'session_end',
        '長時間学習の警告',
        `セッションが${durationMinutes}分続いています。適度な休憩を取りましょう。`,
        'medium',
        { duration: currentDuration, durationMinutes }
      );
    }
    
    // 最大時間のチェック
    if (durationMinutes >= this.settings.sessionEnd.maxDuration) {
      this.createNotification(
        'session_end',
        'セッション終了の推奨',
        `セッションが${durationMinutes}分続いています。健康のため、セッションを終了することをお勧めします。`,
        'high',
        { duration: currentDuration, durationMinutes }
      );
    }
  }

  // 目標達成通知
  public checkAchievement(sessionCount: number): void {
    if (!this.settings.achievements.enabled) return;
    
    const milestone = this.settings.achievements.milestones.find(m => m === sessionCount);
    if (milestone) {
      const index = this.settings.achievements.milestones.indexOf(milestone);
      const reward = this.settings.achievements.rewards[index] || 'おめでとうございます！';
      
      this.createNotification(
        'achievement',
        '目標達成！',
        reward,
        'high',
        { sessionCount, milestone }
      );
    }
  }

  // 連続学習マイルストーン
  public checkStreakMilestone(streakDays: number): void {
    if (!this.settings.streaks.enabled) return;
    
    const milestone = this.settings.streaks.milestones.find(m => m === streakDays);
    if (milestone) {
      this.createNotification(
        'streak_milestone',
        '連続学習記録！',
        `${streakDays}日連続で学習を継続しています！素晴らしい継続力です！🎉`,
        'medium',
        { streakDays, milestone }
      );
    }
  }

  // キャリブレーションリマインダー
  public checkCalibrationReminder(lastCalibration: number, daysThreshold: number = 7): void {
    const now = Date.now();
    const daysSinceCalibration = (now - lastCalibration) / (1000 * 60 * 60 * 24);
    
    if (daysSinceCalibration >= daysThreshold) {
      this.createNotification(
        'calibration_reminder',
        'キャリブレーションの推奨',
        '視線追跡の精度を向上させるため、キャリブレーションを実行することをお勧めします。',
        'low',
        { daysSinceCalibration: Math.floor(daysSinceCalibration) }
      );
    }
  }

  // 健康警告
  public checkHealthWarning(sessionDuration: number, blinkRate: number, eyeStrain: number): void {
    const durationHours = sessionDuration / (1000 * 60 * 60);
    
    // 長時間使用の警告
    if (durationHours >= 2) {
      this.createNotification(
        'health_warning',
        '健康への配慮',
        '長時間の画面使用が続いています。目を休ませて、適度な運動を取り入れましょう。',
        'high',
        { durationHours, blinkRate, eyeStrain }
      );
    }
    
    // まばたき頻度の警告
    if (blinkRate < 15) { // 1分間に15回未満
      this.createNotification(
        'health_warning',
        '目の疲労警告',
        'まばたきの頻度が低くなっています。意識的にまばたきをして、目を潤しましょう。',
        'medium',
        { blinkRate, durationHours }
      );
    }
  }

  // 通知の既読マーク
  public markAsRead(id: string): void {
    const notification = this.notifications.find(n => n.id === id);
    if (notification) {
      notification.read = true;
    }
  }

  // 通知の削除
  public deleteNotification(id: string): void {
    this.notifications = this.notifications.filter(n => n.id !== id);
  }

  // 全通知の取得
  public getNotifications(): NotificationData[] {
    return [...this.notifications];
  }

  // 未読通知の取得
  public getUnreadNotifications(): NotificationData[] {
    return this.notifications.filter(n => !n.read);
  }

  // 未読通知の数を取得
  public getUnreadCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }

  // 通知のクリア
  public clearNotifications(): void {
    this.notifications = [];
  }

  // イベントリスナーの追加
  public addEventListener(type: NotificationType, callback: Function): void {
    if (!this.eventListeners.has(type)) {
      this.eventListeners.set(type, []);
    }
    this.eventListeners.get(type)!.push(callback);
  }

  // イベントリスナーの削除
  public removeEventListener(type: NotificationType, callback: Function): void {
    const listeners = this.eventListeners.get(type);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  // イベントリスナーの呼び出し
  private triggerEventListeners(type: NotificationType, data: NotificationData): void {
    const listeners = this.eventListeners.get(type);
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Error in notification event listener:', error);
        }
      });
    }
  }

  // 通知のテスト
  public testNotification(type: NotificationType = 'custom'): void {
    this.createNotification(
      type,
      'テスト通知',
      'これはテスト通知です。通知システムが正常に動作しています。',
      'low',
      { test: true, timestamp: Date.now() }
    );
  }

  // 通知の統計
  public getNotificationStats(): {
    total: number;
    unread: number;
    byType: Record<NotificationType, number>;
    byPriority: Record<NotificationPriority, number>;
  } {
    const byType: Record<NotificationType, number> = {} as any;
    const byPriority: Record<NotificationPriority, number> = {} as any;
    
    this.notifications.forEach(notification => {
      byType[notification.type] = (byType[notification.type] || 0) + 1;
      byPriority[notification.priority] = (byPriority[notification.priority] || 0) + 1;
    });
    
    return {
      total: this.notifications.length,
      unread: this.getUnreadCount(),
      byType,
      byPriority
    };
  }

  // ユニークIDの生成
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // サービスの初期化
  public async initialize(): Promise<void> {
    await this.requestPermission();
    this.isInitialized = true;
    console.log('NotificationService initialized');
  }

  // サービスの状態確認
  public isServiceReady(): boolean {
    return this.isInitialized && this.settings.enabled;
  }
}

export const notificationService = NotificationService.getInstance();
export default NotificationService;
