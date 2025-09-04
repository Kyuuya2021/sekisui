import React, { useState, useEffect, useMemo } from 'react';
import { Bell, Check, Trash2, Filter, Search, Eye, EyeOff, AlertTriangle, Clock, Target, Trophy, Heart, Settings, Volume2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { notificationService, NotificationData, NotificationType, NotificationPriority } from '../services/NotificationService';

interface NotificationHistoryProps {
  isActive: boolean;
}

const NotificationHistory: React.FC<NotificationHistoryProps> = ({ isActive }) => {
  const { t } = useLanguage();
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<NotificationType | 'all'>('all');
  const [selectedPriority, setSelectedPriority] = useState<NotificationPriority | 'all'>('all');
  const [showRead, setShowRead] = useState(true);
  const [sortBy, setSortBy] = useState<'timestamp' | 'priority' | 'type'>('timestamp');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // 通知データの読み込み
  useEffect(() => {
    if (isActive) {
      loadNotifications();
      
      // 通知サービスのイベントリスナーを設定
      const handleNewNotification = () => {
        loadNotifications();
      };
      
      notificationService.addEventListener('custom', handleNewNotification);
      
      return () => {
        notificationService.removeEventListener('custom', handleNewNotification);
      };
    }
  }, [isActive]);

  const loadNotifications = () => {
    const allNotifications = notificationService.getNotifications();
    setNotifications(allNotifications);
  };

  // フィルタリングとソート
  const filteredAndSortedNotifications = useMemo(() => {
    let filtered = notifications.filter(notification => {
      // 検索フィルター
      const matchesSearch = searchTerm === '' || 
        notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        notification.message.toLowerCase().includes(searchTerm.toLowerCase());

      // タイプフィルター
      const matchesType = selectedType === 'all' || notification.type === selectedType;

      // 優先度フィルター
      const matchesPriority = selectedPriority === 'all' || notification.priority === selectedPriority;

      // 既読/未読フィルター
      const matchesReadStatus = showRead || !notification.read;

      return matchesSearch && matchesType && matchesPriority && matchesReadStatus;
    });

    // ソート
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'timestamp':
          aValue = a.timestamp;
          bValue = b.timestamp;
          break;
        case 'priority':
          const priorityOrder = { 'critical': 4, 'high': 3, 'medium': 2, 'low': 1 };
          aValue = priorityOrder[a.priority as keyof typeof priorityOrder];
          bValue = priorityOrder[b.priority as keyof typeof priorityOrder];
          break;
        case 'type':
          aValue = a.type;
          bValue = b.type;
          break;
        default:
          aValue = a.timestamp;
          bValue = b.timestamp;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [notifications, searchTerm, selectedType, selectedPriority, showRead, sortBy, sortOrder]);

  // 通知の既読マーク
  const markAsRead = (id: string) => {
    notificationService.markAsRead(id);
    loadNotifications();
  };

  // 通知の削除
  const deleteNotification = (id: string) => {
    notificationService.deleteNotification(id);
    loadNotifications();
  };

  // 全通知の既読マーク
  const markAllAsRead = () => {
    filteredAndSortedNotifications.forEach(notification => {
      if (!notification.read) {
        notificationService.markAsRead(notification.id);
      }
    });
    loadNotifications();
  };

  // 全通知の削除
  const clearAllNotifications = () => {
    if (confirm('すべての通知を削除しますか？この操作は元に戻せません。')) {
      notificationService.clearNotifications();
      loadNotifications();
    }
  };

  // 通知タイプのアイコンを取得
  const getTypeIcon = (type: NotificationType) => {
    switch (type) {
      case 'focus_alert':
        return <Target size={16} className="text-red-400" />;
      case 'break_reminder':
        return <Clock size={16} className="text-yellow-400" />;
      case 'achievement':
        return <Trophy size={16} className="text-yellow-400" />;
      case 'session_end':
        return <Clock size={16} className="text-orange-400" />;
      case 'streak_milestone':
        return <Trophy size={16} className="text-green-400" />;
      case 'calibration_reminder':
        return <Settings size={16} className="text-blue-400" />;
      case 'health_warning':
        return <Heart size={16} className="text-red-400" />;
      default:
        return <Bell size={16} className="text-gray-400" />;
    }
  };

  // 通知タイプの日本語名を取得
  const getTypeName = (type: NotificationType) => {
    switch (type) {
      case 'focus_alert':
        return '集中度アラート';
      case 'break_reminder':
        return '休憩リマインダー';
      case 'achievement':
        return '目標達成';
      case 'session_end':
        return 'セッション終了';
      case 'streak_milestone':
        return '連続学習';
      case 'calibration_reminder':
        return 'キャリブレーション';
      case 'health_warning':
        return '健康警告';
      default:
        return 'カスタム';
    }
  };

  // 優先度の色を取得
  const getPriorityColor = (priority: NotificationPriority) => {
    switch (priority) {
      case 'critical':
        return 'text-red-400 bg-red-500/20 border-red-500/30';
      case 'high':
        return 'text-orange-400 bg-orange-500/20 border-orange-500/30';
      case 'medium':
        return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
      case 'low':
        return 'text-blue-400 bg-blue-500/20 border-blue-500/30';
      default:
        return 'text-gray-400 bg-gray-500/20 border-gray-500/30';
    }
  };

  // 優先度の日本語名を取得
  const getPriorityName = (priority: NotificationPriority) => {
    switch (priority) {
      case 'critical':
        return '緊急';
      case 'high':
        return '高';
      case 'medium':
        return '中';
      case 'low':
        return '低';
      default:
        return '不明';
    }
  };

  // 通知の統計
  const stats = useMemo(() => {
    return notificationService.getNotificationStats();
  }, [notifications]);

  if (!isActive) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <div className="text-center text-gray-400">
          <Bell size={48} className="mx-auto mb-4 opacity-50" />
          <p>通知履歴が無効です</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ヘッダー */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Bell size={24} className="text-blue-400" />
            <h2 className="text-xl font-bold text-white tracking-wide">通知履歴</h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={markAllAsRead}
              className="flex items-center gap-2 px-4 py-2 bg-green-500/20 border border-green-500/30 rounded-lg text-green-400 hover:bg-green-500/30 transition-colors"
            >
              <Check size={16} />
              全既読
            </button>
            <button
              onClick={clearAllNotifications}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 hover:bg-red-500/30 transition-colors"
            >
              <Trash2 size={16} />
              全削除
            </button>
          </div>
        </div>

        <p className="text-gray-400 tracking-wide">
          受信した通知の履歴を確認し、管理できます。
        </p>
      </div>

      {/* 統計サマリー */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <Bell size={20} className="text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">総通知数</p>
              <p className="text-xl font-bold text-white">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center">
              <Eye size={20} className="text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">未読通知</p>
              <p className="text-xl font-bold text-white">{stats.unread}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
              <AlertTriangle size={20} className="text-red-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">緊急通知</p>
              <p className="text-xl font-bold text-white">{stats.byPriority.critical || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <Volume2 size={20} className="text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">今日の通知</p>
              <p className="text-xl font-bold text-white">
                {notifications.filter(n => {
                  const today = new Date().toDateString();
                  const notificationDate = new Date(n.timestamp).toDateString();
                  return today === notificationDate;
                }).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* フィルターとコントロール */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          {/* 検索とフィルター */}
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="通知のタイトルやメッセージで検索..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as any)}
              className="px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
            >
              <option value="all">すべてのタイプ</option>
              <option value="focus_alert">集中度アラート</option>
              <option value="break_reminder">休憩リマインダー</option>
              <option value="achievement">目標達成</option>
              <option value="session_end">セッション終了</option>
              <option value="streak_milestone">連続学習</option>
              <option value="calibration_reminder">キャリブレーション</option>
              <option value="health_warning">健康警告</option>
              <option value="custom">カスタム</option>
            </select>

            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value as any)}
              className="px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
            >
              <option value="all">すべての優先度</option>
              <option value="critical">緊急</option>
              <option value="high">高</option>
              <option value="medium">中</option>
              <option value="low">低</option>
            </select>
          </div>

          {/* 表示設定 */}
          <div className="flex flex-col sm:flex-row gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showRead}
                onChange={(e) => setShowRead(e.target.checked)}
                className="w-4 h-4 text-blue-500 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 focus:ring-2"
              />
              <span className="text-sm text-gray-300">既読通知を表示</span>
            </label>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
            >
              <option value="timestamp">日時</option>
              <option value="priority">優先度</option>
              <option value="type">タイプ</option>
            </select>

            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white hover:bg-gray-600/50 transition-colors"
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </button>
          </div>
        </div>
      </div>

      {/* 通知リスト */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/30 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-700/30">
              <tr>
                <th className="px-4 py-3 text-left text-gray-300 font-medium">状態</th>
                <th className="px-4 py-3 text-left text-gray-300 font-medium">タイプ</th>
                <th className="px-4 py-3 text-left text-gray-300 font-medium">タイトル</th>
                <th className="px-4 py-3 text-left text-gray-300 font-medium">メッセージ</th>
                <th className="px-4 py-3 text-left text-gray-300 font-medium">優先度</th>
                <th className="px-4 py-3 text-left text-gray-300 font-medium">日時</th>
                <th className="px-4 py-3 text-left text-gray-300 font-medium">アクション</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700/30">
              {filteredAndSortedNotifications.map((notification) => (
                <tr key={notification.id} className={`hover:bg-gray-700/20 transition-colors ${!notification.read ? 'bg-blue-500/5' : ''}`}>
                  <td className="px-4 py-3">
                    {notification.read ? (
                      <Eye size={16} className="text-gray-400" />
                    ) : (
                      <EyeOff size={16} className="text-blue-400" />
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {getTypeIcon(notification.type)}
                      <span className="text-sm text-white">{getTypeName(notification.type)}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm text-white font-medium max-w-xs truncate">
                      {notification.title}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm text-gray-300 max-w-xs truncate">
                      {notification.message}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(notification.priority)}`}>
                      {getPriorityName(notification.priority)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm">
                      <div className="text-white">
                        {new Date(notification.timestamp).toLocaleDateString('ja-JP')}
                      </div>
                      <div className="text-gray-400 text-xs">
                        {new Date(notification.timestamp).toLocaleTimeString('ja-JP', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {!notification.read && (
                        <button
                          onClick={() => markAsRead(notification.id)}
                          className="p-2 text-green-400 hover:bg-green-500/20 rounded-lg transition-colors"
                          title="既読にする"
                        >
                          <Check size={16} />
                        </button>
                      )}
                      <button
                        onClick={() => deleteNotification(notification.id)}
                        className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                        title="削除"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredAndSortedNotifications.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <Bell size={48} className="mx-auto mb-4 opacity-50" />
            <p>通知が見つかりません</p>
            {searchTerm || selectedType !== 'all' || selectedPriority !== 'all' ? (
              <p className="text-sm mt-2">検索条件を変更してください</p>
            ) : (
              <p className="text-sm mt-2">まだ通知がありません</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationHistory;
