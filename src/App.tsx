import React, { useState, useEffect } from 'react';
import { Brain, Eye, Keyboard, Mouse, Heart, Settings, BarChart3, Clock, TrendingUp, Target, Zap, Database, Bell, Coffee, Cpu, Globe } from 'lucide-react';
import Header from './components/Header';
import FocusScorePanel from './components/FocusScorePanel';
import RealTimeMetrics from './components/RealTimeMetrics';
import HistoryChart from './components/HistoryChart';
import AppAnalysis from './components/AppAnalysis';
import InsightsPanel from './components/InsightsPanel';
import PrivacySettings from './components/PrivacySettings';
import { KeyboardMetrics } from './components/KeyboardMetrics';
import WebcamTracker from './components/WebcamTracker';
import GazeAnalysis from './components/GazeAnalysis';
import SessionHistoryManager from './components/SessionHistoryManager';
import NotificationSettings from './components/NotificationSettings';
import NotificationHistory from './components/NotificationHistory';
import SmartBreakPanel from './components/SmartBreakPanel';
import AILearningCoachPanel from './components/AILearningCoachPanel';
import AdvancedLearningPanel from './components/AdvancedLearningPanel';
import NextGenLearningPanel from './components/NextGenLearningPanel';
import LanguageToggle from './components/LanguageToggle';
import useFocusData from './hooks/useFocusData';

