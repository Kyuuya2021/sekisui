import React, { useState, useEffect, useCallback } from 'react';
import { 
  Coffee, 
  Eye, 
  Timer, 
  Play, 
  Pause, 
  Check, 
  AlertTriangle, 
  TrendingUp, 
  Activity,
  Settings,
  History,
  Target,
  Clock,
  Zap
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  smartBreakService, 
  BreakActivity, 
  BreakSession, 
  BreakUrgency,
  BreakType 
} from '../services/SmartBreakService';
import { notificationService } from '../services/NotificationService';

interface SmartBreakPanelProps {
  isActive: boolean;
  focusScore: number;
  eyeStrain: number;
  learningTime: number;
  blinkRate: number;
}

const SmartBreakPanel: React.FC<SmartBreakPanelProps> = ({ 
  isActive, 
  focusScore, 
  eyeStrain, 
  learningTime, 
  blinkRate 
}) => {
  const { t } = useLanguage();
  const [breakEvaluation, setBreakEvaluation] = useState<any>(null);
  const [suggestedActivities, setSuggestedActivities] = useState<BreakActivity[]>([]);
  const [currentSession, setCurrentSession] = useState<BreakSession | null>(null);
  const [sessionTimer, setSessionTimer] = useState<number>(0);
  const [showBreakModal, setShowBreakModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [breakStats, setBreakStats] = useState<any>(null);

  // 休憩の必要性を評価
  const evaluateBreakNeed = useCallback(() => {
    if (!isActive) return;

    const evaluation = smartBreakService.evaluateBreakNeed(
      focusScore,
      eyeStrain,
      learningTime,
      blinkRate
    );

    setBreakEvaluation(evaluation);

    // 休憩が必要で、自動提案が有効な場合
    if (evaluation.needed && evaluation.urgency !== 'low') {
      const activities = smartBreakService.suggestBreakActivities(
        evaluation.urgency,
        evaluation.suggestedDuration
      );
      setSuggestedActivities(activities);

      // 重要度が高い場合は通知
      if (evaluation.urgency === 'high' || evaluation.urgency === 'critical') {
        notificationService.createNotification(
          'break_reminder',
          '休憩の時間です',
          evaluation.reason,
          evaluation.urgency === 'critical' ? 'high' : 'medium'
        );
      }
    }
  }, [isActive, focusScore, eyeStrain, learningTime, blinkRate]);

  // 定期的な評価
  useEffect(() => {
    if (!isActive) return;

    // 初回評価
    evaluateBreakNeed();

    // 30秒ごとに評価
    const interval = setInterval(evaluateBreakNeed, 30000);
    return () => clearInterval(interval);
  }, [isActive, evaluateBreakNeed]);

  // 休憩セッションの開始
  const startBreakSession = useCallback((activities: BreakActivity[]) => {
    const sessionId = smartBreakService.startBreakSession(
      activities,
      focusScore,
      eyeStrain
    );

    const session = smartBreakService.getCurrentSession();
    if (session) {
      setCurrentSession(session);
      setSessionTimer(0);
      setShowBreakModal(true);
    }
  }, [focusScore, eyeStrain]);

  // 休憩セッションの終了
  const endBreakSession = useCallback(() => {
    if (!currentSession) return;

    const completedSession = smartBreakService.endBreakSession(
      currentSession.id,
      focusScore,
      eyeStrain
    );

    if (completedSession) {
      // 効果の分析
      const effectiveness = smartBreakService.analyzeBreakEffectiveness(completedSession.id);
      
      // 結果を通知
      if (effectiveness) {
        const message = `休憩完了！\n集中度回復: ${effectiveness.focusRecovery.toFixed(1)}%\n目の疲労軽減: ${effectiveness.eyeStrainReduction.toFixed(1)}%`;
        
        notificationService.createNotification(
          'custom',
          '休憩効果測定完了',
          message,
          'medium'
        );
      }
    }

    setCurrentSession(null);
    setSessionTimer(0);
    setShowBreakModal(false);
    
    // 統計を更新
    setBreakStats(smartBreakService.getBreakStats());
  }, [currentSession, focusScore, eyeStrain]);

  // セッションタイマーの管理
  useEffect(() => {
    if (!currentSession || !showBreakModal) return;

    const interval = setInterval(() => {
      setSessionTimer(prev => {
        const newTime = prev + 1;
        if (newTime >= currentSession.duration) {
          // 時間終了
          endBreakSession();
          return 0;
        }
        return newTime;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentSession, showBreakModal, endBreakSession]);

  // 統計の読み込み
  useEffect(() => {
    if (isActive) {
      setBreakStats(smartBreakService.getBreakStats());
    }
  }, [isActive]);

  // 重要度の色を取得
  const getUrgencyColor = (urgency: BreakUrgency) => {
    switch (urgency) {
      case 'critical': return 'text-red-400 bg-red-500/20 border-red-500/30';
      case 'high': return 'text-orange-400 bg-orange-500/20 border-orange-500/30';
      case 'medium': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
      case 'low': return 'text-blue-400 bg-blue-500/20 border-blue-500/30';
      default: return 'text-gray-400 bg-gray-500/20 border-gray-500/30';
    }
  };

  // 重要度の日本語名を取得
  const getUrgencyName = (urgency: BreakUrgency) => {
    switch (urgency) {
      case 'critical': return '緊急';
      case 'high': return '高';
      case 'medium': return '中';
      case 'low': return '低';
      default: return '不明';
    }
  };

  if (!isActive) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <div className="text-center text-gray-400">
          <Coffee size={48} className="mx-auto mb-4 opacity-50" />
          <p>スマート休憩システムが無効です</p>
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
            <Coffee size={24} className="text-green-400" />
            <h2 className="text-xl font-bold text-white tracking-wide">スマート休憩システム</h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 border border-blue-500/30 rounded-lg text-blue-400 hover:bg-blue-500/30 transition-colors"
            >
              <History size={16} />
              履歴
            </button>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="flex items-center gap-2 px-4 py-2 bg-purple-500/20 border border-purple-500/30 rounded-lg text-purple-400 hover:bg-purple-500/30 transition-colors"
            >
              <Settings size={16} />
              設定
            </button>
          </div>
        </div>

        <p className="text-gray-400 tracking-wide">
          集中度、目の疲労度、学習時間に基づいて最適な休憩タイミングとアクティビティを提案します。
        </p>
      </div>

      {/* 現在の状態 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <Target size={20} className="text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">集中度</p>
              <p className={`text-xl font-bold ${focusScore >= 80 ? 'text-green-400' : focusScore >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                {focusScore}%
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
              <Eye size={20} className="text-red-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">目の疲労度</p>
              <p className={`text-xl font-bold ${eyeStrain <= 30 ? 'text-green-400' : eyeStrain <= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                {eyeStrain}%
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <Clock size={20} className="text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">学習時間</p>
              <p className="text-xl font-bold text-white">
                {Math.floor(learningTime / 60)}分
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
              <Zap size={20} className="text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">まばたき頻度</p>
              <p className={`text-xl font-bold ${blinkRate >= 15 ? 'text-green-400' : 'text-red-400'}`}>
                {blinkRate}/分
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 休憩評価 */}
      {breakEvaluation && (
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <AlertTriangle size={20} className="text-yellow-400" />
            休憩の必要性評価
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getUrgencyColor(breakEvaluation.urgency)}`}>
                  {getUrgencyName(breakEvaluation.urgency)}
                </span>
                <span className="text-white">
                  {breakEvaluation.needed ? '休憩が必要です' : '休憩は不要です'}
                </span>
              </div>
              
              {breakEvaluation.needed && (
                <div className="text-right">
                  <p className="text-sm text-gray-400">推奨休憩時間</p>
                  <p className="text-lg font-bold text-white">{breakEvaluation.suggestedDuration}分</p>
                </div>
              )}
            </div>
            
            {breakEvaluation.reason && (
              <div className="bg-gray-700/30 rounded-lg p-4">
                <p className="text-gray-300 text-sm">
                  <strong>理由:</strong> {breakEvaluation.reason}
                </p>
              </div>
            )}
            
            {breakEvaluation.needed && suggestedActivities.length > 0 && (
              <div className="mt-4">
                <h4 className="text-md font-medium text-white mb-3">推奨アクティビティ</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {suggestedActivities.map((activity) => (
                    <div key={activity.id} className="bg-gray-700/30 rounded-lg p-3 border border-gray-600/30">
                      <div className="flex items-center justify-between mb-2">
                        <h5 className="font-medium text-white">{activity.name}</h5>
                        <span className="text-xs text-gray-400">{activity.duration}秒</span>
                      </div>
                      <p className="text-sm text-gray-300 mb-2">{activity.description}</p>
                      <div className="flex flex-wrap gap-1">
                        {activity.benefits.slice(0, 2).map((benefit, index) => (
                          <span key={index} className="text-xs bg-blue-500/20 text-blue-300 px-2 py-1 rounded">
                            {benefit}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                
                <button
                  onClick={() => startBreakSession(suggestedActivities)}
                  className="mt-4 w-full bg-green-500 text-white py-3 px-6 rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
                >
                  <Play size={16} />
                  休憩を開始
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 現在の休憩セッション */}
      {currentSession && showBreakModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-2xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-white mb-2">休憩セッション中</h3>
              <div className="flex items-center justify-center gap-4 text-gray-400">
                <Timer size={20} />
                <span className="text-lg">
                  {Math.floor(sessionTimer / 60)}:{(sessionTimer % 60).toString().padStart(2, '0')}
                </span>
                <span>/ {Math.floor(currentSession.duration / 60)}:{(currentSession.duration % 60).toString().padStart(2, '0')}</span>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              {currentSession.activities.map((activity, index) => (
                <div key={activity.id} className="bg-gray-700/30 rounded-lg p-4 border border-gray-600/30">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-white">{index + 1}. {activity.name}</h4>
                    <span className="text-sm text-gray-400">{activity.duration}秒</span>
                  </div>
                  
                  <p className="text-gray-300 text-sm mb-3">{activity.description}</p>
                  
                  <div className="space-y-2">
                    <h5 className="text-sm font-medium text-white">手順:</h5>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-gray-300">
                      {activity.instructions.map((instruction, idx) => (
                        <li key={idx}>{instruction}</li>
                      ))}
                    </ol>
                  </div>
                  
                  <div className="mt-3">
                    <h5 className="text-sm font-medium text-white mb-2">効果:</h5>
                    <div className="flex flex-wrap gap-1">
                      {activity.benefits.map((benefit, idx) => (
                        <span key={idx} className="text-xs bg-green-500/20 text-green-300 px-2 py-1 rounded">
                          {benefit}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={endBreakSession}
                className="flex-1 bg-green-500 text-white py-3 px-6 rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
              >
                <Check size={16} />
                休憩を完了
              </button>
              <button
                onClick={() => setShowBreakModal(false)}
                className="flex-1 bg-gray-600 text-white py-3 px-6 rounded-lg hover:bg-gray-700 transition-colors"
              >
                閉じる
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 休憩統計 */}
      {breakStats && (
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-green-400" />
            休憩統計
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{breakStats.totalSessions}</p>
              <p className="text-sm text-gray-400">総休憩回数</p>
            </div>
            
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{breakStats.averageEffectiveness.toFixed(1)}%</p>
              <p className="text-sm text-gray-400">平均効果</p>
            </div>
            
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{Math.floor(breakStats.totalBreakTime / 60)}分</p>
              <p className="text-sm text-gray-400">総休憩時間</p>
            </div>
          </div>
          
          {breakStats.mostEffectiveActivity && (
            <div className="mt-4 text-center">
              <p className="text-sm text-gray-400">最も効果的なアクティビティ</p>
              <p className="text-lg font-medium text-white capitalize">
                {breakStats.mostEffectiveActivity.replace('_', ' ')}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SmartBreakPanel;
