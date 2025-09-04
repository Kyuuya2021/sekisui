import React, { useState, useEffect } from 'react';
import { Bell, BellOff, Settings, Save, TestTube, Volume2, VolumeX, Monitor, Smartphone, AlertTriangle, Clock, Target, Trophy, Heart, Eye } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { notificationService, NotificationSettings as NotificationSettingsType, NotificationType } from '../services/NotificationService';

interface NotificationSettingsProps {
  isActive: boolean;
}

const NotificationSettings: React.FC<NotificationSettingsProps> = ({ isActive }) => {
  const { t } = useLanguage();
  const [settings, setSettings] = useState<NotificationSettingsType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);
  const [showTestNotification, setShowTestNotification] = useState(false);

  // 設定の読み込み
  useEffect(() => {
    if (isActive) {
      loadSettings();
    }
  }, [isActive]);

  const loadSettings = () => {
    const currentSettings = notificationService.getSettings();
    setSettings(currentSettings);
    setIsLoading(false);
  };

  // 設定の更新
  const updateSettings = (updates: Partial<NotificationSettingsType>) => {
    if (!settings) return;
    
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    setHasChanges(true);
  };

  // 設定の保存
  const saveSettings = () => {
    if (!settings) return;
    
    notificationService.saveSettings(settings);
    setHasChanges(false);
    
    // 成功メッセージ
    notificationService.createNotification(
      'custom',
      '設定保存完了',
      '通知設定が正常に保存されました。',
      'low'
    );
  };

  // 設定のリセット
  const resetSettings = () => {
    if (confirm('設定をデフォルトに戻しますか？')) {
      const defaultSettings = notificationService.getSettings();
      setSettings(defaultSettings);
      setHasChanges(true);
    }
  };

  // 通知のテスト
  const testNotification = (type: NotificationType) => {
    switch (type) {
      case 'focus_alert':
        notificationService.createNotification(
          'focus_alert',
          '集中度低下アラート',
          'これは集中度低下アラートのテストです。',
          'high'
        );
        break;
      case 'break_reminder':
        notificationService.createNotification(
          'break_reminder',
          '休憩時間です',
          'これは休憩リマインダーのテストです。',
          'medium'
        );
        break;
      case 'achievement':
        notificationService.createNotification(
          'achievement',
          '目標達成！',
          'これは目標達成通知のテストです。🎉',
          'high'
        );
        break;
      default:
        notificationService.testNotification(type);
    }
  };

  // 通知権限の確認
  const checkPermission = () => {
    if ('Notification' in window) {
      switch (Notification.permission) {
        case 'granted':
          return { status: 'granted', text: '許可済み', color: 'text-emerald-400' };
        case 'denied':
          return { status: 'denied', text: '拒否済み', color: 'text-red-400' };
        case 'default':
          return { status: 'default', text: '未設定', color: 'text-yellow-400' };
        default:
          return { status: 'unknown', text: '不明', color: 'text-gray-400' };
      }
    }
    return { status: 'unsupported', text: 'サポートされていません', color: 'text-gray-400' };
  };

  // 権限の要求
  const requestPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      try {
        const permission = await Notification.requestPermission();
        console.log('Notification permission:', permission);
        loadSettings(); // 設定を再読み込み
      } catch (error) {
        console.error('Failed to request notification permission:', error);
      }
    }
  };

  if (!isActive) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <div className="text-center text-gray-400">
          <Bell size={48} className="mx-auto mb-4 opacity-50" />
          <p>通知設定が無効です</p>
        </div>
      </div>
    );
  }

  if (isLoading || !settings) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <div className="text-center text-gray-400">
          <Settings size={48} className="mx-auto mb-4 animate-spin" />
          <p>設定を読み込み中...</p>
        </div>
      </div>
    );
  }

  const permissionInfo = checkPermission();

  return (
    <div className="space-y-6">
      {/* ヘッダー */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Bell size={24} className="text-blue-400" />
            <h2 className="text-xl font-bold text-white tracking-wide">通知設定</h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowTestNotification(!showTestNotification)}
              className="flex items-center gap-2 px-4 py-2 bg-purple-500/20 border border-purple-500/30 rounded-lg text-purple-400 hover:bg-purple-500/30 transition-colors"
            >
              <TestTube size={16} />
              テスト通知
            </button>
            <button
              onClick={resetSettings}
              className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              リセット
            </button>
            <button
              onClick={saveSettings}
              disabled={!hasChanges}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Save size={16} />
              保存
            </button>
          </div>
        </div>

        <p className="text-gray-400 tracking-wide">
          集中度アラート、休憩リマインダー、目標達成通知などの設定をカスタマイズできます。
        </p>
      </div>

      {/* 通知権限 */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <AlertTriangle size={20} className="text-yellow-400" />
          通知権限
        </h3>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className={`text-sm font-medium ${permissionInfo.color}`}>
              {permissionInfo.text}
            </span>
            {permissionInfo.status === 'default' && (
              <span className="text-xs text-gray-400">通知を有効にするには権限が必要です</span>
            )}
          </div>
          
          {permissionInfo.status === 'default' && (
            <button
              onClick={requestPermission}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              権限を要求
            </button>
          )}
        </div>
      </div>

      {/* 基本設定 */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Settings size={20} className="text-blue-400" />
          基本設定
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 通知の有効/無効 */}
          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enabled}
                onChange={(e) => updateSettings({ enabled: e.target.checked })}
                className="w-4 h-4 text-blue-500 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 focus:ring-2"
              />
              <span className="text-white font-medium">通知を有効にする</span>
            </label>
            
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.sound}
                onChange={(e) => updateSettings({ sound: e.target.checked })}
                className="w-4 h-4 text-blue-500 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 focus:ring-2"
              />
              <span className="text-white font-medium">サウンド通知</span>
              {settings.sound ? <Volume2 size={16} className="text-green-400" /> : <VolumeX size={16} className="text-red-400" />}
            </label>
          </div>
          
          {/* 通知方法 */}
          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.browser}
                onChange={(e) => updateSettings({ browser: e.target.checked })}
                className="w-4 h-4 text-blue-500 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 focus:ring-2"
              />
              <span className="text-white font-medium">ブラウザ通知</span>
              <Monitor size={16} className="text-blue-400" />
            </label>
            
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.desktop}
                onChange={(e) => updateSettings({ desktop: e.target.checked })}
                className="w-4 h-4 text-blue-500 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 focus:ring-2"
              />
              <span className="text-white font-medium">デスクトップ通知</span>
              <Smartphone size={16} className="text-purple-400" />
            </label>
          </div>
        </div>
      </div>

      {/* 集中度アラート設定 */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Target size={20} className="text-red-400" />
          集中度アラート
        </h3>
        
        <div className="space-y-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.focusAlerts.enabled}
              onChange={(e) => updateSettings({
                focusAlerts: { ...settings.focusAlerts, enabled: e.target.checked }
              })}
              className="w-4 h-4 text-blue-500 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 focus:ring-2"
            />
            <span className="text-white font-medium">集中度低下アラートを有効にする</span>
          </label>
          
          {settings.focusAlerts.enabled && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-7">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  集中度の閾値 (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={settings.focusAlerts.threshold}
                  onChange={(e) => updateSettings({
                    focusAlerts: { ...settings.focusAlerts, threshold: parseInt(e.target.value) || 60 }
                  })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
                <p className="text-xs text-gray-400 mt-1">
                  {settings.focusAlerts.threshold}%以下でアラートが発動します
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  クールダウン時間 (分)
                </label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={settings.focusAlerts.cooldown}
                  onChange={(e) => updateSettings({
                    focusAlerts: { ...settings.focusAlerts, cooldown: parseInt(e.target.value) || 5 }
                  })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
                <p className="text-xs text-gray-400 mt-1">
                  連続通知を防ぐ間隔です
                </p>
              </div>
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              カスタムメッセージ
            </label>
            <textarea
              value={settings.focusAlerts.message}
              onChange={(e) => updateSettings({
                focusAlerts: { ...settings.focusAlerts, message: e.target.value }
              })}
              rows={2}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              placeholder="集中度が低下した際に表示されるメッセージ"
            />
          </div>
        </div>
      </div>

      {/* 休憩リマインダー設定 */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Clock size={20} className="text-yellow-400" />
          休憩リマインダー
        </h3>
        
        <div className="space-y-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.breakReminders.enabled}
              onChange={(e) => updateSettings({
                breakReminders: { ...settings.breakReminders, enabled: e.target.checked }
              })}
              className="w-4 h-4 text-blue-500 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 focus:ring-2"
            />
            <span className="text-white font-medium">休憩リマインダーを有効にする</span>
          </label>
          
          {settings.breakReminders.enabled && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-7">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  休憩の間隔 (分)
                </label>
                <input
                  type="number"
                  min="15"
                  max="120"
                  value={settings.breakReminders.interval}
                  onChange={(e) => updateSettings({
                    breakReminders: { ...settings.breakReminders, interval: parseInt(e.target.value) || 45 }
                  })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
                <p className="text-xs text-gray-400 mt-1">
                  学習開始から{settings.breakReminders.interval}分ごとに通知
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  推奨休憩時間 (分)
                </label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={settings.breakReminders.duration}
                  onChange={(e) => updateSettings({
                    breakReminders: { ...settings.breakReminders, duration: parseInt(e.target.value) || 5 }
                  })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
                <p className="text-xs text-gray-400 mt-1">
                  推奨される休憩時間
                </p>
              </div>
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              カスタムメッセージ
            </label>
            <textarea
              value={settings.breakReminders.message}
              onChange={(e) => updateSettings({
                breakReminders: { ...settings.breakReminders, message: e.target.value }
              })}
              rows={2}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              placeholder="休憩時間に表示されるメッセージ"
            />
          </div>
        </div>
      </div>

      {/* 目標達成通知設定 */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Trophy size={20} className="text-yellow-400" />
          目標達成通知
        </h3>
        
        <div className="space-y-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.achievements.enabled}
              onChange={(e) => updateSettings({
                achievements: { ...settings.achievements, enabled: e.target.checked }
              })}
              className="w-4 h-4 text-blue-500 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 focus:ring-2"
            />
            <span className="text-white font-medium">目標達成通知を有効にする</span>
          </label>
          
          {settings.achievements.enabled && (
            <div className="pl-7">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                マイルストーン設定
              </label>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                {settings.achievements.milestones.map((milestone, index) => (
                  <div key={index} className="text-center">
                    <input
                      type="number"
                      min="1"
                      value={milestone}
                      onChange={(e) => {
                        const newMilestones = [...settings.achievements.milestones];
                        newMilestones[index] = parseInt(e.target.value) || 1;
                        updateSettings({
                          achievements: { ...settings.achievements, milestones: newMilestones }
                        });
                      }}
                      className="w-full px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-sm focus:outline-none focus:border-blue-500"
                    />
                    <p className="text-xs text-gray-400 mt-1">
                      {settings.achievements.rewards[index] || 'カスタム'}
                    </p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-2">
                セッション数に達した際に通知が送信されます
              </p>
            </div>
          )}
        </div>
      </div>

      {/* セッション終了設定 */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Clock size={20} className="text-orange-400" />
          セッション終了リマインダー
        </h3>
        
        <div className="space-y-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.sessionEnd.enabled}
              onChange={(e) => updateSettings({
                sessionEnd: { ...settings.sessionEnd, enabled: e.target.checked }
              })}
              className="w-4 h-4 text-blue-500 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 focus:ring-2"
            />
            <span className="text-white font-medium">セッション終了リマインダーを有効にする</span>
          </label>
          
          {settings.sessionEnd.enabled && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-7">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  警告の閾値 (分)
                </label>
                <input
                  type="number"
                  min="30"
                  max="180"
                  value={settings.sessionEnd.warningThreshold}
                  onChange={(e) => updateSettings({
                    sessionEnd: { ...settings.sessionEnd, warningThreshold: parseInt(e.target.value) || 90 }
                  })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
                <p className="text-xs text-gray-400 mt-1">
                  {settings.sessionEnd.warningThreshold}分で最初の警告
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  最大セッション時間 (分)
                </label>
                <input
                  type="number"
                  min="60"
                  max="300"
                  value={settings.sessionEnd.maxDuration}
                  onChange={(e) => updateSettings({
                    sessionEnd: { ...settings.sessionEnd, maxDuration: parseInt(e.target.value) || 120 }
                  })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
                <p className="text-xs text-gray-400 mt-1">
                  {settings.sessionEnd.maxDuration}分で終了推奨
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* テスト通知パネル */}
      {showTestNotification && (
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <TestTube size={20} className="text-purple-400" />
            テスト通知
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <button
              onClick={() => testNotification('focus_alert')}
              className="px-4 py-2 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 hover:bg-red-500/30 transition-colors"
            >
              集中度アラート
            </button>
            
            <button
              onClick={() => testNotification('break_reminder')}
              className="px-4 py-2 bg-yellow-500/20 border border-yellow-500/30 rounded-lg text-yellow-400 hover:bg-yellow-500/30 transition-colors"
            >
              休憩リマインダー
            </button>
            
            <button
              onClick={() => testNotification('achievement')}
              className="px-4 py-2 bg-green-500/20 border border-green-500/30 rounded-lg text-green-400 hover:bg-green-500/30 transition-colors"
            >
              目標達成
            </button>
            
            <button
              onClick={() => testNotification('custom')}
              className="px-4 py-2 bg-blue-500/20 border border-blue-500/30 rounded-lg text-blue-400 hover:bg-blue-500/30 transition-colors"
            >
              カスタム通知
            </button>
          </div>
          
          <p className="text-xs text-gray-400 mt-3">
            各ボタンをクリックして、対応する通知のテストを実行できます。
          </p>
        </div>
      )}
    </div>
  );
};

export default NotificationSettings;