function AppContent() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'history' | 'sessions' | 'smartbreak' | 'aicoach' | 'advancedlearning' | 'nextgenlearning' | 'notifications' | 'apps' | 'insights' | 'settings' | 'webcam'>('dashboard');
  const [isCollecting, setIsCollecting] = useState(true);
  const [isWebcamActive, setIsWebcamActive] = useState(false);
  
  // 資格集中度データの管理
  const { 
    data: focusData, 
    isConnected, 
    connectionStatus, 
    updateWebcamData,
    webcamStatus 
  } = useFocusData();

  // データ収集の制御
  const toggleDataCollection = (enabled: boolean) => {
    setIsCollecting(enabled);
    // 実際の実装では、データ収集システムの開始/停止も制御
  };

  // Webカメラの制御
  const toggleWebcam = (active: boolean) => {
    setIsWebcamActive(active);
    if (!active) {
      // Webカメラを停止した場合、シミュレーションモードに戻す
      // これはuseFocusDataフックで自動的に処理されます
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'ダッシュボード', icon: BarChart3 },
    { id: 'webcam', label: '視線追跡', icon: Eye },
    { id: 'history', label: '履歴分析', icon: Clock },
    { id: 'sessions', label: 'セッション履歴', icon: Database },
    { id: 'smartbreak', label: 'スマート休憩', icon: Coffee },
    { id: 'aicoach', label: 'AI学習コーチ', icon: Brain },
    { id: 'advancedlearning', label: '高度学習システム', icon: Cpu },
    { id: 'nextgenlearning', label: '次世代学習システム', icon: Globe },
    { id: 'notifications', label: '通知設定', icon: Bell },
    { id: 'apps', label: 'アプリ分析', icon: TrendingUp },
    { id: 'insights', label: 'インサイト', icon: Target },
    { id: 'settings', label: '設定', icon: Settings },
  ];

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <FocusScorePanel 
                score={focusData.metrics.overall.score} 
                isCollecting={isCollecting && isConnected}
                connectionStatus={connectionStatus}
                webcamStatus={webcamStatus}
              />
            </div>
            <div className="lg:col-span-2">
              <RealTimeMetrics 
                focusData={focusData}
                isConnected={isConnected}
                connectionStatus={connectionStatus}
                webcamStatus={webcamStatus}
              />
            </div>
            <div className="lg:col-span-3">
              <HistoryChart />
            </div>
          </div>
        );
      case 'webcam':
        return (
          <div className="space-y-6">
            <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-8 shadow-2xl">
              <div className="flex items-center gap-3 mb-4">
                <Eye size={24} className="text-blue-400" />
                <h2 className="text-xl font-bold text-gray-100 tracking-wide">視線追跡システム</h2>
              </div>
              <p className="text-gray-400 tracking-wide">
                リアルタイムでの視線追跡、瞳孔サイズ、目の開閉状態を分析します。
              </p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <WebcamTracker
                isActive={isWebcamActive}
                onToggleActive={toggleWebcam}
                onDataUpdate={updateWebcamData}
              />
              
              <GazeAnalysis
                gazeHistory={focusData.metrics.visual.gazeHeatmap.map(point => ({
                  ...point,
                  timestamp: Date.now()
                }))}
                faceData={focusData.metrics.visual.faceConfidence > 0 ? {
                  confidence: focusData.metrics.visual.faceConfidence / 100,
                  landmarks: [
                    { x: 0, y: 0, type: 'left_eye' },
                    { x: 0, y: 0, type: 'right_eye' },
                    { x: 0, y: 0, type: 'nose' },
                    { x: 0, y: 0, type: 'left_mouth' },
                    { x: 0, y: 0, type: 'right_mouth' }
                  ]
                } : null}
                eyeData={webcamStatus === 'active' ? {
                  left: { 
                    pupil: focusData.metrics.visual.pupil / 100, 
                    openness: 0.8 
                  },
                  right: { 
                    pupil: focusData.metrics.visual.pupil / 100, 
                    openness: 0.8 
                  }
                } : null}
                isActive={isWebcamActive}
              />
            </div>
            
            {/* 視線追跡の詳細情報 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-6 shadow-2xl">
                <h3 className="text-lg font-semibold text-gray-100 mb-4 tracking-wide">精度</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">顔検出</span>
                    <span className="font-medium text-gray-100">
                      {focusData.metrics.visual.faceConfidence}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">視線追跡</span>
                    <span className="font-medium text-gray-100">
                      {focusData.metrics.visual.eyeTrackingQuality}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">瞳孔サイズ</span>
                    <span className="font-medium text-gray-100">
                      {Math.round(focusData.metrics.visual.pupil)}%
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-6 shadow-2xl">
                <h3 className="text-lg font-semibold text-gray-100 mb-4 tracking-wide">動き分析</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">サカサカ</span>
                    <span className="font-medium text-gray-100">
                      {focusData.metrics.visual.saccades}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">視線固定</span>
                    <span className="font-medium text-gray-100">
                      {Math.round(focusData.metrics.visual.fixationDuration)}ms
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">瞬き</span>
                    <span className="font-medium text-gray-100">
                      {focusData.metrics.visual.blinks}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-6 shadow-2xl">
                <h3 className="text-lg font-semibold text-gray-100 mb-4 tracking-wide">リアルタイム統計</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">ゲイズポイント</span>
                    <span className="font-medium text-gray-100">
                      {focusData.metrics.visual.gazeHeatmap.length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">集中時間</span>
                    <span className="font-medium text-gray-100">
                      {Math.floor(focusData.metrics.visual.focusTime / 60)}分
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">最終更新</span>
                    <span className="font-medium text-gray-100">
                      {focusData.metrics.overall.lastUpdate.toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* 高度な機能の説明 */}
            <div className="bg-gradient-to-r from-blue-950/30 to-purple-950/30 backdrop-blur-xl rounded-2xl border border-blue-700/30 p-8 shadow-2xl">
              <h3 className="text-lg font-semibold text-blue-100 mb-4 tracking-wide">高度な機能</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                      <Brain size={16} className="text-white" />
                    </div>
                    <div>
                      <div className="font-medium text-blue-100">AI検出</div>
                      <div className="text-sm text-blue-200">リアルタイムでの顔検出とランドマーク検出</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                      <Eye size={16} className="text-white" />
                    </div>
                    <div>
                      <div className="font-medium text-purple-100">瞳孔追跡</div>
                      <div className="text-sm text-purple-200">瞳孔サイズと開閉状態のリアルタイム分析</div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
                      <Target size={16} className="text-white" />
                    </div>
                    <div>
                      <div className="font-medium text-emerald-100">ゲイズヒートマップ</div>
                      <div className="text-sm text-emerald-200">視線の分布を可視化</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-yellow-600 rounded-lg flex items-center justify-center">
                      <Zap size={16} className="text-white" />
                    </div>
                    <div>
                      <div className="font-medium text-yellow-100">パターン分析</div>
                      <div className="text-sm text-yellow-200">視線のパターンや動きを分析</div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        );
      case 'history':
        return <HistoryChart detailed />;
              case 'sessions':
          return (
            <div className="space-y-6">
              <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-8 shadow-2xl">
                <div className="flex items-center gap-3 mb-4">
                  <Database size={24} className="text-blue-400" />
                  <h2 className="text-xl font-bold text-gray-100 tracking-wide">セッション履歴管理</h2>
                </div>
                <p className="text-gray-400 tracking-wide">
                  学習セッションの履歴を管理し、過去の学習パターンを分析できます。
                </p>
              </div>
              
              <SessionHistoryManager
                isActive={true}
                onSessionSelect={(session) => {
                  console.log('Selected session:', session);
                  // セッション詳細の表示や編集機能を追加できます
                }}
              />
            </div>
          );
        case 'smartbreak':
          return (
            <div className="space-y-6">
              <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-8 shadow-2xl">
                <div className="flex items-center gap-3 mb-4">
                  <Coffee size={24} className="text-green-400" />
                  <h2 className="text-xl font-bold text-gray-100 tracking-wide">スマート休憩システム</h2>
                </div>
                <p className="text-gray-400 tracking-wide">
                  集中度、目の疲労度、学習時間に基づいて最適な休憩タイミングとアクティビティを提案します。
                </p>
              </div>
              
              <SmartBreakPanel
                isActive={true}
                focusScore={75}
                eyeStrain={45}
                learningTime={45}
                blinkRate={18}
              />
            </div>
          );
                          case 'aicoach':
                    return (
                      <div className="space-y-6">
                        <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-8 shadow-2xl">
                          <div className="flex items-center gap-3 mb-4">
                            <Brain size={24} className="text-purple-400" />
                            <h2 className="text-xl font-bold text-gray-100 tracking-wide">AI学習コーチ</h2>
                          </div>
                          <p className="text-gray-400 tracking-wide">
                            あなたの学習パターンを分析し、個別化された学習戦略と環境最適化を提案します。
                          </p>
                        </div>
                        
                        <AILearningCoachPanel
                          isActive={true}
                          userId="user_001"
                        />
                      </div>
                    );
                  case 'advancedlearning':
                    return (
                      <div className="space-y-6">
                        <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-8 shadow-2xl">
                          <div className="flex items-center gap-3 mb-4">
                            <Cpu size={24} className="text-indigo-400" />
                            <h2 className="text-xl font-bold text-gray-100 tracking-wide">高度学習システム</h2>
                          </div>
                          <p className="text-gray-400 tracking-wide">
                            継続学習、アンサンブル学習、転移学習、ハイパーパラメータ最適化、リアルタイム学習を統合管理します。
                          </p>
                        </div>
                        
                        <AdvancedLearningPanel
                          isActive={true}
                        />
                      </div>
                    );
                  case 'nextgenlearning':
                    return (
                      <div className="space-y-6">
                        <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-8 shadow-2xl">
                          <div className="flex items-center gap-3 mb-4">
                            <Globe size={24} className="text-emerald-400" />
                            <h2 className="text-xl font-bold text-gray-100 tracking-wide">次世代学習システム</h2>
                          </div>
                          <p className="text-gray-400 tracking-wide">
                            分散学習、メタ学習、強化学習、フェデレーテッド学習、自動機械学習を統合した次世代の機械学習システムです。
                          </p>
                        </div>
                        
                        <NextGenLearningPanel
                          isActive={true}
                        />
                      </div>
                    );
        case 'notifications':
          return (
            <div className="space-y-6">
              <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-8 shadow-2xl">
                <div className="flex items-center gap-3 mb-4">
                  <Bell size={24} className="text-blue-400" />
                  <h2 className="text-xl font-bold text-gray-100 tracking-wide">通知システム</h2>
                </div>
                <p className="text-gray-400 tracking-wide">
                  集中度アラート、休憩リマインダー、目標達成通知などの設定と履歴を管理できます。
                </p>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <NotificationSettings isActive={true} />
                <NotificationHistory isActive={true} />
              </div>
            </div>
          );
        case 'apps':
          return <AppAnalysis />;
      case 'insights':
        return <InsightsPanel />;
              case 'settings':
          return <PrivacySettings 
            isOpen={true}
            onClose={() => {}}
            isCollecting={isCollecting} 
            onToggleCollection={toggleDataCollection}
            connectionStatus={connectionStatus}
            webcamStatus={webcamStatus}
          />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <Header />
      
      <div className="flex">
        {/* Sidebar Navigation */}
        <div className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-72 bg-gray-950/95 backdrop-blur-xl border-r border-gray-800/50 z-10">
          <nav className="p-6">
            <div className="space-y-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentView(item.id as any)}
                    className={`w-full flex items-center gap-4 px-5 py-4 rounded-xl text-left transition-all duration-300 group ${
                      currentView === item.id
                        ? 'bg-gradient-to-r from-gray-800 to-gray-700 text-gray-100 shadow-lg border border-gray-700/50'
                        : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 border border-transparent'
                    }`}
                  >
                    <Icon size={22} className={`transition-colors ${currentView === item.id ? 'text-gray-300' : 'group-hover:text-gray-300'}`} />
                    <span className="font-medium text-sm tracking-wide">{item.label}</span>
                    
                    {/* Webカメラの状態インジケーター */}
                    {item.id === 'webcam' && webcamStatus === 'active' && (
                      <div className="ml-auto">
                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </nav>
          
          {/* Status Indicator */}
          <div className="absolute bottom-6 left-6 right-6">
            <div className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm backdrop-blur-sm border ${
              isCollecting && isConnected
                ? 'bg-emerald-950/30 text-emerald-300 border-emerald-800/30' 
                : 'bg-gray-800/30 text-gray-400 border-gray-700/30'
            }`}>
              <div className={`w-2.5 h-2.5 rounded-full ${
                isCollecting && isConnected ? 'bg-emerald-400 animate-pulse shadow-lg shadow-emerald-400/50' : 'bg-gray-500'
              }`} />
              <span className="font-medium tracking-wide">
                {!isConnected ? '接続エラー' : isCollecting ? 'データ収集中' : 'データ収集停止'}
              </span>
            </div>
            
            {/* Webカメラステータス */}
            {webcamStatus !== 'inactive' && (
              <div className={`mt-3 flex items-center gap-3 px-4 py-3 rounded-xl text-sm backdrop-blur-sm border ${
                webcamStatus === 'active' 
                  ? 'bg-blue-950/30 text-blue-300 border-blue-800/30' 
                  : webcamStatus === 'error'
                  ? 'bg-red-950/30 text-red-300 border-red-800/30'
                  : 'bg-yellow-950/30 text-yellow-300 border-yellow-800/30'
              }`}>
                <div className={`w-2.5 h-2.5 rounded-full ${
                  webcamStatus === 'active' ? 'bg-blue-400 animate-pulse' :
                  webcamStatus === 'error' ? 'bg-red-400' : 'bg-yellow-400'
                }`} />
                <span className="font-medium tracking-wide">
                  {webcamStatus === 'active' ? 'アクティブ' :
                   webcamStatus === 'error' ? 'エラー' : '接続中'}
                </span>
              </div>
            )}
            
            {/* 言語切り替え */}
            <div className="mt-3">
              <LanguageToggle />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="ml-72 flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  return <AppContent />;
}

export default App;