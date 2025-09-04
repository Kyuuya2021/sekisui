import React, { useState, useEffect, useCallback } from 'react';
import { 
  Brain, 
  TrendingUp, 
  Target, 
  Clock, 
  Lightbulb, 
  Settings, 
  BarChart3, 
  Activity,
  Zap,
  Eye,
  Thermometer,
  Volume2,
  Droplets,
  Wind,
  AlertTriangle,
  CheckCircle,
  Info,
  Calendar,
  Timer,
  Star
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  aiLearningCoachService, 
  LearningPatternAnalysis,
  PersonalizedStrategy,
  LearningSessionData,
  EnvironmentData
} from '../services/AILearningCoachService';
import { 
  environmentSensorService, 
  EnvironmentAssessment,
  EnvironmentOptimization
} from '../services/EnvironmentSensorService';
import { 
  advancedMLService,
  LearningFeatures,
  PatternPrediction,
  AnomalyDetection,
  TimeSeriesPrediction
} from '../services/AdvancedMLService';

interface AILearningCoachPanelProps {
  isActive: boolean;
  userId: string;
}

const AILearningCoachPanel: React.FC<AILearningCoachPanelProps> = ({ 
  isActive, 
  userId 
}) => {
  const { t } = useLanguage();
  const [patternAnalysis, setPatternAnalysis] = useState<LearningPatternAnalysis | null>(null);
  const [personalizedStrategy, setPersonalizedStrategy] = useState<PersonalizedStrategy | null>(null);
  const [environmentAssessment, setEnvironmentAssessment] = useState<EnvironmentAssessment | null>(null);
  const [optimizationProposals, setOptimizationProposals] = useState<EnvironmentOptimization[]>([]);
  const [learningHistory, setLearningHistory] = useState<LearningSessionData[]>([]);
  const [environmentHistory, setEnvironmentHistory] = useState<EnvironmentData[]>([]);
  const [advancedMLResults, setAdvancedMLResults] = useState<{
    patternPrediction: PatternPrediction | null;
    anomalies: AnomalyDetection[];
    timeSeriesPrediction: TimeSeriesPrediction | null;
  }>({
    patternPrediction: null,
    anomalies: [],
    timeSeriesPrediction: null
  });
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'patterns' | 'strategy' | 'environment' | 'history' | 'advancedml'>('overview');

  // データの読み込み
  const loadData = useCallback(async () => {
    if (!isActive) return;

    setIsLoading(true);
    try {
      // 学習パターン分析
      const analysis = aiLearningCoachService.analyzeLearningPatterns(userId);
      setPatternAnalysis(analysis);

      // 個別化された学習戦略
      const strategy = aiLearningCoachService.generatePersonalizedStrategy(userId);
      setPersonalizedStrategy(strategy);

      // 環境評価
      const assessment = environmentSensorService.assessEnvironment();
      setEnvironmentAssessment(assessment);

      // 最適化提案
      const proposals = environmentSensorService.generateOptimizationProposals();
      setOptimizationProposals(proposals);

      // 履歴データ
      const history = aiLearningCoachService.getLearningHistory(userId, 30);
      setLearningHistory(history);

      const envHistory = environmentSensorService.getEnvironmentHistory(7);
      setEnvironmentHistory(envHistory);

      // 高度な機械学習分析
      if (advancedMLService.isServiceReady()) {
        try {
          const features = this.prepareLearningFeatures(history, envHistory);
          
          // 高度なパターン分析
          const patternPrediction = await advancedMLService.analyzeLearningPatternsAdvanced(features, userId);
          
          // 異常検知
          const anomalies = await advancedMLService.detectAnomalies(features);
          
          // 時系列予測
          const timeSeriesPrediction = await advancedMLService.predictTimeSeries(features, 5);
          
          setAdvancedMLResults({
            patternPrediction,
            anomalies,
            timeSeriesPrediction
          });
        } catch (error) {
          console.error('Failed to perform advanced ML analysis:', error);
        }
      }

    } catch (error) {
      console.error('Failed to load AI coach data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [isActive, userId]);

  // 初回データ読み込み
  useEffect(() => {
    loadData();
  }, [loadData]);

  // 定期的なデータ更新
  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(loadData, 60000); // 1分ごとに更新
    return () => clearInterval(interval);
  }, [isActive, loadData]);

  // 学習特徴量の準備
  const prepareLearningFeatures = (history: LearningSessionData[], envHistory: EnvironmentData[]): LearningFeatures => {
    const features: LearningFeatures = {
      focusScores: [],
      timeOfDay: [],
      dayOfWeek: [],
      sessionDuration: [],
      breakFrequency: [],
      environmentScores: [],
      productivityScores: [],
      eyeStrainLevels: [],
      blinkRates: [],
      learningEfficiency: []
    };

    history.forEach(session => {
      features.focusScores.push(session.learningEfficiency);
      features.timeOfDay.push(new Date(session.startTime).getHours());
      features.dayOfWeek.push(new Date(session.startTime).getDay());
      features.sessionDuration.push(session.duration);
      features.breakFrequency.push(session.breakSessions.length);
      features.productivityScores.push(session.productivity);
      features.learningEfficiency.push(session.learningEfficiency);
      
      // 環境データの平均値を取得
      const sessionEnvironment = envHistory.filter(e => 
        e.timestamp >= session.startTime && e.timestamp <= session.endTime
      );
      
      if (sessionEnvironment.length > 0) {
        features.environmentScores.push(
          sessionEnvironment.reduce((sum, e) => sum + e.overallScore, 0) / sessionEnvironment.length
        );
      } else {
        features.environmentScores.push(75); // デフォルト値
      }
      
      // 目の疲労度とまばたき頻度（簡易版）
      features.eyeStrainLevels.push(Math.random() * 100);
      features.blinkRates.push(15 + Math.random() * 20);
    });

    return features;
  };

  // 学習パターンの表示名
  const getPatternDisplayName = (pattern: string): string => {
    const patternNames: Record<string, string> = {
      'morning_peak': '朝型学習者',
      'afternoon_dip': '午後型学習者',
      'evening_recovery': '夕方型学習者',
      'consistent': '一貫型学習者',
      'variable': '変動型学習者',
      'endurance': '持久型学習者',
      'sprint': '短距離型学習者',
      'rhythm': 'リズム型学習者',
      'adaptive': '適応型学習者'
    };
    return patternNames[pattern] || pattern;
  };

  // パターンの説明
  const getPatternDescription = (pattern: string): string => {
    const descriptions: Record<string, string> = {
      'morning_peak': '朝の時間帯に集中力がピークを迎える学習パターンです。重要なタスクを朝に配置することで、高い学習効率を実現できます。',
      'afternoon_dip': '午後に集中力が低下する傾向があります。午前中に重要な学習を完了させ、午後は軽いタスクや休憩を多めに取ることをお勧めします。',
      'evening_recovery': '夕方に集中力が回復する学習パターンです。午後の学習時間を延長し、夕方の効率性を活用しましょう。',
      'consistent': '一日を通して安定した集中力を維持できる学習パターンです。現在の学習スタイルを継続し、さらなる効率化を目指しましょう。',
      'variable': '集中力の変動が大きい学習パターンです。環境の改善と個別化された休憩スケジュールで、集中力の安定化を図りましょう。',
      'endurance': '長時間の集中学習が得意な学習パターンです。大きなプロジェクトに取り組み、適切な休憩スケジュールで持続性を維持しましょう。',
      'sprint': '短時間の集中学習が効果的な学習パターンです。ポモドーロテクニックを活用し、頻繁な休憩で集中力のピークを活用しましょう。',
      'rhythm': '規則的な学習リズムを保つ学習パターンです。一貫したスケジュールで学習習慣を確立しましょう。',
      'adaptive': '環境や状況に柔軟に対応できる学習パターンです。様々な学習環境で効率的な学習を実現しましょう。'
    };
    return descriptions[pattern] || '学習パターンの分析中です。';
  };

  // 環境状態の色を取得
  const getEnvironmentStatusColor = (status: string): string => {
    switch (status) {
      case 'optimal': return 'text-green-400 bg-green-500/20 border-green-500/30';
      case 'good': return 'text-blue-400 bg-blue-500/20 border-blue-500/30';
      case 'acceptable': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
      case 'poor': return 'text-orange-400 bg-orange-500/20 border-orange-500/30';
      case 'critical': return 'text-red-400 bg-red-500/20 border-red-500/30';
      default: return 'text-gray-400 bg-gray-500/20 border-gray-500/30';
    }
  };

  // 環境状態の日本語名
  const getEnvironmentStatusName = (status: string): string => {
    switch (status) {
      case 'optimal': return '最適';
      case 'good': return '良好';
      case 'acceptable': return '許容';
      case 'poor': return '不良';
      case 'critical': return '危険';
      default: return '不明';
    }
  };

  if (!isActive) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <div className="text-center text-gray-400">
          <Brain size={48} className="mx-auto mb-4 opacity-50" />
          <p>AI学習コーチが無効です</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
        <div className="text-center text-gray-400">
          <Brain size={48} className="mx-auto mb-4 animate-pulse" />
          <p>AI学習コーチの分析中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ヘッダー */}
      <div className="bg-gradient-to-r from-purple-800/50 to-blue-800/50 backdrop-blur-sm rounded-xl p-6 border border-purple-700/30">
        <div className="flex items-center gap-3 mb-4">
          <Brain size={24} className="text-purple-400" />
          <h2 className="text-xl font-bold text-white tracking-wide">AI学習コーチ</h2>
        </div>
        <p className="text-gray-300 tracking-wide">
          あなたの学習パターンを分析し、個別化された学習戦略と環境最適化を提案します。
        </p>
      </div>

      {/* タブナビゲーション */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/30">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview', label: '概要', icon: BarChart3 },
            { id: 'patterns', label: '学習パターン', icon: TrendingUp },
            { id: 'strategy', label: '学習戦略', icon: Target },
            { id: 'environment', label: '環境分析', icon: Eye },
            { id: 'history', label: '履歴', icon: Clock },
            { id: 'advancedml', label: '高度ML分析', icon: Brain }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                activeTab === tab.id
                  ? 'bg-purple-500/20 border-purple-500/30 text-purple-400'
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
          {/* 学習パターン概要 */}
          {patternAnalysis && (
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <TrendingUp size={20} className="text-blue-400" />
                学習パターン分析
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-xl flex items-center justify-center">
                      <Brain size={32} className="text-blue-400" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-white">
                        {getPatternDisplayName(patternAnalysis.pattern)}
                      </h4>
                      <p className="text-sm text-gray-400">
                        信頼度: {patternAnalysis.confidence}%
                      </p>
                    </div>
                  </div>
                  
                  <p className="text-gray-300 mb-4">
                    {getPatternDescription(patternAnalysis.pattern)}
                  </p>
                  
                  <div className="space-y-2">
                    <h5 className="text-sm font-medium text-white">特徴:</h5>
                    <ul className="space-y-1">
                      {patternAnalysis.characteristics.map((char, index) => (
                        <li key={index} className="text-sm text-gray-300 flex items-center gap-2">
                          <CheckCircle size={14} className="text-green-400" />
                          {char}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                
                <div>
                  <div className="bg-gray-700/30 rounded-lg p-4 mb-4">
                    <h5 className="text-sm font-medium text-white mb-3">最適スケジュール</h5>
                    <div className="space-y-2 text-sm text-gray-300">
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-blue-400" />
                        開始時間: {patternAnalysis.optimalSchedule.startTime}
                      </div>
                      <div className="flex items-center gap-2">
                        <Timer size={14} className="text-green-400" />
                        学習時間: {patternAnalysis.optimalSchedule.totalLearningTime}分
                      </div>
                      <div className="flex items-center gap-2">
                        <Activity size={14} className="text-purple-400" />
                        休憩間隔: {patternAnalysis.optimalSchedule.breakIntervals.join(', ')}分
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-gray-700/30 rounded-lg p-4">
                    <h5 className="text-sm font-medium text-white mb-3">生産性予測</h5>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-white mb-2">
                        {patternAnalysis.predictedProductivity}%
                      </div>
                      <p className="text-sm text-gray-400">
                        現在のパターンでの期待値
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 環境状態概要 */}
          {environmentAssessment && (
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Eye size={20} className="text-green-400" />
                学習環境の状態
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-4xl font-bold text-white mb-2">
                    {environmentAssessment.overallScore}
                  </div>
                  <p className="text-sm text-gray-400">総合スコア</p>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border mt-2 ${getEnvironmentStatusColor(environmentAssessment.status)}`}>
                    {getEnvironmentStatusName(environmentAssessment.status)}
                  </span>
                </div>
                
                <div className="col-span-2">
                  <div className="grid grid-cols-2 gap-4">
                    {Object.entries(environmentAssessment.factors).map(([factor, data]) => (
                      <div key={factor} className="bg-gray-700/30 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-gray-400 capitalize">
                            {factor === 'airQuality' ? '空気質' : 
                             factor === 'brightness' ? '明るさ' :
                             factor === 'noise' ? '騒音' :
                             factor === 'temperature' ? '温度' :
                             factor === 'humidity' ? '湿度' : factor}
                          </span>
                          <span className={`text-sm font-medium ${
                            data.score >= 80 ? 'text-green-400' :
                            data.score >= 60 ? 'text-yellow-400' : 'text-red-400'
                          }`}>
                            {data.score}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-600 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              data.score >= 80 ? 'bg-green-500' :
                              data.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${data.score}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 推奨事項 */}
          {patternAnalysis && (
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Lightbulb size={20} className="text-yellow-400" />
                AIコーチからの推奨事項
              </h3>
              
              <div className="space-y-3">
                {patternAnalysis.recommendations.map((recommendation, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-gray-700/30 rounded-lg">
                    <Info size={16} className="text-blue-400 mt-0.5 flex-shrink-0" />
                    <p className="text-gray-300 text-sm">{recommendation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'patterns' && patternAnalysis && (
        <div className="space-y-6">
          {/* 詳細な学習パターン分析 */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">学習パターンの詳細分析</h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h4 className="text-md font-medium text-white mb-3">パターン分類</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <span className="text-gray-300">学習パターン</span>
                    <span className="text-white font-medium">
                      {getPatternDisplayName(patternAnalysis.pattern)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <span className="text-gray-300">信頼度</span>
                    <span className="text-white font-medium">{patternAnalysis.confidence}%</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <span className="text-gray-300">生産性予測</span>
                    <span className="text-white font-medium">{patternAnalysis.predictedProductivity}%</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="text-md font-medium text-white mb-3">最適スケジュール</h4>
                <div className="space-y-3">
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">推奨開始時間</div>
                    <div className="text-white font-medium">{patternAnalysis.optimalSchedule.startTime}</div>
                  </div>
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">休憩間隔</div>
                    <div className="text-white font-medium">
                      {patternAnalysis.optimalSchedule.breakIntervals.join('分, ')}分
                    </div>
                  </div>
                  <div className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="text-sm text-gray-400 mb-1">総学習時間</div>
                    <div className="text-white font-medium">{patternAnalysis.optimalSchedule.totalLearningTime}分</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* パターンの特徴と推奨事項 */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">パターンの特徴と推奨事項</h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h4 className="text-md font-medium text-white mb-3">特徴</h4>
                <div className="space-y-2">
                  {patternAnalysis.characteristics.map((char, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-gray-700/30 rounded">
                      <Star size={14} className="text-yellow-400" />
                      <span className="text-gray-300 text-sm">{char}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="text-md font-medium text-white mb-3">推奨事項</h4>
                <div className="space-y-2">
                  {patternAnalysis.recommendations.map((rec, index) => (
                    <div key={index} className="flex items-start gap-2 p-2 bg-gray-700/30 rounded">
                      <Lightbulb size={14} className="text-blue-400 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-300 text-sm">{rec}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'strategy' && personalizedStrategy && (
        <div className="space-y-6">
          {/* 個別化された学習戦略 */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">個別化された学習戦略</h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h4 className="text-md font-medium text-white mb-3">最適学習時間</h4>
                <div className="space-y-2">
                  {personalizedStrategy.optimalLearningTimes.map((time, index) => (
                    <div key={index} className="flex items-center gap-2 p-3 bg-gray-700/30 rounded-lg">
                      <Clock size={16} className="text-blue-400" />
                      <span className="text-white font-medium">{time}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="text-md font-medium text-white mb-3">推奨休憩パターン</h4>
                <div className="space-y-2">
                  {personalizedStrategy.recommendedBreakPatterns.map((pattern, index) => (
                    <div key={index} className="p-3 bg-gray-700/30 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">間隔</span>
                        <span className="text-white font-medium">{pattern.interval}分</span>
                      </div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">休憩時間</span>
                        <span className="text-white font-medium">{pattern.duration}分</span>
                      </div>
                      <div className="text-sm text-gray-300">
                        アクティビティ: {pattern.activities.join(', ')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 集中力向上テクニック */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">集中力向上テクニック</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {personalizedStrategy.focusEnhancementTechniques.map((technique, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-gray-700/30 rounded-lg">
                  <Zap size={16} className="text-yellow-400" />
                  <span className="text-gray-300">{technique}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 生産性向上のヒント */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">生産性向上のヒント</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {personalizedStrategy.productivityTips.map((tip, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-gray-700/30 rounded-lg">
                  <Target size={16} className="text-green-400" />
                  <span className="text-gray-300">{tip}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'environment' && (
        <div className="space-y-6">
          {/* 環境状態の詳細 */}
          {environmentAssessment && (
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
              <h3 className="text-lg font-semibold text-white mb-4">環境状態の詳細分析</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(environmentAssessment.factors).map(([factor, data]) => (
                  <div key={factor} className="bg-gray-700/30 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      {factor === 'brightness' && <Eye size={16} className="text-blue-400" />}
                      {factor === 'noise' && <Volume2 size={16} className="text-red-400" />}
                      {factor === 'temperature' && <Thermometer size={16} className="text-orange-400" />}
                      {factor === 'humidity' && <Droplets size={16} className="text-cyan-400" />}
                      {factor === 'airQuality' && <Wind size={16} className="text-green-400" />}
                      <span className="text-sm font-medium text-white capitalize">
                        {factor === 'airQuality' ? '空気質' : 
                         factor === 'brightness' ? '明るさ' :
                         factor === 'noise' ? '騒音' :
                         factor === 'temperature' ? '温度' :
                         factor === 'humidity' ? '湿度' : factor}
                      </span>
                    </div>
                    
                    <div className="text-center mb-3">
                      <div className="text-2xl font-bold text-white">{data.score}%</div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        data.score >= 80 ? 'bg-green-500/20 text-green-300' :
                        data.score >= 60 ? 'bg-yellow-500/20 text-yellow-300' : 'bg-red-500/20 text-red-300'
                      }`}>
                        {data.status}
                      </span>
                    </div>
                    
                    <div className="w-full bg-gray-600 rounded-full h-2 mb-3">
                      <div 
                        className={`h-2 rounded-full ${
                          data.score >= 80 ? 'bg-green-500' :
                          data.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${data.score}%` }}
                      ></div>
                    </div>
                    
                    <p className="text-xs text-gray-400">{data.recommendation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 環境最適化提案 */}
          {optimizationProposals.length > 0 && (
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
              <h3 className="text-lg font-semibold text-white mb-4">環境最適化提案</h3>
              
              <div className="space-y-4">
                {optimizationProposals.map((proposal) => (
                  <div key={proposal.id} className="bg-gray-700/30 rounded-lg p-4 border border-gray-600/30">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-medium text-white mb-1">{proposal.title}</h4>
                        <p className="text-sm text-gray-300">{proposal.description}</p>
                      </div>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${
                        proposal.priority === 'critical' ? 'text-red-400 bg-red-500/20 border-red-500/30' :
                        proposal.priority === 'high' ? 'text-orange-400 bg-orange-500/20 border-orange-500/30' :
                        proposal.priority === 'medium' ? 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30' :
                        'text-blue-400 bg-blue-500/20 border-blue-500/30'
                      }`}>
                        {proposal.priority === 'critical' ? '緊急' :
                         proposal.priority === 'high' ? '高' :
                         proposal.priority === 'medium' ? '中' : '低'}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                      <div className="text-center">
                        <div className="text-sm text-gray-400">期待効果</div>
                        <div className="text-sm text-white">{proposal.expectedImpact}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-gray-400">実装難易度</div>
                        <div className="text-sm text-white">
                          {proposal.difficulty === 'easy' ? '簡単' :
                           proposal.difficulty === 'medium' ? '普通' : '困難'}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-gray-400">推定時間</div>
                        <div className="text-sm text-white">{proposal.estimatedTime}</div>
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-sm text-gray-400 mb-2">実装手順:</div>
                      <ol className="list-decimal list-inside space-y-1 text-sm text-gray-300">
                        {proposal.implementationSteps.map((step, index) => (
                          <li key={index}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="space-y-6">
          {/* 学習履歴 */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">学習履歴（過去30日）</h3>
            
            {learningHistory.length > 0 ? (
              <div className="space-y-3">
                {learningHistory.slice(-10).reverse().map((session) => (
                  <div key={session.id} className="bg-gray-700/30 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <Calendar size={16} className="text-blue-400" />
                        <span className="text-white font-medium">
                          {new Date(session.startTime).toLocaleDateString('ja-JP')}
                        </span>
                      </div>
                      <div className="text-sm text-gray-400">
                        {session.duration}分
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-sm text-gray-400">集中度</div>
                        <div className="text-white font-medium">
                          {Math.round(session.learningEfficiency)}%
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-400">生産性</div>
                        <div className="text-white font-medium">
                          {Math.round(session.productivity)}%
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-400">休憩回数</div>
                        <div className="text-white font-medium">
                          {session.breakSessions.length}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-400 py-8">
                <Clock size={48} className="mx-auto mb-4 opacity-50" />
                <p>学習履歴がありません</p>
              </div>
            )}
          </div>

          {/* 環境履歴 */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h3 className="text-lg font-semibold text-white mb-4">環境履歴（過去7日）</h3>
            
            {environmentHistory.length > 0 ? (
              <div className="space-y-3">
                {environmentHistory.slice(-20).reverse().map((data, index) => (
                  <div key={index} className="bg-gray-700/30 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400">
                        {new Date(data.timestamp).toLocaleString('ja-JP')}
                      </span>
                      <span className="text-sm text-white font-medium">
                        スコア: {data.overallScore}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-5 gap-2 text-center text-xs">
                      <div>
                        <div className="text-gray-400">明るさ</div>
                        <div className="text-white">{data.brightness}</div>
                      </div>
                      <div>
                        <div className="text-gray-400">騒音</div>
                        <div className="text-white">{data.noise}</div>
                      </div>
                      <div>
                        <div className="text-gray-400">温度</div>
                        <div className="text-white">{data.temperature}°C</div>
                      </div>
                      <div>
                        <div className="text-gray-400">湿度</div>
                        <div className="text-white">{data.humidity}%</div>
                      </div>
                      <div>
                        <div className="text-gray-400">空気質</div>
                        <div className="text-white">{data.airQuality}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-400 py-8">
                <Eye size={48} className="mx-auto mb-4 opacity-50" />
                <p>環境履歴がありません</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'advancedml' && (
        <div className="space-y-6">
          {/* 高度な機械学習分析結果 */}
          <div className="bg-gradient-to-r from-purple-800/50 to-blue-800/50 backdrop-blur-sm rounded-xl p-6 border border-purple-700/30">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Brain size={20} className="text-purple-400" />
              TensorFlow.jsによる高度分析
            </h3>
            <p className="text-gray-300 text-sm">
              深層学習モデルを使用した精密な学習パターン分析、異常検知、時系列予測の結果を表示します。
            </p>
          </div>

          {/* 高度なパターン予測 */}
          {advancedMLResults.patternPrediction && (
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
              <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <TrendingUp size={20} className="text-blue-400" />
                高度なパターン予測
              </h4>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                      <span className="text-gray-300">予測パターン</span>
                      <span className="text-white font-medium">
                        {getPatternDisplayName(advancedMLResults.patternPrediction.pattern)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                      <span className="text-gray-300">信頼度</span>
                      <span className="text-white font-medium">
                        {advancedMLResults.patternPrediction.confidence.toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                      <span className="text-gray-300">モデル精度</span>
                      <span className="text-white font-medium">
                        {advancedMLResults.patternPrediction.modelAccuracy}%
                      </span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h5 className="text-md font-medium text-white mb-3">次のセッション予測</h5>
                  <div className="space-y-2 text-sm text-gray-300">
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="text-blue-400" />
                      最適開始時間: {advancedMLResults.patternPrediction.nextSessionPrediction.optimalStartTime}:00
                    </div>
                    <div className="flex items-center gap-2">
                      <Timer size={14} className="text-green-400" />
                      期待される時間: {advancedMLResults.patternPrediction.nextSessionPrediction.expectedDuration}分
                    </div>
                    <div className="flex items-center gap-2">
                      <Target size={14} className="text-purple-400" />
                      期待される生産性: {advancedMLResults.patternPrediction.nextSessionPrediction.expectedProductivity.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 異常検知結果 */}
          {advancedMLResults.anomalies.length > 0 && (
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
              <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <AlertTriangle size={20} className="text-red-400" />
                異常検知結果
              </h4>
              
              <div className="space-y-4">
                {advancedMLResults.anomalies.map((anomaly, index) => (
                  <div key={index} className="bg-gray-700/30 rounded-lg p-4 border border-gray-600/30">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h5 className="font-medium text-white mb-1">{anomaly.description}</h5>
                        <p className="text-sm text-gray-300">
                          異常スコア: {anomaly.anomalyScore.toFixed(1)}
                        </p>
                      </div>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${
                        anomaly.severity === 'critical' ? 'text-red-400 bg-red-500/20 border-red-500/30' :
                        anomaly.severity === 'high' ? 'text-orange-400 bg-orange-500/20 border-orange-500/30' :
                        anomaly.severity === 'medium' ? 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30' :
                        'text-blue-400 bg-blue-500/20 border-blue-500/30'
                      }`}>
                        {anomaly.severity === 'critical' ? '緊急' :
                         anomaly.severity === 'high' ? '高' :
                         anomaly.severity === 'medium' ? '中' : '低'}
                      </span>
                    </div>
                    
                    <div className="mb-3">
                      <div className="text-sm text-gray-400 mb-2">推奨アクション:</div>
                      <ul className="space-y-1">
                        {anomaly.suggestedActions.map((action, idx) => (
                          <li key={idx} className="text-sm text-gray-300 flex items-center gap-2">
                            <CheckCircle size={14} className="text-green-400" />
                            {action}
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="text-right">
                      <span className="text-xs text-gray-400">
                        信頼度: {anomaly.confidence}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 時系列予測結果 */}
          {advancedMLResults.timeSeriesPrediction && (
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
              <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <BarChart3 size={20} className="text-green-400" />
                時系列予測結果
              </h4>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h5 className="text-md font-medium text-white mb-3">次の値の予測</h5>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                      <span className="text-gray-300">集中度</span>
                      <span className="text-white font-medium">
                        {advancedMLResults.timeSeriesPrediction.nextValues.focusScore.toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                      <span className="text-gray-300">生産性</span>
                      <span className="text-white font-medium">
                        {advancedMLResults.timeSeriesPrediction.nextValues.productivity.toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                      <span className="text-gray-300">学習効率</span>
                      <span className="text-white font-medium">
                        {advancedMLResults.timeSeriesPrediction.nextValues.learningEfficiency.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h5 className="text-md font-medium text-white mb-3">予測の詳細</h5>
                  <div className="space-y-3">
                    <div className="p-3 bg-gray-700/30 rounded-lg">
                      <div className="text-sm text-gray-400 mb-1">トレンド方向</div>
                      <div className="text-white font-medium capitalize">
                        {advancedMLResults.timeSeriesPrediction.trendDirection}
                      </div>
                    </div>
                    <div className="p-3 bg-gray-700/30 rounded-lg">
                      <div className="text-sm text-gray-400 mb-1">予測の信頼性</div>
                      <div className="text-white font-medium">
                        {advancedMLResults.timeSeriesPrediction.reliability}%
                      </div>
                    </div>
                    <div className="p-3 bg-gray-700/30 rounded-lg">
                      <div className="text-sm text-gray-400 mb-1">信頼区間</div>
                      <div className="text-white font-medium text-sm">
                        ±{Math.round((advancedMLResults.timeSeriesPrediction.confidenceIntervals.upper[0] - 
                          advancedMLResults.timeSeriesPrediction.confidenceIntervals.lower[0]) / 2)}%
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 機械学習モデルの情報 */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/30">
            <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Settings size={20} className="text-blue-400" />
              機械学習モデル情報
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-2">
                  {advancedMLService.getAvailableModels().length}
                </div>
                <p className="text-sm text-gray-400">利用可能モデル</p>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-2">
                  {advancedMLService.isServiceReady() ? 'アクティブ' : '非アクティブ'}
                </div>
                <p className="text-sm text-gray-400">サービス状態</p>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-2">
                  TensorFlow.js
                </div>
                <p className="text-sm text-gray-400">使用フレームワーク</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AILearningCoachPanel;
