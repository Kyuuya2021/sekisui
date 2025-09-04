import { EyeTrackingResult } from './EyeTrackingService';

// データ型定義
export interface GazeDataPoint {
  x: number;
  y: number;
  timestamp: number;
  intensity: number;
  pupilSize: number;
  eyeOpenness: number;
}

export interface LearningSession {
  id: string;
  startTime: number;
  endTime: number;
  duration: number; // 分
  focusScore: number;
  gazeAccuracy: number;
  calibrationQuality: number;
  totalGazePoints: number;
  averagePupilSize: number;
  blinkCount: number;
  saccadeCount: number;
  environment: string;
  mood: 'excellent' | 'good' | 'neutral' | 'poor';
  tasks: string[];
  notes?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SessionSummary {
  totalSessions: number;
  totalDuration: number;
  averageFocusScore: number;
  bestFocusScore: number;
  totalGazePoints: number;
  averageGazeAccuracy: number;
  streakDays: number;
  lastSessionDate: string;
}

export interface DataExport {
  sessions: LearningSession[];
  gazeData: GazeDataPoint[];
  exportDate: string;
  version: string;
}

class DataPersistenceService {
  private static instance: DataPersistenceService;
  private readonly STORAGE_KEYS = {
    SESSIONS: 'sekisui_sessions',
    GAZE_DATA: 'sekisui_gaze_data',
    SETTINGS: 'sekisui_settings',
    CALIBRATION: 'sekisui_calibration'
  };

  private constructor() {
    this.initializeStorage();
  }

  public static getInstance(): DataPersistenceService {
    if (!DataPersistenceService.instance) {
      DataPersistenceService.instance = new DataPersistenceService();
    }
    return DataPersistenceService.instance;
  }

  // ストレージの初期化
  private initializeStorage(): void {
    if (typeof window === 'undefined') return;

    // 既存データの移行（必要に応じて）
    this.migrateOldData();
    
    // デフォルト設定の初期化
    if (!this.getSettings()) {
      this.saveSettings({
        dataRetentionDays: 90,
        autoExport: false,
        exportFormat: 'json',
        maxGazeDataPoints: 10000,
        enableAnalytics: true
      });
    }
  }

  // 古いデータの移行
  private migrateOldData(): void {
    // 必要に応じて古いデータ形式から新しい形式への移行ロジック
    console.log('Checking for data migration...');
  }

  // セッションの保存
  public saveSession(session: Omit<LearningSession, 'id' | 'createdAt' | 'updatedAt'>): string {
    const id = this.generateId();
    const now = new Date().toISOString();
    
    const fullSession: LearningSession = {
      ...session,
      id,
      createdAt: now,
      updatedAt: now
    };

    const sessions = this.getSessions();
    sessions.push(fullSession);
    
    // 古いセッションの削除（設定に基づいて）
    this.cleanupOldSessions();
    
    this.saveToStorage(this.STORAGE_KEYS.SESSIONS, sessions);
    
    console.log(`Session saved: ${id}`, fullSession);
    return id;
  }

