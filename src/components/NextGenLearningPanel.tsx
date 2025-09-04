import React, { useState, useEffect, useCallback } from 'react';
import { 
  Brain, 
  Network, 
  Layers, 
  Zap, 
  Settings, 
  BarChart3, 
  Activity,
  Play,
  Pause,
  RotateCcw,
  Cpu,
  Shield,
  Globe,
  Target,
  TrendingUp,
  Users,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  CheckCircle,
  AlertTriangle,
  Info,
  Clock,
  Database,
  Server,
  Smartphone,
  Monitor
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { distributedLearningService } from '../services/DistributedLearningService';

interface NextGenLearningPanelProps {
  isActive: boolean;
}

const NextGenLearningPanel: React.FC<NextGenLearningPanelProps> = ({ isActive }) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'overview' | 'distributed' | 'meta' | 'reinforcement' | 'federated' | 'automl'>('overview');
  const [configs, setConfigs] = useState<any>(null);
  const [devices, setDevices] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSynchronizing, setIsSynchronizing] = useState(false);
  const [visibleTabs, setVisibleTabs] = useState<{ [key: string]: boolean }>({
    overview: true,
    distributed: true,
    meta: true,
    reinforcement: true,
    federated: true,
    automl: true,
  });

  // 設定の読み込み
  const loadConfigs = useCallback(async () => {
    if (!isActive) return;
    
    try {
      const config = distributedLearningService.getConfig();
      setConfigs({ distributed: config });
    } catch (error) {
      console.error('Failed to load configs:', error);
    }
  }, [isActive]);

  // データの読み込み
  const loadData = useCallback(async () => {
    if (!isActive) return;
    
    try {
      const nodes = distributedLearningService.getAllNodes();
      const sharedData = distributedLearningService.getSharedData();
      
      // 古いデバイス/タスク構造に合わせて変換
      const devices = nodes.map(node => ({
        id: node.id,
        name: `Node ${node.id}`,
        type: 'desktop' as const,
        capabilities: {
          gpu: true,
          memory: 8192,
          computePower: 1.0,
          networkSpeed: 100
        },
        status: node.status === 'active' ? 'online' : 'offline',
        lastSeen: node.lastSync,
        performance: {
          accuracy: 0.7 + Math.random() * 0.2,
          loss: 0.3 - Math.random() * 0.2,
          trainingTime: 0,
          dataProcessed: node.contribution
        }
      }));
      
      const tasks = sharedData.map((data, index) => ({
        id: `task_${index}`,
        type: 'classification' as const,
        priority: 'medium' as const,
        status: 'completed' as const,
        assignedDevices: [data.nodeId],
        progress: 100,
        startTime: data.timestamp - 300000,
        estimatedCompletion: data.timestamp,
        dependencies: [],
        metadata: {}
      }));
      
      setDevices(devices);
      setTasks(tasks);
      setIsSynchronizing(false); // 軽量実装では常にfalse
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  }, [isActive]);

  // 初回データ読み込み
  useEffect(() => {
    loadConfigs();
    loadData();
  }, [loadConfigs, loadData]);

  // 定期的なデータ更新
  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(loadData, 10000); // 10秒ごとに更新
    return () => clearInterval(interval);
  }, [isActive, loadData]);

  // 分散学習タスクの作成
  const createDistributedTask = async () => {
    setIsLoading(true);
    try {
      // 軽量な実装では実際のタスク作成は行わない
      console.log('Creating distributed task (simulation)...');
      await new Promise(resolve => setTimeout(resolve, 2000)); // シミュレーション
      
      // 新しいタスクをローカルで作成
      const newTask = {
        id: `task_${Date.now()}`,
        type: 'classification' as const,
        priority: 'medium' as const,
        status: 'running' as const,
        assignedDevices: devices.map(d => d.id),
        progress: 0,
        startTime: Date.now(),
        estimatedCompletion: Date.now() + 300000, // 5分後
        dependencies: [],
        metadata: {}
      };
      
      setTasks(prev => [...prev, newTask]);
      console.log(`Created distributed task: ${newTask.id}`);
      loadData();
    } catch (error) {
      console.error('Error creating distributed task:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // メタ学習の開始
  const startMetaLearning = async () => {
    setIsLoading(true);
    try {
      console.log('Starting meta learning...');
      await new Promise(resolve => setTimeout(resolve, 3000)); // シミュレーション
      console.log('Meta learning completed');
      loadData();
    } catch (error) {
      console.error('Error in meta learning:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 強化学習の開始
  const startReinforcementLearning = async () => {
    setIsLoading(true);
    try {
      console.log('Starting reinforcement learning...');
      await new Promise(resolve => setTimeout(resolve, 4000)); // シミュレーション
      console.log('Reinforcement learning completed');
      loadData();
    } catch (error) {
      console.error('Error in reinforcement learning:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // フェデレーテッド学習の開始
  const startFederatedLearning = async () => {
    setIsLoading(true);
    try {
      console.log('Starting federated learning...');
      await new Promise(resolve => setTimeout(resolve, 5000)); // シミュレーション
      console.log('Federated learning completed');
      loadData();
    } catch (error) {
      console.error('Error in federated learning:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 自動機械学習の開始
  const startAutoML = async () => {
    setIsLoading(true);
    try {
      console.log('Starting AutoML...');
      await new Promise(resolve => setTimeout(resolve, 6000)); // シミュレーション
      console.log('AutoML completed');
      loadData();
    } catch (error) {
      console.error('Error in AutoML:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // デバイスの登録
  const registerMockDevice = () => {
    const mockDevice = {
      id: `device_${Date.now()}`,
      name: `Mock Device ${devices.length + 1}`,
      type: ['desktop', 'mobile', 'tablet'][Math.floor(Math.random() * 3)] as any,
      capabilities: {
        gpu: Math.random() > 0.5,
        memory: Math.floor(Math.random() * 16384) + 2048, // 2GB-18GB
        computePower: Math.random() * 0.8 + 0.2, // 0.2-1.0
        networkSpeed: Math.floor(Math.random() * 900) + 100 // 100-1000 Mbps
      },
      status: 'online' as const,
      lastSeen: Date.now(),
      performance: {
        accuracy: Math.random() * 0.3 + 0.7,
        loss: Math.random() * 0.4 + 0.1,
        trainingTime: 0,
        dataProcessed: 0
      }
    };
    
    // 軽量な実装ではローカルでデバイスを管理
    setDevices(prev => [...prev, mockDevice]);
    loadData();
  };

  const toggleTabVisibility = (tabId: string) => {
    setVisibleTabs(prev => ({
      ...prev,
      [tabId]: !prev[tabId]
    }));
  };

  const showBasicTabs = () => {
    setVisibleTabs({
      overview: true,
      distributed: true,
      meta: true,
      reinforcement: true,
      federated: true,
      automl: true,
    });
  };

  const showAllTabs = () => {
    setVisibleTabs({
      overview: true,
      distributed: true,
      meta: true,
      reinforcement: true,
      federated: true,
      automl: true,
    });
  };

  if (!isActive) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <div className="text-center text-gray-400">
          <Brain size={48} className="mx-auto mb-4 opacity-50" />
          <p>次世代学習システムが無効です</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ヘッダー */}
      <div className="bg-gradient-to-r from-emerald-800/50 to-teal-800/50 backdrop-blur-sm rounded-xl p-6 border border-emerald-700/30">
        <div className="flex items-center gap-3 mb-4">
          <Brain size={24} className="text-emerald-400" />
          <h2 className="text-xl font-bold text-white tracking-wide">次世代学習システム</h2>
        </div>
        <p className="text-gray-300 tracking-wide">
          分散学習、メタ学習、強化学習、フェデレーテッド学習、自動機械学習を統合した次世代の機械学習システムです。
        </p>
      </div>

      {/* タブナビゲーション */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
        <div className="flex flex-wrap items-center gap-4">
          {/* タブ表示切り替えボタン */}
          <div className="flex gap-2">
            <button
              onClick={showBasicTabs}
              className="px-3 py-1 text-xs bg-blue-500/20 border border-blue-500/30 text-blue-400 rounded hover:bg-blue-500/30 transition-colors"
            >
              基本表示
            </button>
            <button
              onClick={showAllTabs}
              className="px-3 py-1 text-xs bg-green-500/20 border border-green-500/30 text-green-400 rounded hover:bg-green-500/30 transition-colors"
            >
              全表示
            </button>
          </div>
          
          {/* タブ */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'overview', label: '概要', icon: BarChart3 },
              { id: 'distributed', label: '分散学習', icon: Network },
              { id: 'meta', label: 'メタ学習', icon: Layers },
              { id: 'reinforcement', label: '強化学習', icon: Zap },
              { id: 'federated', label: 'フェデレーテッド', icon: Shield },
              { id: 'automl', label: '自動機械学習', icon: Cpu }
            ].map((tab) => (
              visibleTabs[tab.id] && (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                    activeTab === tab.id
                      ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
                      : 'bg-gray-700/30 border-gray-600/30 text-gray-400 hover:bg-gray-700/50'
                  }`}
                >
                  <tab.icon size={16} />
                  {tab.label}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleTabVisibility(tab.id);
                    }}
                    className="ml-2 p-1 hover:bg-gray-600/50 rounded transition-colors"
                    title="タブを非表示にする"
                  >
                    <EyeOff size={12} className="text-gray-400" />
                  </button>
                </button>
              )
            ))}
          </div>
          
          {/* 非表示タブの復元 */}
          {Object.entries(visibleTabs).some(([id, visible]) => !visible) && (
            <div className="flex gap-1">
              {Object.entries(visibleTabs)
                .filter(([id, visible]) => !visible)
                .map(([id]) => (
                  <button
                    key={id}
                    onClick={() => toggleTabVisibility(id)}
                    className="px-2 py-1 text-xs bg-gray-600/30 border border-gray-500/30 text-gray-400 rounded hover:bg-gray-600/50 transition-colors"
                    title={`${id}タブを表示する`}
                  >
                    <Eye size={12} />
                  </button>
                ))}
            </div>
          )}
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
                <Network size={32} className="mx-auto mb-2 text-emerald-400" />
                <div className="text-lg font-bold text-white">分散学習</div>
                <div className="text-sm text-gray-400">複数デバイス間での協調学習</div>
              </div>
              
              <div className="text-center p-4 bg-gray-700/30 rounded-lg">
                <Layers size={32} className="mx-auto mb-2 text-blue-400" />
                <div className="text-lg font-bold text-white">メタ学習</div>
                <div className="text-sm text-gray-400">学習方法自体の最適化</div>
              </div>
              
              <div className="text-center p-4 bg-gray-700/30 rounded-lg">
                <Zap size={32} className="mx-auto mb-2 text-yellow-400" />
                <div className="text-lg font-bold text-white">強化学習</div>
                <div className="text-sm text-gray-400">環境との相互作用による学習</div>
              </div>
              
              <div className="text-center p-4 bg-gray-700/30 rounded-lg">
                <Shield size={32} className="mx-auto mb-2 text-purple-400" />
                <div className="text-lg font-bold text-white">フェデレーテッド</div>
                <div className="text-sm text-gray-400">プライバシー保護された分散学習</div>
              </div>
              
              <div className="text-center p-4 bg-gray-700/30 rounded-lg">
                <Cpu size={32} className="mx-auto mb-2 text-red-400" />
                <div className="text-lg font-bold text-white">自動機械学習</div>
                <div className="text-sm text-gray-400">完全自動化された学習パイプライン</div>
              </div>
              
              <div className="text-center p-4 bg-gray-700/30 rounded-lg">
                <Globe size={32} className="mx-auto mb-2 text-indigo-400" />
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
                <h4 className="text-md font-medium text-white mb-3">デバイス情報</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <span className="text-gray-300">登録デバイス数</span>
                    <span className="text-white font-medium">{devices.length}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <span className="text-gray-300">オンラインデバイス</span>
                    <span className="text-white font-medium">
                      {devices.filter(d => d.status === 'online').length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <span className="text-gray-300">同期状態</span>
                    <span className={`px-2 py-1 rounded text-sm font-medium ${
                      isSynchronizing 
                        ? 'bg-yellow-500/20 text-yellow-400' 
                        : 'bg-green-500/20 text-green-400'
                    }`}>
                      {isSynchronizing ? '同期中' : '待機中'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="text-md font-medium text-white mb-3">タスク情報</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <span className="text-gray-300">総タスク数</span>
                    <span className="text-white font-medium">{tasks.length}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <span className="text-gray-300">実行中タスク</span>
                    <span className="text-white font-medium">
                      {tasks.filter(t => t.status === 'running').length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <span className="text-gray-300">完了タスク</span>
                    <span className="text-white font-medium">
                      {tasks.filter(t => t.status === 'completed').length}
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
                onClick={createDistributedTask}
                disabled={isLoading}
                className="flex items-center gap-3 p-4 bg-emerald-500/20 border border-emerald-500/30 rounded-lg hover:bg-emerald-500/30 transition-colors disabled:opacity-50"
              >
                <Network size={20} className="text-emerald-400" />
                <div className="text-left">
                  <div className="text-white font-medium">分散学習タスク作成</div>
                  <div className="text-sm text-emerald-300">新しい協調学習タスク</div>
                </div>
              </button>
              
              <button
                onClick={startMetaLearning}
                disabled={isLoading}
                className="flex items-center gap-3 p-4 bg-blue-500/20 border border-blue-500/30 rounded-lg hover:bg-blue-500/30 transition-colors disabled:opacity-50"
              >
                <Layers size={20} className="text-blue-400" />
                <div className="text-left">
                  <div className="text-white font-medium">メタ学習開始</div>
                  <div className="text-sm text-blue-300">学習方法の最適化</div>
                </div>
              </button>
              
              <button
                onClick={startReinforcementLearning}
                disabled={isLoading}
                className="flex items-center gap-3 p-4 bg-yellow-500/20 border border-yellow-500/30 rounded-lg hover:bg-yellow-500/30 transition-colors disabled:opacity-50"
              >
                <Zap size={20} className="text-yellow-400" />
                <div className="text-left">
                  <div className="text-white font-medium">強化学習開始</div>
                  <div className="text-sm text-yellow-300">環境との相互作用</div>
                </div>
              </button>
              
              <button
                onClick={startFederatedLearning}
                disabled={isLoading}
                className="flex items-center gap-3 p-4 bg-purple-500/20 border border-purple-500/30 rounded-lg hover:bg-purple-500/30 transition-colors disabled:opacity-50"
              >
                <Shield size={20} className="text-purple-400" />
                <div className="text-left">
                  <div className="text-white font-medium">フェデレーテッド学習</div>
                  <div className="text-sm text-purple-300">プライバシー保護学習</div>
                </div>
              </button>
              
              <button
                onClick={startAutoML}
                disabled={isLoading}
                className="flex items-center gap-3 p-4 bg-red-500/20 border border-red-500/30 rounded-lg hover:bg-red-500/30 transition-colors disabled:opacity-50"
              >
                <Cpu size={20} className="text-red-400" />
                <div className="text-left">
                  <div className="text-white font-medium">自動機械学習</div>
                  <div className="text-sm text-red-300">完全自動化パイプライン</div>
                </div>
              </button>
              
              <button
                onClick={registerMockDevice}
                disabled={isLoading}
                className="flex items-center gap-3 p-4 bg-gray-500/20 border border-gray-500/30 rounded-lg hover:bg-gray-500/30 transition-colors disabled:opacity-50"
              >
                <Server size={20} className="text-gray-400" />
                <div className="text-left">
                  <div className="text-white font-medium">モックデバイス登録</div>
                  <div className="text-sm text-gray-300">テスト用デバイス追加</div>
                </div>
              </button>
            </div>
          </div>

          {/* デバイス一覧 */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">登録デバイス一覧</h3>
            
            <div className="space-y-3">
              {devices.map((device) => (
                <div key={device.id} className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                  <div className="flex items-center gap-3">
                    {device.type === 'desktop' && <Monitor size={20} className="text-blue-400" />}
                    {device.type === 'mobile' && <Smartphone size={20} className="text-green-400" />}
                    {device.type === 'tablet' && <Tablet size={20} className="text-purple-400" />}
                    <div>
                      <div className="text-white font-medium">{device.name}</div>
                      <div className="text-sm text-gray-400">
                        {device.capabilities.gpu ? 'GPU有効' : 'GPU無効'} | 
                        メモリ: {Math.round(device.capabilities.memory / 1024)}GB | 
                        計算能力: {(device.capabilities.computePower * 100).toFixed(0)}%
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      device.status === 'online' 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {device.status === 'online' ? 'オンライン' : 'オフライン'}
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(device.lastSeen).toLocaleTimeString('ja-JP')}
                    </span>
                  </div>
                </div>
              ))}
              
              {devices.length === 0 && (
                <div className="text-center text-gray-400 py-8">
                  <Server size={48} className="mx-auto mb-4 opacity-50" />
                  <p>登録されたデバイスがありません</p>
                </div>
              )}
            </div>
          </div>

          {/* タスク一覧 */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">学習タスク一覧</h3>
            
            <div className="space-y-3">
              {tasks.map((task) => (
                <div key={task.id} className="p-3 bg-gray-700/30 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-white font-medium">{task.id}</div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      task.priority === 'critical' ? 'bg-red-500/20 text-red-400' :
                      task.priority === 'high' ? 'bg-orange-500/20 text-orange-400' :
                      task.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-blue-500/20 text-blue-400'
                    }`}>
                      {task.priority === 'critical' ? '緊急' :
                       task.priority === 'high' ? '高' :
                       task.priority === 'medium' ? '中' : '低'}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-400">タイプ:</span>
                      <span className="text-white ml-2 capitalize">{task.type}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">状態:</span>
                      <span className={`ml-2 px-2 py-1 rounded text-xs font-medium ${
                        task.status === 'running' ? 'bg-green-500/20 text-green-400' :
                        task.status === 'completed' ? 'bg-blue-500/20 text-blue-400' :
                        task.status === 'failed' ? 'bg-red-500/20 text-red-400' :
                        'bg-gray-500/20 text-gray-400'
                      }`}>
                        {task.status === 'running' ? '実行中' :
                         task.status === 'completed' ? '完了' :
                         task.status === 'failed' ? '失敗' : '待機中'}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400">進捗:</span>
                      <span className="text-white ml-2">{task.progress}%</span>
                    </div>
                  </div>
                  
                  <div className="mt-2">
                    <div className="w-full bg-gray-600 rounded-full h-2">
                      <div 
                        className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${task.progress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
              
              {tasks.length === 0 && (
                <div className="text-center text-gray-400 py-8">
                  <Target size={48} className="mx-auto mb-4 opacity-50" />
                  <p>実行中のタスクがありません</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'distributed' && (
        <div className="space-y-6">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">分散学習の設定</h3>
            
            {configs?.distributed && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                  <span className="text-gray-300">有効化</span>
                  <span className={`px-2 py-1 rounded text-sm font-medium ${
                    configs.distributed.enabled 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {configs.distributed.enabled ? '有効' : '無効'}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">最大デバイス数</div>
                    <div className="text-white font-medium">
                      {configs.distributed.maxDevices}
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">同期間隔</div>
                    <div className="text-white font-medium">
                      {Math.round(configs.distributed.synchronizationInterval / 1000)} 秒
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">集約方法</div>
                    <div className="text-white font-medium capitalize">
                      {configs.distributed.aggregationMethod}
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">通信プロトコル</div>
                    <div className="text-white font-medium uppercase">
                      {configs.distributed.communicationProtocol}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'meta' && (
        <div className="space-y-6">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">メタ学習の設定</h3>
            
            {configs?.meta && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                  <span className="text-gray-300">有効化</span>
                  <span className={`px-2 py-1 rounded text-sm font-medium ${
                    configs.meta.enabled 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {configs.meta.enabled ? '有効' : '無効'}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">メタ学習器タイプ</div>
                    <div className="text-white font-medium uppercase">
                      {configs.meta.metaLearnerType}
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">内側ループステップ</div>
                    <div className="text-white font-medium">
                      {configs.meta.innerLoopSteps}
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">外側ループステップ</div>
                    <div className="text-white font-medium">
                      {configs.meta.outerLoopSteps}
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">適応率</div>
                    <div className="text-white font-medium">
                      {configs.meta.adaptationRate}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'reinforcement' && (
        <div className="space-y-6">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">強化学習の設定</h3>
            
            {configs?.reinforcement && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                  <span className="text-gray-300">有効化</span>
                  <span className={`px-2 py-1 rounded text-sm font-medium ${
                    configs.reinforcement.enabled 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {configs.reinforcement.enabled ? '有効' : '無効'}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">アルゴリズム</div>
                    <div className="text-white font-medium uppercase">
                      {configs.reinforcement.algorithm}
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">環境タイプ</div>
                    <div className="text-white font-medium capitalize">
                      {configs.reinforcement.environmentType.replace('_', ' ')}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'federated' && (
        <div className="space-y-6">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">フェデレーテッド学習の設定</h3>
            
            {configs?.federated && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                  <span className="text-gray-300">有効化</span>
                  <span className={`px-2 py-1 rounded text-sm font-medium ${
                    configs.federated.enabled 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {configs.federated.enabled ? '有効' : '無効'}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">集約アルゴリズム</div>
                    <div className="text-white font-medium capitalize">
                      {configs.federated.aggregationAlgorithm}
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">通信ラウンド数</div>
                    <div className="text-white font-medium">
                      {configs.federated.communicationRounds}
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">ローカルエポック数</div>
                    <div className="text-white font-medium">
                      {configs.federated.localEpochs}
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">安全な集約</div>
                    <span className={`px-2 py-1 rounded text-sm font-medium ${
                      configs.federated.secureAggregation 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {configs.federated.secureAggregation ? '有効' : '無効'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'automl' && (
        <div className="space-y-6">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">自動機械学習の設定</h3>
            
            {configs?.autoML && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                  <span className="text-gray-300">有効化</span>
                  <span className={`px-2 py-1 rounded text-sm font-medium ${
                    configs.autoML.enabled 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {configs.autoML.enabled ? '有効' : '無効'}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">最適化アルゴリズム</div>
                    <div className="text-white font-medium capitalize">
                      {configs.autoML.optimizationAlgorithm}
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">最大試行回数</div>
                    <div className="text-white font-medium">
                      {configs.autoML.maxTrials}
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">時間制限</div>
                    <div className="text-white font-medium">
                      {Math.round(configs.autoML.timeLimit / 60000)} 分
                    </div>
                  </div>
                  
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">交差検証</div>
                    <span className={`px-2 py-1 rounded text-sm font-medium ${
                      configs.autoML.crossValidation 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {configs.autoML.crossValidation ? '有効' : '無効'}
                    </span>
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
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400 mx-auto mb-4"></div>
              <p className="text-white">処理中...</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Tabletアイコンの代替（lucide-reactに存在しない場合）
const Tablet = ({ size, className }: { size: number; className: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className}>
    <rect x="4" y="2" width="16" height="20" rx="2" ry="2"/>
    <line x1="12" y1="18" x2="12.01" y2="18"/>
  </svg>
);

export default NextGenLearningPanel;
