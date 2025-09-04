import React from 'react';
import { TrendingUp, TrendingDown, Minus, Wifi, WifiOff, AlertCircle, Camera, CameraOff, Eye, EyeOff } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface FocusScorePanelProps {
  score: number;
  isCollecting: boolean;
  connectionStatus: 'connected' | 'connecting' | 'error' | 'disconnected';
  webcamStatus: 'active' | 'inactive' | 'error' | 'connecting';
}

const FocusScorePanel: React.FC<FocusScorePanelProps> = ({ 
  score, 
  isCollecting, 
  connectionStatus,
  webcamStatus 
}) => {
  const { t } = useLanguage();

  // スコアに基づいてトレンドとカテゴリを決定
  const getScoreInfo = (score: number) => {
    if (score >= 80) return { category: t('score.category.high'), color: 'text-emerald-400', bgColor: 'bg-emerald-950/20', borderColor: 'border-emerald-800/30' };
    if (score >= 60) return { category: t('score.category.medium'), color: 'text-yellow-400', bgColor: 'bg-yellow-950/20', borderColor: 'border-yellow-800/30' };
    return { category: t('score.category.low'), color: 'text-red-400', bgColor: 'bg-red-950/20', borderColor: 'border-red-800/30' };
  };

  const getTrendIcon = (score: number) => {
    if (score >= 80) return <TrendingUp size={20} className="text-emerald-400" />;
    if (score >= 60) return <Minus size={20} className="text-yellow-400" />;
    return <TrendingDown size={20} className="text-red-400" />;
  };

  const getConnectionStatus = () => {
    switch (connectionStatus) {
      case 'connected':
        return { icon: <Wifi size={16} className="text-emerald-400" />, text: t('status.connected'), color: 'text-emerald-300' };
      case 'connecting':
        return { icon: <Wifi size={16} className="text-yellow-400" />, text: t('status.connecting'), color: 'text-yellow-300' };
      case 'error':
        return { icon: <AlertCircle size={16} className="text-red-400" />, text: t('status.error'), color: 'text-red-300' };
      default:
        return { icon: <WifiOff size={16} className="text-gray-400" />, text: t('status.disconnected'), color: 'text-gray-400' };
    }
  };

  const getWebcamStatus = () => {
    switch (webcamStatus) {
      case 'active':
        return { icon: <Camera size={16} className="text-emerald-400" />, text: t('webcam.active'), color: 'text-emerald-300' };
      case 'error':
        return { icon: <AlertCircle size={16} className="text-red-400" />, text: t('status.error'), color: 'text-red-300' };
      case 'connecting':
        return { icon: <Eye size={16} className="text-yellow-400" />, text: t('status.connecting'), color: 'text-yellow-300' };
      default:
        return { icon: <CameraOff size={16} className="text-gray-400" />, text: t('webcam.inactive'), color: 'text-gray-400' };
    }
  };

  const scoreInfo = getScoreInfo(score);
  const connectionInfo = getConnectionStatus();
  const webcamInfo = getWebcamStatus();

  return (
    <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-6 shadow-2xl">
      {/* メインスコア */}
      <div className="text-center mb-6">
        <div className="flex items-center justify-center gap-3 mb-2">
          {getTrendIcon(score)}
          <span className="text-4xl font-bold text-gray-100">{score}</span>
          <span className="text-lg text-gray-400">/ 100</span>
        </div>
        <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${scoreInfo.bgColor} ${scoreInfo.borderColor} ${scoreInfo.color}`}>
          {scoreInfo.category}
        </div>
      </div>

      {/* 詳細指標（実際のデータ収集システムから取得される） */}
      <div className="space-y-4">
        {/* 接続ステータス */}
        <div className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg border border-gray-700/30">
          <div className="flex items-center gap-2">
            {connectionInfo.icon}
            <span className="text-sm text-gray-400">{t('status.connection')}</span>
          </div>
          <span className={`text-sm font-medium ${connectionInfo.color}`}>
            {connectionInfo.text}
          </span>
        </div>

        {/* データ収集ステータス */}
        <div className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg border border-gray-700/30">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isCollecting ? 'bg-emerald-400 animate-pulse' : 'bg-gray-500'}`} />
            <span className="text-sm text-gray-400">{t('status.data.collection')}</span>
          </div>
          <span className={`text-sm font-medium ${isCollecting ? 'text-emerald-300' : 'text-gray-400'}`}>
            {isCollecting ? t('status.collecting') : t('status.stopped')}
          </span>
        </div>

        {/* Webカメラステータス */}
        <div className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg border border-gray-700/30">
          <div className="flex items-center gap-2">
            {webcamInfo.icon}
            <span className="text-sm text-gray-400">{t('status.webcam')}</span>
          </div>
          <span className={`text-sm font-medium ${webcamInfo.color}`}>
            {webcamInfo.text}
          </span>
        </div>
      </div>
    </div>
  );
};

export default FocusScorePanel;