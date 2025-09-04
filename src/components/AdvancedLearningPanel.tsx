import React, { useState, useEffect, useCallback } from 'react';
import { 
  Brain, 
  TrendingUp, 
  Target, 
  Clock, 
  Settings, 
  BarChart3, 
  Activity,
  Zap,
  Eye,
  AlertTriangle,
  CheckCircle,
  Info,
  Play,
  Pause,
  RotateCcw,
  Download,
  Upload,
  Cpu,
  Layers,
  Network
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { continuousLearningService } from '../services/ContinuousLearningService';

interface AdvancedLearningPanelProps {
  isActive: boolean;
}

const AdvancedLearningPanel: React.FC<AdvancedLearningPanelProps> = ({ isActive }) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'overview' | 'continuous' | 'ensemble' | 'transfer' | 'hyperparameter' | 'realtime'>('overview');
  const [configs, setConfigs] = useState<any>(null);
  const [learningHistory, setLearningHistory] = useState<any[]>([]);
  const [modelPerformances, setModelPerformances] = useState<any[]>([]);
  const [optimizationHistory, setOptimizationHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // 設定の読み込み
  const loadConfigs = useCallback(async () => {
    if (!isActive) return;
    
    try {
      const configs = continuousLearningService.getConfigs();
      setConfigs(configs);
    } catch (error) {
      console.error('Failed to load configs:', error);
    }
  }, [isActive]);

  // 履歴データの読み込み
  const loadHistoryData = useCallback(async () => {
    if (!isActive) return;
    
    try {
      const history = continuousLearningService.getLearningHistory('pattern_classifier');
      const performances = [
        continuousLearningService.getModelPerformance('pattern_classifier'),
        continuousLearningService.getModelPerformance('time_series_predictor'),
        continuousLearningService.getModelPerformance('anomaly_detector')
      ].filter(Boolean);
      const optimization = continuousLearningService.getOptimizationHistory();
      
      setLearningHistory(history);
      setModelPerformances(performances);
      setOptimizationHistory(optimization);
    } catch (error) {
      console.error('Failed to load history data:', error);
    }
  }, [isActive]);

  // 初回データ読み込み
  useEffect(() => {
    loadConfigs();
    loadHistoryData();
  }, [loadConfigs, loadHistoryData]);

  // 継続学習の開始
  const startContinuousLearning = async () => {
    setIsLoading(true);
    try {
      // 継続学習の実行（実際の実装ではモデルとデータを渡す）
      console.log('Starting continuous learning...');
      await new Promise(resolve => setTimeout(resolve, 2000)); // シミュレーション
      console.log('Continuous learning completed');
      loadHistoryData(); // 履歴を更新
    } catch (error) {
      console.error('Error in continuous learning:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // アンサンブル学習の開始
  const startEnsembleLearning = async () => {
    setIsLoading(true);
    try {
      console.log('Starting ensemble learning...');
      await new Promise(resolve => setTimeout(resolve, 3000)); // シミュレーション
      console.log('Ensemble learning completed');
      loadHistoryData();
    } catch (error) {
      console.error('Error in ensemble learning:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 転移学習の開始
  const startTransferLearning = async () => {
    setIsLoading(true);
    try {
      console.log('Starting transfer learning...');
      await new Promise(resolve => setTimeout(resolve, 4000)); // シミュレーション
      console.log('Transfer learning completed');
      loadHistoryData();
    } catch (error) {
      console.error('Error in transfer learning:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // ハイパーパラメータ最適化の開始
  const startHyperparameterOptimization = async () => {
    setIsLoading(true);
    try {
      console.log('Starting hyperparameter optimization...');
      await new Promise(resolve => setTimeout(resolve, 5000)); // シミュレーション
      console.log('Hyperparameter optimization completed');
      loadHistoryData();
    } catch (error) {
      console.error('Error in hyperparameter optimization:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // リアルタイム学習の開始
  const startRealTimeLearning = async () => {
    setIsLoading(true);
    try {
      console.log('Starting real-time learning...');
      await new Promise(resolve => setTimeout(resolve, 2000)); // シミュレーション
      console.log('Real-time learning completed');
      loadHistoryData();
    } catch (error) {
      console.error('Error in real-time learning:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isActive) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <div className="text-center text-gray-400">
          <Brain size={48} className="mx-auto mb-4 opacity-50" />
          <p>高度学習システムが無効です</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ヘッダー */}
      <div className="bg-gradient-to-r from-indigo-800/50 to-purple-800/50 backdrop-blur-sm rounded-xl p-6 border border-indigo-700/30">
        <div className="flex items-center gap-3 mb-4">
          <Brain size={24} className="text-indigo-400" />
          <h2 className="text-xl font-bold text-white tracking-wide">高度学習システム</h2>
        </div>
        <p className="text-gray-300 tracking-wide">
          継続学習、アンサンブル学習、転移学習、ハイパーパラメータ最適化、リアルタイム学習を統合管理します。
        </p>
      </div>

      {/* タブナビゲーション */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview', label: '概要', icon: BarChart3 },
            { id: 'continuous', label: '継続学習', icon: TrendingUp },
            { id: 'ensemble', label: 'アンサンブル', icon: Network },
            { id: 'transfer', label: '転移学習', icon: Layers },
            { id: 'hyperparameter', label: 'ハイパーパラメータ', icon: Settings },
            { id: 'realtime', label: 'リアルタイム', icon: Zap }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                activeTab === tab.id
                  ? 'bg-indigo-500/20 border-indigo-500/30 text-indigo-400'
                  : 'bg-gray-700/30 border-gray-600/30 text-gray-400 hover:bg-gray-700/50'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* タブコンテンツ */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* システム概要 */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">システム概要</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-gray-700/30 rounded-lg">
                <Brain size={32} className="mx-auto mb-2 text-indigo-400" />
                <div className="text-lg font-bold text-white">継続学習</div>
                <div className="text-sm text-gray-400">新しいデータで自動更新</div>
              </div>
              
              <div className="text-center p-4 bg-gray-700/30 rounded-lg">
                <Network size={32} className="mx-auto mb-2 text-green-400" />
                <div className="text-lg font-bold text-white">アンサンブル</div>
                <div className="text-sm text-gray-400">複数モデルの組み合わせ</div>
              </div>
              
              <div className="text-center p-4 bg-gray-700/30 rounded-lg">
                <Layers size={32} className="mx-auto mb-2 text-blue-400" />
                <div className="text-lg font-bold text-white">転移学習</div>
                <div className="text-sm text-gray-400">事前訓練済みモデルの活用</div>
              </div>
              
              <div className="text-center p-4 bg-gray-700/30 rounded-lg">
                <Settings size={32} className="mx-auto mb-2 text-yellow-400" />
                <div className="text-lg font-bold text-white">最適化</div>
                <div className="text-sm text-gray-400">自動ハイパーパラメータ調整</div>
              </div>
              
              <div className="text-center p-4 bg-gray-700/30 rounded-lg">
                <Zap size={32} className="mx-auto mb-2 text-purple-400" />
                <div className="text-lg font-bold text-white">リアルタイム</div>
                <div className="text-sm text-gray-400">継続的な学習改善</div>
              </div>
              
              <div className="text-center p-4 bg-gray-700/30 rounded-lg">
                <Cpu size={32} className="mx-auto mb-2 text-red-400" />
                <div className="text-lg font-bold text-white">統合管理</div>
                <div className="text-sm text-gray-400">全システムの一元管理</div>
              </div>
            </div>
          </div>

          {/* 現在の状態 */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">現在の状態</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-md font-medium text-white mb-3">学習履歴</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <span className="text-gray-300">総学習回数</span>
                    <span className="text-white font-medium">{learningHistory.length}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <span className="text-gray-300">最終更新</span>
                    <span className="text-white font-medium">
                      {learningHistory.length > 0 
                        ? new Date(learningHistory[learningHistory.length - 1].timestamp).toLocaleString('ja-JP')
                        : 'なし'
                      }
                    </span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="text-md font-medium text-white mb-3">モデル性能</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <span className="text-gray-300">アクティブモデル</span>
                    <span className="text-white font-medium">{modelPerformances.length}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <span className="text-gray-300">平均精度</span>
                    <span className="text-white font-medium">
                      {modelPerformances.length > 0
                        ? (modelPerformances.reduce((sum, p) => sum + p.accuracy, 0) / modelPerformances.length * 100).toFixed(1) + '%'
                        : '0%'
                      }
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* クイックアクション */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">クイックアクション</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <button
                onClick={startContinuousLearning}
                disabled={isLoading}
                className="flex items-center gap-3 p-4 bg-indigo-500/20 border border-indigo-500/30 rounded-lg hover:bg-indigo-500/30 transition-colors disabled:opacity-50"
              >
                <Play size={20} className="text-indigo-400" />
                <div className="text-left">
                  <div className="text-white font-medium">継続学習開始</div>
                  <div className="text-sm text-indigo-300">新しいデータで更新</div>
                </div>
              </button>
              
              <button
                onClick={startEnsembleLearning}
                disabled={isLoading}
                className="flex items-center gap-3 p-4 bg-green-500/20 border border-green-500/30 rounded-lg hover:bg-green-500/30 transition-colors disabled:opacity-50"
              >
                <Network size={20} className="text-green-400" />
                <div className="text-left">
                  <div className="text-white font-medium">アンサンブル学習</div>
                  <div className="text-sm text-green-300">複数モデルで予測</div>
                </div>
              </button>
              
              <button
                onClick={startTransferLearning}
                disabled={isLoading}
                className="flex items-center gap-3 p-4 bg-blue-500/20 border border-blue-500/30 rounded-lg hover:bg-blue-500/30 transition-colors disabled:opacity-50"
              >
                <Layers size={20} className="text-blue-400" />
                <div className="text-left">
                  <div className="text-white font-medium">転移学習</div>
                  <div className="text-sm text-blue-300">事前訓練済みモデル活用</div>
                </div>
              </button>
              
              <button
                onClick={startHyperparameterOptimization}
                disabled={isLoading}
                className="flex items-center gap-3 p-4 bg-yellow-500/20 border border-yellow-500/30 rounded-lg hover:bg-yellow-500/30 transition-colors disabled:opacity-50"
              >
                <Settings size={20} className="text-yellow-400" />
                <div className="text-left">
                  <div className="text-white font-medium">最適化実行</div>
                  <div className="text-sm text-yellow-300">ハイパーパラメータ調整</div>
                </div>
              </button>
              
              <button
                onClick={startRealTimeLearning}
                disabled={isLoading}
                className="flex items-center gap-3 p-4 bg-purple-500/20 border border-purple-500/30 rounded-lg hover:bg-purple-500/30 transition-colors disabled:opacity-50"
              >
                <Zap size={20} className="text-purple-400" />
                <div className="text-left">
                  <div className="text-white font-medium">リアルタイム学習</div>
                  <div className="text-sm text-purple-300">継続的な改善</div>
                </div>
              </button>
              
              <button
                onClick={loadHistoryData}
                disabled={isLoading}
                className="flex items-center gap-3 p-4 bg-gray-500/20 border border-gray-500/30 rounded-lg hover:bg-gray-500/30 transition-colors disabled:opacity-50"
              >
                <RotateCcw size={20} className="text-gray-400" />
                <div className="text-left">
                  <div className="text-white font-medium">データ更新</div>
                  <div className="text-sm text-gray-300">最新情報を取得</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'continuous' && (
        <div className="space-y-6">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">継続学習の設定</h3>
            
            {configs?.continuousLearning && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                  <span className="text-gray-300">有効化</span>
                  <span className={`px-2 py-1 rounded text-sm font-medium ${
                    configs.continuousLearning.enabled 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {configs.continuousLearning.enabled ? '有効' : '無効'}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">更新頻度</div>
                    <div className="text-white font-medium">
                      {configs.continuousLearning.updateFrequency} セッションごと
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">最小データポイント</div>
                    <div className="text-white font-medium">
                      {configs.continuousLearning.minDataPoints} ポイント
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">検証データ割合</div>
                    <div className="text-white font-medium">
                      {configs.continuousLearning.validationSplit * 100}%
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">学習率減衰</div>
                    <div className="text-white font-medium">
                      {configs.continuousLearning.learningRateDecay}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'ensemble' && (
        <div className="space-y-6">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">アンサンブル学習の設定</h3>
            
            {configs?.ensemble && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                  <span className="text-gray-300">有効化</span>
                  <span className={`px-2 py-1 rounded text-sm font-medium ${
                    configs.ensemble.enabled 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {configs.ensemble.enabled ? '有効' : '無効'}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">投票方法</div>
                    <div className="text-white font-medium capitalize">
                      {configs.ensemble.votingMethod}
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">重み最適化</div>
                    <span className={`px-2 py-1 rounded text-sm font-medium ${
                      configs.ensemble.weightOptimization 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {configs.ensemble.weightOptimization ? '有効' : '無効'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'transfer' && (
        <div className="space-y-6">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">転移学習の設定</h3>
            
            {configs?.transferLearning && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                  <span className="text-gray-300">有効化</span>
                  <span className={`px-2 py-1 rounded text-sm font-medium ${
                    configs.transferLearning.enabled 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {configs.transferLearning.enabled ? '有効' : '無効'}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">ベースモデル</div>
                    <div className="text-white font-medium">
                      {configs.transferLearning.baseModel}
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">微調整層数</div>
                    <div className="text-white font-medium">
                      {configs.transferLearning.fineTuningLayers} 層
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'hyperparameter' && (
        <div className="space-y-6">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">ハイパーパラメータ最適化の設定</h3>
            
            {configs?.hyperparameter && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                  <span className="text-gray-300">有効化</span>
                  <span className={`px-2 py-1 rounded text-sm font-medium ${
                    configs.hyperparameter.enabled 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {configs.hyperparameter.enabled ? '有効' : '無効'}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">最適化方法</div>
                    <div className="text-white font-medium capitalize">
                      {configs.hyperparameter.optimizationMethod}
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">最大試行回数</div>
                    <div className="text-white font-medium">
                      {configs.hyperparameter.maxTrials} 回
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'realtime' && (
        <div className="space-y-6">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">リアルタイム学習の設定</h3>
            
            {configs?.realTime && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                  <span className="text-gray-300">有効化</span>
                  <span className={`px-2 py-1 rounded text-sm font-medium ${
                    configs.realTime.enabled 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {configs.realTime.enabled ? '有効' : '無効'}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">更新間隔</div>
                    <div className="text-white font-medium">
                      {Math.round(configs.realTime.updateInterval / 1000)} 秒
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">忘却係数</div>
                    <div className="text-white font-medium">
                      {configs.realTime.forgettingFactor}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ローディング表示 */}
      {isLoading && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700/30">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-400 mx-auto mb-4"></div>
              <p className="text-white">処理中...</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedLearningPanel;
