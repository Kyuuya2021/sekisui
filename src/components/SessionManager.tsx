import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, Pause, Settings, Target, Clock, MapPin, Smile, Tag, FileText, Save, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { dataPersistenceService, LearningSession, GazeDataPoint } from '../services/DataPersistenceService';

interface SessionManagerProps {
  isActive: boolean;
  onSessionStart?: (sessionId: string) => void;
  onSessionEnd?: (session: LearningSession) => void;
  gazeData: GazeDataPoint[];
  focusScore: number;
  gazeAccuracy: number;
  calibrationQuality: number;
}

const SessionManager: React.FC<SessionManagerProps> = ({
  isActive,
  onSessionStart,
  onSessionEnd,
  gazeData,
  focusScore,
  gazeAccuracy,
  calibrationQuality
}) => {
  const { t } = useLanguage();
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [showSessionSetup, setShowSessionSetup] = useState(false);
  const [sessionConfig, setSessionConfig] = useState({
    tasks: [''],
    environment: '',
    mood: 'neutral' as 'excellent' | 'good' | 'neutral' | 'poor',
    tags: [''],
    notes: ''
  });
  const [sessionDuration, setSessionDuration] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [pauseStartTime, setPauseStartTime] = useState<number | null>(null);
  const [totalPauseTime, setTotalPauseTime] = useState(0);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // セッション時間の更新
  useEffect(() => {
    if (isSessionActive && !isPaused) {
      intervalRef.current = setInterval(() => {
        if (sessionStartTime) {
          const currentTime = Date.now();
          const elapsed = currentTime - sessionStartTime - totalPauseTime;
          setSessionDuration(Math.floor(elapsed / 1000 / 60)); // 分単位
        }
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isSessionActive, isPaused, sessionStartTime, totalPauseTime]);

  // セッション開始
  const startSession = () => {
    if (sessionConfig.tasks[0] === '') {
      alert('タスクを入力してください');
      return;
    }

    if (sessionConfig.environment === '') {
      alert('環境を入力してください');
      return;
    }

    const startTime = Date.now();
    const sessionId = dataPersistenceService.saveSession({
      startTime,
      endTime: 0, // 終了時に更新
      duration: 0, // 終了時に更新
      focusScore: 0, // 終了時に更新
      gazeAccuracy: 0, // 終了時に更新
      calibrationQuality,
      totalGazePoints: 0, // 終了時に更新
      averagePupilSize: 0, // 終了時に更新
      blinkCount: 0, // 終了時に更新
      saccadeCount: 0, // 終了時に更新
      environment: sessionConfig.environment,
      mood: sessionConfig.mood,
      tasks: sessionConfig.tasks.filter(task => task.trim() !== ''),
      tags: sessionConfig.tags.filter(tag => tag.trim() !== ''),
      notes: sessionConfig.notes
    });

    setSessionId(sessionId);
    setSessionStartTime(startTime);
    setIsSessionActive(true);
    setIsPaused(false);
    setSessionDuration(0);
    setTotalPauseTime(0);
    setShowSessionSetup(false);

    onSessionStart?.(sessionId);
    
    console.log('Session started:', sessionId);
  };

  // セッション一時停止
  const pauseSession = () => {
    if (!isSessionActive || isPaused) return;
    
    setIsPaused(true);
    setPauseStartTime(Date.now());
    
    console.log('Session paused');
  };

  // セッション再開
  const resumeSession = () => {
    if (!isSessionActive || !isPaused || !pauseStartTime) return;
    
    const pauseDuration = Date.now() - pauseStartTime;
    setTotalPauseTime(prev => prev + pauseDuration);
    setIsPaused(false);
    setPauseStartTime(null);
    
    console.log('Session resumed');
  };

  // セッション終了
  const endSession = () => {
    if (!isSessionActive || !sessionId || !sessionStartTime) return;

    const endTime = Date.now();
    const totalDuration = Math.floor((endTime - sessionStartTime - totalPauseTime) / 1000 / 60); // 分単位
    
    // 視線データの保存
    if (gazeData.length > 0) {
      dataPersistenceService.saveGazeData(sessionId, gazeData);
    }

    // セッション情報の更新
    const updatedSession = dataPersistenceService.updateSession(sessionId, {
      endTime,
      duration: totalDuration,
      focusScore,
      gazeAccuracy,
      totalGazePoints: gazeData.length,
      averagePupilSize: gazeData.length > 0 
        ? gazeData.reduce((sum, point) => sum + point.pupilSize, 0) / gazeData.length 
        : 0,
      blinkCount: 0, // 実際のデータから計算
      saccadeCount: 0 // 実際のデータから計算
    });

    if (updatedSession) {
      const finalSession = dataPersistenceService.getSession(sessionId);
      if (finalSession) {
        onSessionEnd?.(finalSession);
      }
    }

    // 状態のリセット
    setIsSessionActive(false);
    setSessionId(null);
    setSessionStartTime(null);
    setSessionDuration(0);
    setTotalPauseTime(0);
    setIsPaused(false);
    setPauseStartTime(null);

    // セッション設定のリセット
    setSessionConfig({
      tasks: [''],
      environment: '',
      mood: 'neutral',
      tags: [''],
      notes: ''
    });

    console.log('Session ended:', sessionId, 'Duration:', totalDuration);
  };

  // フォーマットされた時間表示
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hours > 0) {
      return `${hours}時間${mins}分`;
    }
    return `${mins}分`;
  };

  // タスク入力の追加
  const addTask = () => {
    setSessionConfig(prev => ({
      ...prev,
      tasks: [...prev.tasks, '']
    }));
  };

  // タスク入力の削除
  const removeTask = (index: number) => {
    if (sessionConfig.tasks.length > 1) {
      setSessionConfig(prev => ({
        ...prev,
        tasks: prev.tasks.filter((_, i) => i !== index)
      }));
    }
  };

  // タスク入力の更新
  const updateTask = (index: number, value: string) => {
    setSessionConfig(prev => ({
      ...prev,
      tasks: prev.tasks.map((task, i) => i === index ? value : task)
    }));
  };

  // タグ入力の追加
  const addTag = () => {
    setSessionConfig(prev => ({
      ...prev,
      tags: [...prev.tags, '']
    }));
  };

  // タグ入力の削除
  const removeTag = (index: number) => {
    if (sessionConfig.tags.length > 1) {
      setSessionConfig(prev => ({
        ...prev,
        tags: prev.tags.filter((_, i) => i !== index)
      }));
    }
  };

  // タグ入力の更新
  const updateTag = (index: number, value: string) => {
    setSessionConfig(prev => ({
      ...prev,
      tags: prev.tags.map((tag, i) => i === index ? value : tag)
    }));
  };

  if (!isActive) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <div className="text-center text-gray-400">
          <Target size={48} className="mx-auto mb-4 opacity-50" />
          <p>セッション管理が無効です</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* セッション状態表示 */}
      {isSessionActive ? (
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">学習セッション進行中</h3>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-400">セッションID:</span>
              <span className="text-sm text-blue-400 font-mono">{sessionId}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">{formatDuration(sessionDuration)}</div>
              <div className="text-sm text-gray-400">経過時間</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-400">{focusScore}%</div>
              <div className="text-sm text-gray-400">現在の集中度</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">{gazeData.length}</div>
              <div className="text-sm text-gray-400">視線データポイント</div>
            </div>
          </div>

          <div className="flex gap-3">
            {isPaused ? (
              <button
                onClick={resumeSession}
                className="flex items-center gap-2 px-6 py-3 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
              >
                <Play size={20} />
                再開
              </button>
            ) : (
              <button
                onClick={pauseSession}
                className="flex items-center gap-2 px-6 py-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
              >
                <Pause size={20} />
                一時停止
              </button>
            )}
            
            <button
              onClick={endSession}
              className="flex items-center gap-2 px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              <Square size={20} />
              セッション終了
            </button>
          </div>

          {isPaused && (
            <div className="mt-4 p-3 bg-yellow-500/20 border border-yellow-500/30 rounded-lg">
              <div className="text-center text-yellow-400">
                <Pause size={20} className="mx-auto mb-2" />
                <p>セッションが一時停止されています</p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
          <div className="text-center">
            <Target size={48} className="mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-semibold text-white mb-2">学習セッションを開始</h3>
            <p className="text-gray-400 mb-6">新しい学習セッションを開始して、集中度を追跡しましょう</p>
            
            <button
              onClick={() => setShowSessionSetup(true)}
              className="flex items-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Play size={20} />
              セッション開始
            </button>
          </div>
        </div>
      )}

      {/* セッション設定モーダル */}
      {showSessionSetup && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white">セッション設定</h3>
              <button
                onClick={() => setShowSessionSetup(false)}
                className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6">
              {/* タスク設定 */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  <Target size={16} className="inline mr-2" />
                  学習タスク
                </label>
                <div className="space-y-2">
                  {sessionConfig.tasks.map((task, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={task}
                        onChange={(e) => updateTask(index, e.target.value)}
                        placeholder={`タスク ${index + 1}`}
                        className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                      />
                      {sessionConfig.tasks.length > 1 && (
                        <button
                          onClick={() => removeTask(index)}
                          className="px-3 py-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    onClick={addTask}
                    className="w-full px-4 py-2 border-2 border-dashed border-gray-600 text-gray-400 hover:border-gray-500 hover:text-gray-300 rounded-lg transition-colors"
                  >
                    + タスクを追加
                  </button>
                </div>
              </div>

              {/* 環境設定 */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <MapPin size={16} className="inline mr-2" />
                  学習環境
                </label>
                <input
                  type="text"
                  value={sessionConfig.environment}
                  onChange={(e) => setSessionConfig(prev => ({ ...prev, environment: e.target.value }))}
                  placeholder="自宅、オフィス、図書館、カフェなど"
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* 気分設定 */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <Smile size={16} className="inline mr-2" />
                  現在の気分
                </label>
                <select
                  value={sessionConfig.mood}
                  onChange={(e) => setSessionConfig(prev => ({ ...prev, mood: e.target.value as any }))}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="excellent">😊 素晴らしい</option>
                  <option value="good">🙂 良い</option>
                  <option value="neutral">😐 普通</option>
                  <option value="poor">😔 悪い</option>
                </select>
              </div>

              {/* タグ設定 */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  <Tag size={16} className="inline mr-2" />
                  タグ
                </label>
                <div className="space-y-2">
                  {sessionConfig.tags.map((tag, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={tag}
                        onChange={(e) => updateTag(index, e.target.value)}
                        placeholder={`タグ ${index + 1}`}
                        className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                      />
                      {sessionConfig.tags.length > 1 && (
                        <button
                          onClick={() => removeTag(index)}
                          className="px-3 py-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    onClick={addTag}
                    className="w-full px-4 py-2 border-2 border-dashed border-gray-600 text-gray-400 hover:border-gray-500 hover:text-gray-300 rounded-lg transition-colors"
                  >
                    + タグを追加
                  </button>
                </div>
              </div>

              {/* メモ設定 */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <FileText size={16} className="inline mr-2" />
                  メモ
                </label>
                <textarea
                  value={sessionConfig.notes}
                  onChange={(e) => setSessionConfig(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="セッションについてのメモや目標..."
                  rows={3}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setShowSessionSetup(false)}
                className="flex-1 px-4 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                キャンセル
              </button>
              <button
                onClick={startSession}
                className="flex-1 px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
              >
                <Play size={20} />
                セッション開始
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SessionManager;
