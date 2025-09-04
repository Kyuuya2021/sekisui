import React, { useState, useEffect, useRef } from 'react';
import { 
  Sun, 
  Volume2, 
  Thermometer, 
  Droplets, 
  Wind, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle, 
  Settings,
  BarChart3,
  Lightbulb
} from 'lucide-react';
import { 
  EnvironmentSensorService, 
  SensorData, 
  EnvironmentAssessment, 
  EnvironmentOptimization,
  SensorConfig 
} from '../services/EnvironmentSensorService';

interface EnvironmentMonitorProps {
  environmentSensorService?: EnvironmentSensorService;
  isActive: boolean;
  onToggleActive?: (active: boolean) => void;
}

export const EnvironmentMonitor: React.FC<EnvironmentMonitorProps> = ({
  environmentSensorService: externalService,
  isActive,
  onToggleActive
}) => {
  const [currentAssessment, setCurrentAssessment] = useState<EnvironmentAssessment | null>(null);
  const [optimizationProposals, setOptimizationProposals] = useState<EnvironmentOptimization[]>([]);
  const [sensorData, setSensorData] = useState<Record<string, SensorData[]>>({});
  const [sensorConfigs, setSensorConfigs] = useState<SensorConfig[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [selectedTimeRange, setSelectedTimeRange] = useState<number>(1); // 時間
  const [showOptimizationPanel, setShowOptimizationPanel] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const monitoringIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // 環境センサーサービスのインスタンス
  const service = externalService || new EnvironmentSensorService();

  useEffect(() => {
    if (isActive && !isMonitoring) {
      startMonitoring();
    } else if (!isActive && isMonitoring) {
      stopMonitoring();
    }

    return () => {
      stopMonitoring();
    };
  }, [isActive, isMonitoring]);

  const startMonitoring = () => {
    setIsMonitoring(true);
    
    // 環境センサーサービスの初期化
    service.initialize().then(() => {
      // センサー設定の取得
      setSensorConfigs(service.getAllSensorConfigs());
      
      // 環境監視の開始
      service.startMonitoring();
      
      // データ収集の開始
      startDataCollection();
      
      // 初期データの取得
      updateData();
    });
  };

  const stopMonitoring = () => {
    setIsMonitoring(false);
    
    if (monitoringIntervalRef.current) {
      clearInterval(monitoringIntervalRef.current);
      monitoringIntervalRef.current = null;
    }
    
    service.stopMonitoring();
  };

  const startDataCollection = () => {
    // 定期的にデータを更新
    monitoringIntervalRef.current = setInterval(() => {
      updateData();
    }, 5000); // 5秒ごとに更新
  };

  const updateData = () => {
    // センサーデータの取得
    const allData = service.getAllSensorData(selectedTimeRange);
    setSensorData(allData);
    
    // 環境評価の更新
    const assessment = service.assessEnvironment();
    setCurrentAssessment(assessment);
    
    // 最適化提案の更新
    const proposals = service.generateOptimizationProposals();
    setOptimizationProposals(proposals);
  };

  const getSensorIcon = (type: string) => {
    switch (type) {
      case 'brightness': return <Sun className="h-5 w-5" />;
      case 'noise': return <Volume2 className="h-5 w-5" />;
      case 'temperature': return <Thermometer className="h-5 w-5" />;
      case 'humidity': return <Droplets className="h-5 w-5" />;
      case 'air_quality': return <Wind className="h-5 w-5" />;
      default: return <Settings className="h-5 w-5" />;
    }
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'optimal': return 'text-green-400';
      case 'good': return 'text-blue-400';
      case 'acceptable': return 'text-yellow-400';
      case 'poor': return 'text-orange-400';
      case 'critical': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'optimal':
      case 'good':
        return <CheckCircle className="h-4 w-4 text-green-400" />;
      case 'acceptable':
        return <AlertTriangle className="h-4 w-4 text-yellow-400" />;
      case 'poor':
      case 'critical':
        return <AlertTriangle className="h-4 w-4 text-red-400" />;
      default:
        return <Settings className="h-4 w-4 text-gray-400" />;
    }
  };

  const getPriorityColor = (priority: string): string => {
    switch (priority) {
      case 'critical': return 'bg-red-600';
      case 'high': return 'bg-orange-600';
      case 'medium': return 'bg-yellow-600';
      case 'low': return 'bg-green-600';
      default: return 'bg-gray-600';
    }
  };

  const formatValue = (value: number, unit: string): string => {
    if (unit === 'lux') {
      return `${Math.round(value)} lux`;
    } else if (unit === 'dB') {
      return `${Math.round(value)} dB`;
    } else if (unit === '°C') {
      return `${value.toFixed(1)}°C`;
    } else if (unit === '%') {
      return `${Math.round(value)}%`;
    } else if (unit === 'score') {
      return `${Math.round(value)}`;
    }
    return `${value} ${unit}`;
  };

  const getLatestSensorValue = (sensorId: string): SensorData | null => {
    const data = sensorData[sensorId];
    return data && data.length > 0 ? data[data.length - 1] : null;
  };

  const getSensorTrend = (sensorId: string): 'improving' | 'stable' | 'declining' => {
    const data = sensorData[sensorId];
    if (!data || data.length < 2) return 'stable';
    
    const recent = data.slice(-5);
    const first = recent[0]?.value || 0;
    const last = recent[recent.length - 1]?.value || 0;
    
    const change = last - first;
    if (Math.abs(change) < 0.1) return 'stable';
    return change > 0 ? 'improving' : 'declining';
  };

  const getTrendIcon = (trend: 'improving' | 'stable' | 'declining') => {
    switch (trend) {
      case 'improving':
        return <TrendingUp className="h-4 w-4 text-green-400" />;
      case 'declining':
        return <TrendingDown className="h-4 w-4 text-red-400" />;
      default:
        return <div className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* 環境状態の概要 */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Wind className="h-6 w-6 text-blue-400" />
            <h2 className="text-xl font-bold text-white">環境監視</h2>
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${isMonitoring ? 'bg-green-400' : 'bg-gray-400'}`} />
              <span className="text-sm text-gray-300">
                {isMonitoring ? '監視中' : '停止中'}
              </span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <select
              value={selectedTimeRange}
              onChange={(e) => setSelectedTimeRange(Number(e.target.value))}
              className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm"
            >
              <option value={0.25}>15分</option>
              <option value={0.5}>30分</option>
              <option value={1}>1時間</option>
              <option value={6}>6時間</option>
              <option value={24}>24時間</option>
            </select>
            
            <button
              onClick={() => setShowOptimizationPanel(!showOptimizationPanel)}
              className="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              title="最適化提案"
            >
              <Lightbulb className="h-5 w-5 text-white" />
            </button>
          </div>
        </div>

        {/* 総合環境スコア */}
        {currentAssessment && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">総合環境スコア</h3>
              <div className="flex items-center space-x-2">
                {getStatusIcon(currentAssessment.status)}
                <span className={`font-semibold ${getStatusColor(currentAssessment.status)}`}>
                  {currentAssessment.status.toUpperCase()}
                </span>
              </div>
            </div>
            
            <div className="bg-gray-800/50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-300">スコア</span>
                <span className="text-2xl font-bold text-white">
                  {currentAssessment.overallScore}/100
                </span>
              </div>
              
              <div className="w-full bg-gray-700 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all duration-500 ${
                    currentAssessment.overallScore >= 80 ? 'bg-green-500' :
                    currentAssessment.overallScore >= 60 ? 'bg-yellow-500' :
                    currentAssessment.overallScore >= 40 ? 'bg-orange-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${currentAssessment.overallScore}%` }}
                />
              </div>
              
              {currentAssessment.recommendations.length > 0 && (
                <div className="mt-4 p-3 bg-yellow-900/20 border border-yellow-500/30 rounded-lg">
                  <h4 className="font-semibold text-yellow-400 mb-2">推奨事項</h4>
                  <ul className="space-y-1 text-sm text-yellow-300">
                    {currentAssessment.recommendations.slice(0, 3).map((rec, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <span className="text-yellow-400 mt-1">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 個別センサーの状態 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sensorConfigs.map((config) => {
            const latestData = getLatestSensorValue(config.type);
            const trend = getSensorTrend(config.type);
            
            return (
              <div key={config.type} className="bg-gray-800/50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    {getSensorIcon(config.type)}
                    <span className="font-semibold text-white">
                      {config.type === 'brightness' ? '明るさ' :
                       config.type === 'noise' ? '騒音' :
                       config.type === 'temperature' ? '温度' :
                       config.type === 'humidity' ? '湿度' :
                       config.type === 'air_quality' ? '空気質' : config.type}
                    </span>
                  </div>
                  {getTrendIcon(trend)}
                </div>
                
                {latestData ? (
                  <div className="space-y-2">
                    <div className="text-2xl font-bold text-white">
                      {formatValue(latestData.value, latestData.unit)}
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">品質</span>
                      <span className={`font-semibold ${
                        latestData.quality >= 80 ? 'text-green-400' :
                        latestData.quality >= 60 ? 'text-yellow-400' : 'text-red-400'
                      }`}>
                        {Math.round(latestData.quality)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">状態</span>
                      <span className={`font-semibold ${
                        latestData.status === 'active' ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {latestData.status === 'active' ? 'アクティブ' : 'エラー'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="text-gray-400 text-center py-4">
                    データなし
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 最適化提案パネル */}
      {showOptimizationPanel && (
        <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-6 shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-white">環境最適化提案</h3>
            <button
              onClick={() => setShowOptimizationPanel(false)}
              className="text-gray-400 hover:text-white"
            >
              ✕
            </button>
          </div>
          
          {optimizationProposals.length > 0 ? (
            <div className="space-y-4">
              {optimizationProposals.map((proposal) => (
                <div
                  key={proposal.id}
                  className="bg-gray-800/50 rounded-lg p-4 border-l-4 border-blue-500"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold text-white ${getPriorityColor(proposal.priority)}`}>
                          {proposal.priority.toUpperCase()}
                        </span>
                        <span className="text-sm text-gray-400">
                          {proposal.category}
                        </span>
                      </div>
                      
                      <h4 className="text-lg font-semibold text-white mb-2">
                        {proposal.title}
                      </h4>
                      
                      <p className="text-gray-300 mb-3">
                        {proposal.description}
                      </p>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-400">現在値:</span>
                          <span className="ml-2 text-white font-semibold">
                            {proposal.currentValue} {proposal.unit}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-400">目標値:</span>
                          <span className="ml-2 text-white font-semibold">
                            {proposal.targetValue} {proposal.unit}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-400">予想効果:</span>
                          <span className="ml-2 text-white font-semibold">
                            {proposal.expectedImpact}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-400">実装難易度:</span>
                          <span className="ml-2 text-white font-semibold">
                            {proposal.difficulty}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {proposal.implementationSteps.length > 0 && (
                    <div className="mt-4">
                      <h5 className="font-semibold text-blue-400 mb-2">実装手順</h5>
                      <ol className="list-decimal list-inside space-y-1 text-sm text-gray-300">
                        {proposal.implementationSteps.map((step, index) => (
                          <li key={index}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CheckCircle className="mx-auto h-12 w-12 text-green-400 mb-4" />
              <p className="text-gray-300">現在の環境は最適です。追加の改善は必要ありません。</p>
            </div>
          )}
        </div>
      )}

      {/* データ履歴グラフ */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-white">環境データ履歴</h3>
          <BarChart3 className="h-5 w-5 text-gray-400" />
        </div>
        
        <div className="h-64 bg-gray-800/50 rounded-lg p-4">
          <canvas
            ref={canvasRef}
            width={800}
            height={200}
            className="w-full h-full"
          />
          <div className="mt-2 text-xs text-gray-400 text-center">
            過去{selectedTimeRange}時間の環境データ推移
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnvironmentMonitor;
