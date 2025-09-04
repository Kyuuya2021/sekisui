import React, { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'ja' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// 翻訳データ
const translations = {
  ja: {
    // Header
    'header.subtitle': 'インテリジェント・プロダクティビティ・プラットフォーム',
    'header.monitoring.active': 'アクティブ監視中',
    
    // Score Categories
    'score.category.high': '高集中',
    'score.category.medium': '中集中',
    'score.category.low': '低集中',
    
    // Status
    'status.connection': '接続状態',
    'status.data.collection': 'データ収集',
    'status.webcam': 'Webカメラ',
    'status.current': '現在の状態',
    'status.collecting': '収集中',
    'status.stopped': '停止中',
    
    // Trends
    'trend.increasing': '上昇',
    'trend.decreasing': '下降',
    'trend.stable': '安定',
    
    // Metrics
    'metrics.keyboard.title': 'キーボード効率度',
    'metrics.keyboard.wpm': 'WPM',
    'metrics.keyboard.rhythm': 'リズム安定性',
    'metrics.keyboard.errors': 'エラー率',
    'metrics.keyboard.consistency': '一貫性',
    
    'metrics.mouse.title': 'マウス制御度',
    'metrics.mouse.steadiness': '軌跡滑らかさ',
    'metrics.mouse.precision': 'クリック精度',
    'metrics.mouse.clicks': 'クリック数',
    'metrics.mouse.movement': '移動量',
    'metrics.mouse.velocity': '速度',
    'metrics.mouse.acceleration': '加速度',
    'metrics.mouse.idleTime': 'アイドル時間',
    
    'metrics.visual.title': '視覚集中度',
    'metrics.visual.gazeStability': '視線安定性',
    'metrics.visual.blinks': 'まばたき数',
    'metrics.visual.pupil': '瞳孔反応',
    'metrics.visual.saccades': 'サッカード数',
    'metrics.visual.fixationDuration': '注視時間',
    'metrics.visual.focusTime': '集中時間',
    'metrics.visual.faceConfidence': '顔検出信頼度',
    'metrics.visual.eyeTrackingQuality': '視線追跡品質',
    
    'metrics.bio.title': '生体状態',
    'metrics.bio.hrv': 'HRV',
    'metrics.bio.stress': 'ストレス指標',
    'metrics.bio.alphaWave': 'α波活性度',
    'metrics.bio.heartRate': '心拍数',
    'metrics.bio.breathingRate': '呼吸数',
    'metrics.bio.skinConductance': '皮膚電導度',
    
    // WebcamTracker
    'webcam.title': 'Webカメラ視線追跡',
    'webcam.initialize': 'カメラを再初期化',
    'webcam.active': '視線追跡がアクティブです',
    'webcam.inactive': '視線追跡が無効です',
    'webcam.error.permission': 'カメラの権限が拒否されました',
    'webcam.error.notFound': 'カメラが見つかりません',
    'webcam.error.init': 'カメラの初期化に失敗しました',
    'webcam.permission.denied': 'カメラの権限が拒否されています。ブラウザの設定で権限を許可してください。',
    
    // Metrics
    'metrics.face.confidence': '顔信頼度',
    'metrics.blinks': 'まばたき',
    'metrics.gaze.stability': '視線安定性',
    'metrics.pupil.size': '瞳孔径',
    'metrics.saccades': 'サッカード数',
    'metrics.fixation.duration': '注視時間',
    'metrics.focus.time': '集中時間',
    
    // App
    'app.dashboard': 'ダッシュボード',
    'app.webcam': '視線追跡',
    'app.history': '履歴分析',
    'app.sessions': 'セッション履歴',
    'app.apps': 'アプリ分析',
    'app.insights': 'インサイト',
    'app.settings': '設定',
    'app.data.collecting': 'データ収集中',
    'app.data.stopped': 'データ収集停止',
    'app.connection.error': '接続エラー',
    
    // Webcam System
    'webcam.system.title': '高度な視線追跡システム',
    'webcam.system.description': 'Webカメラを使用した高度な視線追跡により、瞳孔測定、視線パターン分析、集中エリア特定を実現します。カメラの権限を許可して、本格的な視線追跡を開始してください。',
    'webcam.tracking.accuracy': '視線追跡の精度',
    'webcam.tracking.quality': '視線追跡品質',
    'webcam.pupil.measurement': '瞳孔測定精度',
    'webcam.movement.analysis': '視線の動き分析',
    'webcam.realtime.stats': 'リアルタイム統計',
    'webcam.gaze.points': '視線ポイント数',
    'webcam.last.update': '最終更新',
    'webcam.advanced.features': '高度な視線追跡機能',
    'webcam.ai.detection': 'AI顔検出',
    'webcam.ai.description': '68点の顔ランドマークをリアルタイム検出',
    'webcam.pupil.tracking': '瞳孔追跡',
    'webcam.pupil.description': '左右の瞳孔径を個別に測定・分析',
    'webcam.gaze.heatmap': '視線ヒートマップ',
    'webcam.heatmap.description': '視線の集中エリアを可視化',
    'webcam.pattern.analysis': 'パターン分析',
    'webcam.pattern.description': '視線の動きパターンを自動分類',
    
    // Gaze Analysis
    'gaze.analysis.title': '視線追跡詳細分析',
    'gaze.total.points': '視線ポイント数',
    'gaze.average.intensity': '平均強度',
    'gaze.pattern': '視線パターン',
    'gaze.attention.score': '注意力スコア',
    'gaze.distribution.analysis': '視線分布分析',
    'gaze.top.left': '左上',
    'gaze.top.right': '右上',
    'gaze.center': '中央',
    'gaze.bottom.left': '左下',
    'gaze.bottom.right': '右下',
    'gaze.pupil.analysis': '瞳孔・目の状態分析',
    'gaze.left.pupil': '左瞳孔',
    'gaze.right.pupil': '右瞳孔',
    'gaze.pupil.symmetry': '瞳孔対称性',
    'gaze.avg.pupil.size': '平均瞳孔径',
    'gaze.left.openness': '左目開き',
    'gaze.right.openness': '右目開き',
    'gaze.focus.areas': '集中エリア',
    'gaze.area': 'エリア',
    'gaze.intensity': '強度',
    'gaze.points': 'ポイント',
    'gaze.face.detection': '顔検出情報',
    'gaze.detection.confidence': '検出信頼度',
    'gaze.landmarks.count': 'ランドマーク数',
    'gaze.detected.landmarks': '検出されたランドマーク',
    'gaze.realtime.updating': 'リアルタイム更新中',
    'gaze.inactive': '視線追跡が無効です',
    
    // Patterns
    'pattern.focused': '高集中',
    'pattern.stable': '安定',
    'pattern.active': '活発',
    'pattern.unknown': '不明',
    
    // Status
    'status.active': 'アクティブ',
    'status.inactive': '無効',
    'status.error': 'エラー',
    'status.connecting': '接続中',
    'status.connected': '接続済み',
    'status.disconnected': '切断',
    
    // Insights
    'insights.title': 'AI インサイト・レポート',
    'insights.subtitle': 'あなたの行動パターンを分析し、パーソナライズされた改善提案を提供します',
    'insights.weekly.summary': '今週のサマリー',
    'insights.weekly.change': '先週比',
    'insights.recommendation': '推奨アクション:',
    'insights.productivity.tips': 'パーソナライズド改善提案',
    
    // Weekly Report
    'insights.weekly.total.focus': '総集中時間',
    'insights.weekly.total.focus.value': '32.5時間',
    'insights.weekly.total.focus.change': '+2.3時間',
    'insights.weekly.avg.score': '平均集中スコア',
    'insights.weekly.avg.score.value': '73点',
    'insights.weekly.avg.score.change': '+8点',
    'insights.weekly.deep.sessions': '深い集中セッション',
    'insights.weekly.deep.sessions.value': '18回',
    'insights.weekly.deep.sessions.change': '+5回',
    'insights.weekly.distractions': '注意散漫イベント',
    'insights.weekly.distractions.value': '12回',
    'insights.weekly.distractions.change': '-3回',
    
    // Insight Types
    'insights.type.peak.title': 'ゴールデンタイム発見',
    'insights.type.peak.description': 'あなたの集中のゴールデンタイムは10:30-12:00です。この時間帯の集中スコアは平均85点で、他の時間帯より23%高くなっています。',
    'insights.type.peak.recommendation': '重要なタスクやクリエイティブな作業をこの時間帯に集中させることをお勧めします。',
    
    'insights.type.improvement.title': '週間改善トレンド',
    'insights.type.improvement.description': 'Visual Studio Codeでの作業時、集中度が先週比で15%向上しています。特にキーボード入力のリズムが安定してきました。',
    'insights.type.improvement.recommendation': 'この調子を維持するため、コーディング前の5分間の深呼吸を続けてください。',
    
    'insights.type.warning.title': '午後の注意散漫パターン',
    'insights.type.warning.description': '14:00-16:00の時間帯でSlackやChromeへの切り替えが頻繁になり、集中スコアが平均35点まで低下しています。',
    'insights.type.warning.recommendation': 'この時間帯は通知をオフにし、15分の休憩を取ってから作業に戻ることをお勧めします。',
    
    'insights.type.habit.title': 'ポモドーロ効果',
    'insights.type.habit.description': '25分間の集中セッション後に5分休憩を取った場合、次のセッションの集中スコアが平均12点向上しています。',
    'insights.type.habit.recommendation': 'ポモドーロテクニックを継続し、休憩時間中は画面から目を逸らすことを意識してください。',
    
    // Productivity Tips
    'insights.tips.optimal.time.title': '最適な作業時間の活用',
    'insights.tips.optimal.time.description': 'あなたの生体リズム分析から、朝の10:30-12:00が最も生産性が高い時間帯です。この時間を重要なタスクに充てることで、全体的な効率が向上します。',
    
    'insights.tips.break.timing.title': '休憩タイミングの最適化',
    'insights.tips.break.timing.description': '集中度が60点を下回る前に休憩を取ることで、次のセッションのパフォーマンスが平均15%向上することが分かりました。プロアクティブな休憩を心がけましょう。',
    
    'insights.tips.environment.title': '環境改善の提案',
    'insights.tips.environment.description': '似たプロファイルのユーザーデータと比較すると、自然光の多い環境で作業する場合、集中スコアが平均8点向上する傾向があります。座席位置の見直しを検討してみてください。',
  },
  en: {
    // Header
    'header.subtitle': 'Intelligent Productivity Platform',
    'header.monitoring.active': 'Active Monitoring',
    
    // Score Categories
    'score.category.high': 'High Focus',
    'score.category.medium': 'Medium Focus',
    'score.category.low': 'Low Focus',
    
    // Status
    'status.connection': 'Connection Status',
    'status.data.collection': 'Data Collection',
    'status.webcam': 'Webcam',
    'status.current': 'Current Status',
    'status.collecting': 'Collecting',
    'status.stopped': 'Stopped',
    
    // Trends
    'trend.increasing': 'Increasing',
    'trend.decreasing': 'Decreasing',
    'trend.stable': 'Stable',
    
    // Metrics
    'metrics.keyboard.title': 'Keyboard Efficiency',
    'metrics.keyboard.wpm': 'WPM',
    'metrics.keyboard.rhythm': 'Rhythm Stability',
    'metrics.keyboard.errors': 'Error Rate',
    'metrics.keyboard.consistency': 'Consistency',
    
    'metrics.mouse.title': 'Mouse Control',
    'metrics.mouse.steadiness': 'Steadiness',
    'metrics.mouse.precision': 'Click Precision',
    'metrics.mouse.clicks': 'Clicks',
    'metrics.mouse.movement': 'Movement',
    'metrics.mouse.velocity': 'Velocity',
    'metrics.mouse.acceleration': 'Acceleration',
    'metrics.mouse.idleTime': 'Idle Time',
    
    'metrics.visual.title': 'Visual Focus',
    'metrics.visual.gazeStability': 'Gaze Stability',
    'metrics.visual.blinks': 'Blinks',
    'metrics.visual.pupil': 'Pupil Response',
    'metrics.visual.saccades': 'Saccades',
    'metrics.visual.fixationDuration': 'Fixation Duration',
    'metrics.visual.focusTime': 'Focus Time',
    'metrics.visual.faceConfidence': 'Face Detection Confidence',
    'metrics.visual.eyeTrackingQuality': 'Eye Tracking Quality',
    
    'metrics.bio.title': 'Biological State',
    'metrics.bio.hrv': 'HRV',
    'metrics.bio.stress': 'Stress Level',
    'metrics.bio.alphaWave': 'Alpha Wave Activity',
    'metrics.bio.heartRate': 'Heart Rate',
    'metrics.bio.breathingRate': 'Breathing Rate',
    'metrics.bio.skinConductance': 'Skin Conductance',
    
    // WebcamTracker
    'webcam.title': 'Webcam Gaze Tracking',
    'webcam.initialize': 'Reinitialize Camera',
    'webcam.active': 'Gaze tracking is active',
    'webcam.inactive': 'Gaze tracking is disabled',
    'webcam.error.permission': 'Camera permission denied',
    'webcam.error.notFound': 'Camera not found',
    'webcam.error.init': 'Failed to initialize camera',
    'webcam.permission.denied': 'Camera permission is denied. Please allow camera access in your browser settings.',
    
    // Metrics
    'metrics.face.confidence': 'Face Confidence',
    'metrics.blinks': 'Blinks',
    'metrics.gaze.stability': 'Gaze Stability',
    'metrics.pupil.size': 'Pupil Size',
    'metrics.saccades': 'Saccades',
    'metrics.fixation.duration': 'Fixation Duration',
    'metrics.focus.time': 'Focus Time',
    
    // App
    'app.dashboard': 'Dashboard',
    'app.webcam': 'Gaze Tracking',
    'app.history': 'History Analysis',
    'app.sessions': 'Session History',
    'app.apps': 'App Analysis',
    'app.insights': 'Insights',
    'app.settings': 'Settings',
    'app.data.collecting': 'Collecting Data',
    'app.data.stopped': 'Data Collection Stopped',
    'app.connection.error': 'Connection Error',
    
    // Webcam System
    'webcam.system.title': 'Advanced Gaze Tracking System',
    'webcam.system.description': 'Advanced gaze tracking using webcam enables pupil measurement, gaze pattern analysis, and focus area identification. Please allow camera permission to start professional gaze tracking.',
    'webcam.tracking.accuracy': 'Gaze Tracking Accuracy',
    'webcam.tracking.quality': 'Gaze Tracking Quality',
    'webcam.pupil.measurement': 'Pupil Measurement Accuracy',
    'webcam.movement.analysis': 'Gaze Movement Analysis',
    'webcam.realtime.stats': 'Real-time Statistics',
    'webcam.gaze.points': 'Gaze Points',
    'webcam.last.update': 'Last Update',
    'webcam.advanced.features': 'Advanced Gaze Tracking Features',
    'webcam.ai.detection': 'AI Face Detection',
    'webcam.ai.description': 'Real-time detection of 68 facial landmarks',
    'webcam.pupil.tracking': 'Pupil Tracking',
    'webcam.pupil.description': 'Individual measurement and analysis of left and right pupil diameters',
    'webcam.gaze.heatmap': 'Gaze Heatmap',
    'webcam.heatmap.description': 'Visualize gaze concentration areas',
    'webcam.pattern.analysis': 'Pattern Analysis',
    'webcam.pattern.description': 'Automatic classification of gaze movement patterns',
    
    // Gaze Analysis
    'gaze.analysis.title': 'Gaze Tracking Detailed Analysis',
    'gaze.total.points': 'Total Gaze Points',
    'gaze.average.intensity': 'Average Intensity',
    'gaze.pattern': 'Gaze Pattern',
    'gaze.attention.score': 'Attention Score',
    'gaze.distribution.analysis': 'Gaze Distribution Analysis',
    'gaze.top.left': 'Top Left',
    'gaze.top.right': 'Top Right',
    'gaze.center': 'Center',
    'gaze.bottom.left': 'Bottom Left',
    'gaze.bottom.right': 'Bottom Right',
    'gaze.pupil.analysis': 'Pupil and Eye State Analysis',
    'gaze.left.pupil': 'Left Pupil',
    'gaze.right.pupil': 'Right Pupil',
    'gaze.pupil.symmetry': 'Pupil Symmetry',
    'gaze.avg.pupil.size': 'Average Pupil Size',
    'gaze.left.openness': 'Left Eye Openness',
    'gaze.right.openness': 'Right Eye Openness',
    'gaze.focus.areas': 'Focus Areas',
    'gaze.area': 'Area',
    'gaze.intensity': 'Intensity',
    'gaze.points': 'Points',
    'gaze.face.detection': 'Face Detection Information',
    'gaze.detection.confidence': 'Detection Confidence',
    'gaze.landmarks.count': 'Landmarks Count',
    'gaze.detected.landmarks': 'Detected Landmarks',
    'gaze.realtime.updating': 'Real-time Updating',
    'gaze.inactive': 'Gaze tracking is disabled',
    
    // Patterns
    'pattern.focused': 'Focused',
    'pattern.stable': 'Stable',
    'pattern.active': 'Active',
    'pattern.unknown': 'Unknown',
    
    // Status
    'status.active': 'Active',
    'status.inactive': 'Inactive',
    'status.error': 'Error',
    'status.connecting': 'Connecting',
    'status.connected': 'Connected',
    'status.disconnected': 'Disconnected',
    
    // Insights
    'insights.title': 'AI Insights & Report',
    'insights.subtitle': 'Analyzes your behavior patterns and provides personalized improvement suggestions',
    'insights.weekly.summary': 'Weekly Summary',
    'insights.weekly.change': 'vs Last Week',
    'insights.recommendation': 'Recommended Action:',
    'insights.productivity.tips': 'Personalized Improvement Suggestions',
    
    // Weekly Report
    'insights.weekly.total.focus': 'Total Focus Time',
    'insights.weekly.total.focus.value': '32.5 hours',
    'insights.weekly.total.focus.change': '+2.3 hours',
    'insights.weekly.avg.score': 'Average Focus Score',
    'insights.weekly.avg.score.value': '73 points',
    'insights.weekly.avg.score.change': '+8 points',
    'insights.weekly.deep.sessions': 'Deep Focus Sessions',
    'insights.weekly.deep.sessions.value': '18 sessions',
    'insights.weekly.deep.sessions.change': '+5 sessions',
    'insights.weekly.distractions': 'Distraction Events',
    'insights.weekly.distractions.value': '12 events',
    'insights.weekly.distractions.change': '-3 events',
    
    // Insight Types
    'insights.type.peak.title': 'Golden Time Discovery',
    'insights.type.peak.description': 'Your focus golden time is 10:30-12:00. Your focus score during this period averages 85 points, which is 23% higher than other time periods.',
    'insights.type.peak.recommendation': 'We recommend concentrating on important tasks and creative work during this time period.',
    
    'insights.type.improvement.title': 'Weekly Improvement Trend',
    'insights.type.improvement.description': 'When working in Visual Studio Code, your focus level has improved by 15% compared to last week. Particularly, your keyboard input rhythm has become more stable.',
    'insights.type.improvement.recommendation': 'To maintain this momentum, continue taking 5-minute deep breaths before coding.',
    
    'insights.type.warning.title': 'Afternoon Distraction Pattern',
    'insights.type.warning.description': 'During 14:00-16:00, switching to Slack and Chrome becomes frequent, and your focus score drops to an average of 35 points.',
    'insights.type.warning.recommendation': 'We recommend turning off notifications during this time and taking a 15-minute break before returning to work.',
    
    'insights.type.habit.title': 'Pomodoro Effect',
    'insights.type.habit.description': 'When taking a 5-minute break after a 25-minute focus session, your focus score for the next session improves by an average of 12 points.',
    'insights.type.habit.recommendation': 'Continue the Pomodoro technique and be conscious of looking away from the screen during break times.',
    
    // Productivity Tips
    'insights.tips.optimal.time.title': 'Utilizing Optimal Work Time',
    'insights.tips.optimal.time.description': 'Based on your biological rhythm analysis, 10:30-12:00 in the morning is your most productive time. Allocating important tasks to this time will improve overall efficiency.',
    
    'insights.tips.break.timing.title': 'Optimizing Break Timing',
    'insights.tips.break.timing.description': 'Taking breaks before your focus level drops below 60 points improves performance in the next session by an average of 15%. Be proactive about taking breaks.',
    
    'insights.tips.environment.title': 'Environment Improvement Suggestions',
    'insights.tips.environment.description': 'Comparing with similar user profiles, working in environments with more natural light tends to improve focus scores by an average of 8 points. Consider reviewing your seating position.',
  }
};

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('ja');

  const t = (key: string): string => {
    const translation = translations[language][key as keyof typeof translations[typeof language]];
    return translation || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
