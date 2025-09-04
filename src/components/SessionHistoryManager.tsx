import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Target, Edit3, Trash2, Search, Filter, Download, Upload, Settings, Eye, BarChart3 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { dataPersistenceService, LearningSession, SessionSummary } from '../services/DataPersistenceService';

interface SessionHistoryManagerProps {
  isActive: boolean;
  onSessionSelect?: (session: LearningSession) => void;
}

const SessionHistoryManager: React.FC<SessionHistoryManagerProps> = ({
  isActive,
  onSessionSelect
}) => {
  const { t } = useLanguage();
  const [sessions, setSessions] = useState<LearningSession[]>([]);
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'duration' | 'focusScore' | 'gazeAccuracy'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedSessions, setSelectedSessions] = useState<Set<string>>(new Set());
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editingSession, setEditingSession] = useState<LearningSession | null>(null);

  // セッションデータの読み込み
  useEffect(() => {
    if (isActive) {
      loadSessions();
      loadSummary();
    }
  }, [isActive]);

  const loadSessions = () => {
    const allSessions = dataPersistenceService.getSessions();
    setSessions(allSessions);
  };

  const loadSummary = () => {
    const sessionSummary = dataPersistenceService.getSessionSummary();
    setSummary(sessionSummary);
  };

  // フィルタリングとソート
  const filteredAndSortedSessions = useMemo(() => {
    let filtered = sessions.filter(session => {
      // 検索フィルター
      const matchesSearch = searchTerm === '' || 
        session.tasks.some(task => task.toLowerCase().includes(searchTerm.toLowerCase())) ||
        session.environment.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.notes?.toLowerCase().includes(searchTerm.toLowerCase());

      // カテゴリフィルター
      const matchesFilter = selectedFilter === 'all' || 
        (selectedFilter === 'high-focus' && session.focusScore >= 80) ||
        (selectedFilter === 'medium-focus' && session.focusScore >= 60 && session.focusScore < 80) ||
        (selectedFilter === 'low-focus' && session.focusScore < 60) ||
        (selectedFilter === 'long-session' && session.duration >= 60) ||
        (selectedFilter === 'short-session' && session.duration < 30);

      return matchesSearch && matchesFilter;
    });

    // ソート
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'date':
          aValue = a.startTime;
          bValue = b.startTime;
          break;
        case 'duration':
          aValue = a.duration;
          bValue = b.duration;
          break;
        case 'focusScore':
          aValue = a.focusScore;
          bValue = b.focusScore;
          break;
        case 'gazeAccuracy':
          aValue = a.gazeAccuracy;
          bValue = b.gazeAccuracy;
          break;
        default:
          aValue = a.startTime;
          bValue = b.startTime;
      }

      if (sortOrder === 'asc') {
        return aValue - bValue;
      } else {
        return bValue - aValue;
      }
    });

    return filtered;
  }, [sessions, searchTerm, selectedFilter, sortBy, sortOrder]);

  // セッションの削除
  const deleteSession = (id: string) => {
    if (dataPersistenceService.deleteSession(id)) {
      loadSessions();
      loadSummary();
      setSelectedSessions(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  // 複数セッションの削除
  const deleteSelectedSessions = () => {
    selectedSessions.forEach(id => {
      dataPersistenceService.deleteSession(id);
    });
    setSelectedSessions(new Set());
    setShowDeleteConfirm(false);
    loadSessions();
    loadSummary();
  };

  // セッションの編集
  const saveSessionEdit = (updatedSession: LearningSession) => {
    if (dataPersistenceService.updateSession(updatedSession.id, updatedSession)) {
      loadSessions();
      setEditingSession(null);
    }
  };

  // データのエクスポート
  const exportData = (format: 'json' | 'csv' = 'json') => {
    const data = dataPersistenceService.exportData(format);
    
    if (format === 'json') {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sekisui-sessions-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      const blob = new Blob([data as string], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sekisui-sessions-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  // データのインポート
  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (dataPersistenceService.importData(data)) {
          loadSessions();
          loadSummary();
          alert('データのインポートが完了しました');
        } else {
          alert('データのインポートに失敗しました');
        }
      } catch (error) {
        alert('ファイルの形式が正しくありません');
      }
    };
    reader.readAsText(file);
  };

  // 集中度の色を取得
  const getFocusScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 60) return 'text-blue-400';
    if (score >= 40) return 'text-yellow-400';
    return 'text-red-400';
  };

  // 気分のアイコンを取得
  const getMoodIcon = (mood: string) => {
    switch (mood) {
      case 'excellent': return '😊';
      case 'good': return '🙂';
      case 'neutral': return '😐';
      case 'poor': return '😔';
      default: return '😐';
    }
  };

  if (!isActive) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <div className="text-center text-gray-400">
          <Calendar size={48} className="mx-auto mb-4 opacity-50" />
          <p>セッション履歴が無効です</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* サマリー統計 */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <Calendar size={20} className="text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">総セッション数</p>
                <p className="text-xl font-bold text-white">{summary.totalSessions}</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <Clock size={20} className="text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">総学習時間</p>
                <p className="text-xl font-bold text-white">{Math.round(summary.totalDuration / 60)}時間</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                <Target size={20} className="text-emerald-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">平均集中度</p>
                <p className="text-xl font-bold text-white">{summary.averageFocusScore}</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center">
                <BarChart3 size={20} className="text-orange-400" />
              </div>
              <div>
                <p className="text-sm text-gray-400">連続日数</p>
                <p className="text-xl font-bold text-white">{summary.streakDays}日</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* コントロールバー */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          {/* 検索とフィルター */}
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="タスク、環境、メモで検索..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value)}
              className="px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
            >
              <option value="all">すべて</option>
              <option value="high-focus">高集中 (80+)</option>
              <option value="medium-focus">中集中 (60-79)</option>
              <option value="low-focus">低集中 (&lt;60)</option>
              <option value="long-session">長時間 (60分+)</option>
              <option value="short-session">短時間 (&lt;30分)</option>
            </select>
          </div>

          {/* ソートとアクション */}
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
            >
              <option value="date">日付</option>
              <option value="duration">時間</option>
              <option value="focusScore">集中度</option>
              <option value="gazeAccuracy">視線精度</option>
            </select>

            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white hover:bg-gray-600/50 transition-colors"
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </button>
          </div>
        </div>

        {/* アクションボタン */}
        <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-gray-700/30">
          <button
            onClick={() => exportData('json')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 border border-blue-500/30 rounded-lg text-blue-400 hover:bg-blue-500/30 transition-colors"
          >
            <Download size={16} />
            JSONエクスポート
          </button>

          <button
            onClick={() => exportData('csv')}
            className="flex items-center gap-2 px-4 py-2 bg-green-500/20 border border-green-500/30 rounded-lg text-green-400 hover:bg-green-500/30 transition-colors"
          >
            <Download size={16} />
            CSVエクスポート
          </button>

          <label className="flex items-center gap-2 px-4 py-2 bg-purple-500/20 border border-purple-500/30 rounded-lg text-purple-400 hover:bg-purple-500/30 transition-colors cursor-pointer">
            <Upload size={16} />
            インポート
            <input
              type="file"
              accept=".json"
              onChange={importData}
              className="hidden"
            />
          </label>

          {selectedSessions.size > 0 && (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 hover:bg-red-500/30 transition-colors"
            >
              <Trash2 size={16} />
              {selectedSessions.size}件削除
            </button>
          )}
        </div>
      </div>

      {/* セッションリスト */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/30 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-700/30">
              <tr>
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedSessions.size === filteredAndSortedSessions.length && filteredAndSortedSessions.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedSessions(new Set(filteredAndSortedSessions.map(s => s.id)));
                      } else {
                        setSelectedSessions(new Set());
                      }
                    }}
                    className="rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500"
                  />
                </th>
                <th className="px-4 py-3 text-left text-gray-300 font-medium">日付・時間</th>
                <th className="px-4 py-3 text-left text-gray-300 font-medium">タスク</th>
                <th className="px-4 py-3 text-left text-gray-300 font-medium">時間</th>
                <th className="px-4 py-3 text-left text-gray-300 font-medium">集中度</th>
                <th className="px-4 py-3 text-left text-gray-300 font-medium">視線精度</th>
                <th className="px-4 py-3 text-left text-gray-300 font-medium">環境・気分</th>
                <th className="px-4 py-3 text-left text-gray-300 font-medium">アクション</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700/30">
              {filteredAndSortedSessions.map((session) => (
                <tr key={session.id} className="hover:bg-gray-700/20 transition-colors">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedSessions.has(session.id)}
                      onChange={(e) => {
                        const newSet = new Set(selectedSessions);
                        if (e.target.checked) {
                          newSet.add(session.id);
                        } else {
                          newSet.delete(session.id);
                        }
                        setSelectedSessions(newSet);
                      }}
                      className="rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm">
                      <div className="text-white font-medium">
                        {new Date(session.startTime).toLocaleDateString('ja-JP')}
                      </div>
                      <div className="text-gray-400 text-xs">
                        {new Date(session.startTime).toLocaleTimeString('ja-JP', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="space-y-1">
                      {session.tasks.slice(0, 2).map((task, index) => (
                        <div key={index} className="text-sm text-white">
                          {task}
                        </div>
                      ))}
                      {session.tasks.length > 2 && (
                        <div className="text-xs text-gray-400">
                          +{session.tasks.length - 2} more
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm text-white font-medium">
                      {session.duration}分
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className={`text-sm font-medium ${getFocusScoreColor(session.focusScore)}`}>
                      {session.focusScore}%
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm text-white">
                      {session.gazeAccuracy}%
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{getMoodIcon(session.mood)}</span>
                      <div className="text-sm">
                        <div className="text-white">{session.environment}</div>
                        <div className="text-gray-400 text-xs capitalize">{session.mood}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onSessionSelect?.(session)}
                        className="p-2 text-blue-400 hover:bg-blue-500/20 rounded-lg transition-colors"
                        title="詳細表示"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => setEditingSession(session)}
                        className="p-2 text-yellow-400 hover:bg-yellow-500/20 rounded-lg transition-colors"
                        title="編集"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        onClick={() => deleteSession(session.id)}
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

        {filteredAndSortedSessions.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <Calendar size={48} className="mx-auto mb-4 opacity-50" />
            <p>セッションが見つかりません</p>
            {searchTerm || selectedFilter !== 'all' ? (
              <p className="text-sm mt-2">検索条件を変更してください</p>
            ) : (
              <p className="text-sm mt-2">最初の学習セッションを開始しましょう</p>
            )}
          </div>
        )}
      </div>

      {/* 削除確認モーダル */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 max-w-md mx-4">
            <h3 className="text-lg font-semibold text-white mb-4">削除の確認</h3>
            <p className="text-gray-300 mb-6">
              選択された {selectedSessions.size} 件のセッションを削除しますか？この操作は元に戻せません。
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                キャンセル
              </button>
              <button
                onClick={deleteSelectedSessions}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                削除
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 編集モーダル */}
      {editingSession && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 max-w-md mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-white mb-4">セッションの編集</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">タスク</label>
                <input
                  type="text"
                  value={editingSession.tasks.join(', ')}
                  onChange={(e) => setEditingSession({
                    ...editingSession,
                    tasks: e.target.value.split(',').map(t => t.trim()).filter(t => t)
                  })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  placeholder="タスク1, タスク2, タスク3"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">環境</label>
                <input
                  type="text"
                  value={editingSession.environment}
                  onChange={(e) => setEditingSession({
                    ...editingSession,
                    environment: e.target.value
                  })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  placeholder="自宅、オフィス、図書館など"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">気分</label>
                <select
                  value={editingSession.mood}
                  onChange={(e) => setEditingSession({
                    ...editingSession,
                    mood: e.target.value as any
                  })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="excellent">素晴らしい</option>
                  <option value="good">良い</option>
                  <option value="neutral">普通</option>
                  <option value="poor">悪い</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">メモ</label>
                <textarea
                  value={editingSession.notes || ''}
                  onChange={(e) => setEditingSession({
                    ...editingSession,
                    notes: e.target.value
                  })}
                  rows={3}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  placeholder="セッションについてのメモ..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">タグ</label>
                <input
                  type="text"
                  value={editingSession.tags.join(', ')}
                  onChange={(e) => setEditingSession({
                    ...editingSession,
                    tags: e.target.value.split(',').map(t => t.trim()).filter(t => t)
                  })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  placeholder="プログラミング, 学習, 集中など"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setEditingSession(null)}
                className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                キャンセル
              </button>
              <button
                onClick={() => saveSessionEdit(editingSession)}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SessionHistoryManager;