  // セッションの更新
  public updateSession(id: string, updates: Partial<LearningSession>): boolean {
    const sessions = this.getSessions();
    const index = sessions.findIndex(s => s.id === id);
    
    if (index === -1) return false;
    
    sessions[index] = {
      ...sessions[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    this.saveToStorage(this.STORAGE_KEYS.SESSIONS, sessions);
    console.log(`Session updated: ${id}`);
    return true;
  }

  // セッションの削除
  public deleteSession(id: string): boolean {
    const sessions = this.getSessions();
    const filteredSessions = sessions.filter(s => s.id !== id);
    
    if (filteredSessions.length === sessions.length) return false;
    
    this.saveToStorage(this.STORAGE_KEYS.SESSIONS, filteredSessions);
    console.log(`Session deleted: ${id}`);
    return true;
  }

  // セッションの取得
  public getSessions(): LearningSession[] {
    return this.getFromStorage(this.STORAGE_KEYS.SESSIONS, []);
  }

  // 特定のセッションを取得
  public getSession(id: string): LearningSession | null {
    const sessions = this.getSessions();
    return sessions.find(s => s.id === id) || null;
  }

  // 期間でセッションをフィルタリング
  public getSessionsByDateRange(startDate: Date, endDate: Date): LearningSession[] {
    const sessions = this.getSessions();
    return sessions.filter(session => {
      const sessionDate = new Date(session.startTime);
      return sessionDate >= startDate && sessionDate <= endDate;
    });
  }

  // 視線データの保存
  public saveGazeData(sessionId: string, gazeData: GazeDataPoint[]): void {
    const existingData = this.getGazeData();
    const sessionData = existingData[sessionId] || [];
    
    // 新しいデータを追加
    const updatedData = [...sessionData, ...gazeData];
    
    // データポイント数の制限
    const maxPoints = this.getSettings()?.maxGazeDataPoints || 10000;
    if (updatedData.length > maxPoints) {
      updatedData.splice(0, updatedData.length - maxPoints);
    }
    
    existingData[sessionId] = updatedData;
    this.saveToStorage(this.STORAGE_KEYS.GAZE_DATA, existingData);
    
    console.log(`Gaze data saved for session: ${sessionId}`, updatedData.length);
  }

  // 視線データの取得
  public getGazeData(): Record<string, GazeDataPoint[]> {
    return this.getFromStorage(this.STORAGE_KEYS.GAZE_DATA, {});
  }

  // 特定セッションの視線データを取得
  public getGazeDataForSession(sessionId: string): GazeDataPoint[] {
    const allData = this.getGazeData();
    return allData[sessionId] || [];
  }

  // セッションサマリーの取得
  public getSessionSummary(): SessionSummary {
    const sessions = this.getSessions();
    
    if (sessions.length === 0) {
      return {
        totalSessions: 0,
        totalDuration: 0,
        averageFocusScore: 0,
        bestFocusScore: 0,
        totalGazePoints: 0,
        averageGazeAccuracy: 0,
        streakDays: 0,
        lastSessionDate: ''
      };
    }

    const totalDuration = sessions.reduce((sum, s) => sum + s.duration, 0);
    const totalFocusScore = sessions.reduce((sum, s) => sum + s.focusScore, 0);
    const totalGazeAccuracy = sessions.reduce((sum, s) => sum + s.gazeAccuracy, 0);
    const totalGazePoints = sessions.reduce((sum, s) => sum + s.totalGazePoints, 0);
    
    // 連続日数の計算
    const streakDays = this.calculateStreakDays(sessions);
    
    return {
      totalSessions: sessions.length,
      totalDuration,
      averageFocusScore: Math.round((totalFocusScore / sessions.length) * 100) / 100,
      bestFocusScore: Math.max(...sessions.map(s => s.focusScore)),
      totalGazePoints,
      averageGazeAccuracy: Math.round((totalGazeAccuracy / sessions.length) * 100) / 100,
      streakDays,
      lastSessionDate: new Date(Math.max(...sessions.map(s => s.startTime))).toISOString()
    };
  }

  // 連続日数の計算
  private calculateStreakDays(sessions: LearningSession[]): number {
    if (sessions.length === 0) return 0;
    
    const sortedSessions = sessions
      .sort((a, b) => b.startTime - a.startTime)
      .map(s => new Date(s.startTime).toDateString());
    
    let streak = 1;
    let currentDate = new Date();
    
    for (let i = 1; i < sortedSessions.length; i++) {
      const prevDate = new Date(sortedSessions[i - 1]);
      const currDate = new Date(sortedSessions[i]);
      
      const diffTime = prevDate.getTime() - currDate.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  }

  // 設定の保存
  public saveSettings(settings: any): void {
    this.saveToStorage(this.STORAGE_KEYS.SETTINGS, settings);
  }

  // 設定の取得
  public getSettings(): any {
    return this.getFromStorage(this.STORAGE_KEYS.SETTINGS, null);
  }

  // データのエクスポート
  public exportData(format: 'json' | 'csv' = 'json'): DataExport | string {
    const sessions = this.getSessions();
    const gazeData = this.getGazeData();
    
    const exportData: DataExport = {
      sessions,
      gazeData: Object.values(gazeData).flat(),
      exportDate: new Date().toISOString(),
      version: '1.0.0'
    };
    
    if (format === 'json') {
      return exportData;
    } else {
      return this.convertToCSV(exportData);
    }
  }

  // CSV形式への変換
  private convertToCSV(data: DataExport): string {
    const headers = ['Session ID', 'Start Time', 'Duration', 'Focus Score', 'Gaze Accuracy', 'Environment', 'Mood'];
    const rows = data.sessions.map(session => [
      session.id,
      new Date(session.startTime).toISOString(),
      session.duration,
      session.focusScore,
      session.gazeAccuracy,
      session.environment,
      session.mood
    ]);
    
    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
    
    return csvContent;
  }

  // データのインポート
  public importData(data: DataExport): boolean {
    try {
      // 既存データとの競合チェック
      const existingSessions = this.getSessions();
      const existingIds = new Set(existingSessions.map(s => s.id));
      
      const newSessions = data.sessions.filter(s => !existingIds.has(s.id));
      
      if (newSessions.length > 0) {
        const allSessions = [...existingSessions, ...newSessions];
        this.saveToStorage(this.STORAGE_KEYS.SESSIONS, allSessions);
      }
      
      // 視線データのインポート
      const existingGazeData = this.getGazeData();
      const newGazeData = { ...existingGazeData };
      
      data.sessions.forEach(session => {
        if (data.gazeData.length > 0) {
          newGazeData[session.id] = data.gazeData.filter(g => 
            g.timestamp >= session.startTime && g.timestamp <= session.endTime
          );
        }
      });
      
      this.saveToStorage(this.STORAGE_KEYS.GAZE_DATA, newGazeData);
      
      console.log(`Data imported: ${newSessions.length} sessions`);
      return true;
    } catch (error) {
      console.error('Data import failed:', error);
      return false;
    }
  }

  // データのクリーンアップ
  public cleanupData(): void {
    const settings = this.getSettings();
    const retentionDays = settings?.dataRetentionDays || 90;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);
    
    const sessions = this.getSessions();
    const validSessions = sessions.filter(s => s.startTime >= cutoffDate.getTime());
    
    if (validSessions.length < sessions.length) {
      this.saveToStorage(this.STORAGE_KEYS.SESSIONS, validSessions);
      
      // 関連する視線データも削除
      const gazeData = this.getGazeData();
      const validGazeData: Record<string, GazeDataPoint[]> = {};
      
      validSessions.forEach(session => {
        if (gazeData[session.id]) {
          validGazeData[session.id] = gazeData[session.id];
        }
      });
      
      this.saveToStorage(this.STORAGE_KEYS.GAZE_DATA, validGazeData);
      
      console.log(`Data cleanup completed: ${sessions.length - validSessions.length} old sessions removed`);
    }
  }

  // 古いセッションのクリーンアップ
  private cleanupOldSessions(): void {
    const settings = this.getSettings();
    const retentionDays = settings?.dataRetentionDays || 90;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);
    
    const sessions = this.getSessions();
    const validSessions = sessions.filter(s => s.startTime >= cutoffDate.getTime());
    
    if (validSessions.length < sessions.length) {
      this.saveToStorage(this.STORAGE_KEYS.SESSIONS, validSessions);
      console.log(`Cleaned up ${sessions.length - validSessions.length} old sessions`);
    }
  }

  // ストレージへの保存
  private saveToStorage(key: string, data: any): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error(`Failed to save to storage (${key}):`, error);
      
      // ストレージ容量不足の場合、古いデータを削除して再試行
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        this.handleStorageQuotaExceeded();
        try {
          localStorage.setItem(key, JSON.stringify(data));
        } catch (retryError) {
          console.error(`Retry failed for storage (${key}):`, retryError);
        }
      }
    }
  }

  // ストレージからの取得
  private getFromStorage<T>(key: string, defaultValue: T): T {
    if (typeof window === 'undefined') return defaultValue;
    
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error(`Failed to read from storage (${key}):`, error);
      return defaultValue;
    }
  }

  // ストレージ容量不足の処理
  private handleStorageQuotaExceeded(): void {
    console.warn('Storage quota exceeded, cleaning up old data...');
    
    // 最も古いセッションを削除
    const sessions = this.getSessions();
    if (sessions.length > 10) {
      const sortedSessions = sessions.sort((a, b) => a.startTime - b.startTime);
      const sessionsToKeep = sortedSessions.slice(-10);
      this.saveToStorage(this.STORAGE_KEYS.SESSIONS, sessionsToKeep);
      
      // 関連する視線データも削除
      const gazeData = this.getGazeData();
      const validGazeData: Record<string, GazeDataPoint[]> = {};
      
      sessionsToKeep.forEach(session => {
        if (gazeData[session.id]) {
          validGazeData[session.id] = gazeData[session.id];
        }
      });
      
      this.saveToStorage(this.STORAGE_KEYS.GAZE_DATA, validGazeData);
    }
  }

  // ユニークIDの生成
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // ストレージの状態確認
  public getStorageInfo(): { used: number; available: number; total: number } {
    if (typeof window === 'undefined') {
      return { used: 0, available: 0, total: 0 };
    }
    
    try {
      let used = 0;
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          used += localStorage[key].length + key.length;
        }
      }
      
      // 概算値（実際のブラウザでは正確な値は取得困難）
      const total = 5 * 1024 * 1024; // 5MB
      const available = total - used;
      
      return { used, available, total };
    } catch (error) {
      console.error('Failed to get storage info:', error);
      return { used: 0, available: 0, total: 0 };
    }
  }

  // データの完全削除
  public clearAllData(): void {
    if (typeof window === 'undefined') return;
    
    try {
      Object.values(this.STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
      console.log('All data cleared');
    } catch (error) {
      console.error('Failed to clear data:', error);
    }
  }
}

export const dataPersistenceService = DataPersistenceService.getInstance();
export default DataPersistenceService;
