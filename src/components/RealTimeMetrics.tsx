import React, { useEffect, useState } from 'react';
import { Keyboard, Mouse, Eye, Heart, TrendingUp, TrendingDown, Minus, Camera } from 'lucide-react';
import { FocusData } from '../hooks/useFocusData';
import { useLanguage } from '../contexts/LanguageContext';

interface RealTimeMetricsProps {
  focusData: FocusData;
  isConnected: boolean;
  connectionStatus: 'connected' | 'connecting' | 'disconnected' | 'error';
  webcamStatus?: 'active' | 'inactive' | 'error' | 'connecting';
}

const RealTimeMetrics: React.FC<RealTimeMetricsProps> = ({ 
  focusData, 
  isConnected, 
  connectionStatus, 
  webcamStatus = 'inactive' 
}) => {
  const { t } = useLanguage();
  const { metrics } = focusData;

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="text-emerald-400" size={16} />;
      case 'down':
        return <TrendingDown className="text-red-400" size={16} />;
      default:
        return <Minus className="text-yellow-400" size={16} />;
    }
  };

  const getWebcamStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <Camera className="text-blue-400" size={16} />;
      case 'error':
        return <Camera className="text-red-400" size={16} />;
      case 'connecting':
        return <Camera className="text-yellow-400" size={16} />;
      default:
        return <Camera className="text-gray-400" size={16} />;
    }
  };

  const getWebcamStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return t('webcam.active');
      case 'error':
        return t('status.error');
      case 'connecting':
        return t('webcam.connecting');
      default:
        return t('webcam.inactive');
    }
  };

  const getTrendText = (trend: string) => {
    switch (trend) {
      case 'up':
        return t('trend.increasing');
      case 'down':
        return t('trend.decreasing');
      default:
        return t('trend.stable');
    }
  };

  const MetricCard = ({ 
    icon: Icon, 
    title, 
    color, 
    bgColor,
    items,
    isActive = true,
    trend
  }: {
    icon: any;
    title: string;
    color: string;
    bgColor: string;
    items: { label: string; value: string | number; unit?: string; trend?: string }[];
    isActive?: boolean;
    trend?: string;
  }) => (
    <div className={`bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700/30 p-5 shadow-lg transition-all duration-300 ${
      isActive ? 'opacity-100' : 'opacity-50'
    }`}>
      <div className="flex items-center gap-3 mb-5">
        <div className={`w-11 h-11 ${bgColor} rounded-xl flex items-center justify-center border border-gray-600/20`}>
          <Icon size={20} className={color} />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-gray-100 tracking-wide">{title}</h3>
          {trend && (
            <div className="flex items-center gap-1 mt-1">
              {getTrendIcon(trend)}
              <span className="text-xs text-gray-400">
                {getTrendText(trend)}
              </span>
            </div>
          )}
        </div>
        {!isActive && (
          <div className="ml-auto">
            <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse" />
          </div>
        )}
      </div>
      
      <div className="space-y-4">
        {items.map((item, index) => (
          <div key={index} className="flex items-center justify-between">
            <span className="text-sm text-gray-400">{item.label}</span>
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-100">
                {item.value}{item.unit}
              </span>
              {item.trend && getTrendIcon(item.trend)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* キーボードメトリクス */}
      <MetricCard
        icon={Keyboard}
        title={t('metrics.keyboard.title')}
        color="text-blue-400"
        bgColor="bg-blue-950/20"
        items={[
          { label: t('metrics.keyboard.wpm'), value: metrics.keyboard.wpm, unit: ' WPM', trend: 'up' },
          { label: t('metrics.keyboard.rhythm'), value: metrics.keyboard.rhythm, unit: '%', trend: 'up' },
          { label: t('metrics.keyboard.errors'), value: metrics.keyboard.errorRate, unit: '%', trend: 'down' },
          { label: t('metrics.keyboard.consistency'), value: metrics.keyboard.consistency, unit: '%', trend: 'up' }
        ]}
        isActive={isConnected}
        trend="up"
      />

      {/* マウスメトリクス */}
      <MetricCard
        icon={Mouse}
        title={t('metrics.mouse.title')}
        color="text-purple-400"
        bgColor="bg-purple-950/20"
        items={[
          { label: t('metrics.mouse.steadiness'), value: metrics.mouse.steadiness, unit: '%', trend: 'up' },
          { label: t('metrics.mouse.precision'), value: metrics.mouse.precision, unit: '%', trend: 'up' },
          { label: t('metrics.mouse.clicks'), value: metrics.mouse.clicks, unit: '', trend: 'up' },
          { label: t('metrics.mouse.movement'), value: metrics.mouse.movement, unit: 'px', trend: 'up' },
          { label: t('metrics.mouse.velocity'), value: metrics.mouse.velocity, unit: 'px/s', trend: 'up' },
          { label: t('metrics.mouse.acceleration'), value: metrics.mouse.acceleration, unit: 'px/s²', trend: 'up' },
          { label: t('metrics.mouse.idleTime'), value: metrics.mouse.idleTime, unit: 's', trend: 'down' }
        ]}
        isActive={isConnected}
        trend="up"
      />

      {/* 視覚メトリクス */}
      <MetricCard
        icon={Eye}
        title={t('metrics.visual.title')}
        color="text-emerald-400"
        bgColor="bg-emerald-950/20"
        items={[
          { label: t('metrics.visual.gazeStability'), value: metrics.visual.gaze, unit: '%', trend: 'up' },
          { label: t('metrics.visual.blinks'), value: metrics.visual.blinks, unit: '', trend: 'stable' },
          { label: t('metrics.visual.pupil'), value: metrics.visual.pupil, unit: '%', trend: 'stable' },
          { label: t('metrics.visual.saccades'), value: metrics.visual.saccades, unit: '', trend: 'down' },
          { label: t('metrics.visual.fixationDuration'), value: metrics.visual.fixationDuration, unit: 'ms', trend: 'up' },
          { label: t('metrics.visual.focusTime'), value: Math.floor(metrics.visual.focusTime / 60), unit: '分', trend: 'up' },
          { label: t('metrics.visual.faceConfidence'), value: metrics.visual.faceConfidence, unit: '%', trend: 'up' },
          { label: t('metrics.visual.eyeTrackingQuality'), value: metrics.visual.eyeTrackingQuality, unit: '%', trend: 'up' }
        ]}
        isActive={webcamStatus === 'active'}
        trend="up"
      />

      {/* バイオメトリクス */}
      <MetricCard
        icon={Heart}
        title={t('metrics.bio.title')}
        color="text-red-400"
        bgColor="bg-red-950/20"
        items={[
          { label: t('metrics.bio.hrv'), value: metrics.bio.hrv, unit: 'ms', trend: 'up' },
          { label: t('metrics.bio.stress'), value: metrics.bio.stress, unit: '%', trend: 'down' },
          { label: t('metrics.bio.alphaWave'), value: metrics.bio.alpha, unit: 'μV', trend: 'up' },
          { label: t('metrics.bio.heartRate'), value: metrics.bio.heartRate, unit: 'BPM', trend: 'stable' },
          { label: t('metrics.bio.breathingRate'), value: metrics.bio.breathingRate, unit: 'BPM', trend: 'stable' },
          { label: t('metrics.bio.skinConductance'), value: metrics.bio.skinConductance, unit: 'μS', trend: 'stable' }
        ]}
        isActive={isConnected}
        trend="stable"
      />

      {/* Webカメラステータス */}
      {webcamStatus !== 'inactive' && (
        <div className="bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700/30 p-5 shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            {getWebcamStatusIcon(webcamStatus)}
            <h3 className="font-semibold text-gray-100 tracking-wide">{t('status.webcam')}</h3>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">{t('status.current')}</span>
            <span className={`text-sm font-medium ${
              webcamStatus === 'active' ? 'text-emerald-300' :
              webcamStatus === 'error' ? 'text-red-300' : 'text-yellow-300'
            }`}>
              {getWebcamStatusText(webcamStatus)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default RealTimeMetrics;