import React, { useState } from 'react';
import { Shield, Eye, EyeOff, Download, Trash2, Settings, Lock, Database, Wifi, WifiOff, AlertCircle, Camera } from 'lucide-react';

interface PrivacySettingsProps {
  isOpen: boolean;
  onClose: () => void;
  isCollecting: boolean;
  onToggleCollection: (enabled: boolean) => void;
  connectionStatus?: 'connected' | 'connecting' | 'disconnected' | 'error';
  webcamStatus?: 'active' | 'inactive' | 'error' | 'connecting';
}

const PrivacySettings: React.FC<PrivacySettingsProps> = ({ 
  isCollecting, 
  onToggleCollection, 
  connectionStatus = 'disconnected',
  webcamStatus = 'inactive'
}) => {
  const [dataSettings, setDataSettings] = useState({
    keyboard: true,
    mouse: true,
    webcam: true,
    biometric: false,
    apps: true
  });

  const [privacySettings, setPrivacySettings] = useState({
    autoDelete: 90,
    encryption: true,
    localOnly: true,
    anonymize: true
  });

  const getConnectionIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <Wifi className="text-emerald-400" size={16} />;
      case 'connecting':
        return <Wifi className="text-yellow-400 animate-pulse" size={16} />;
      case 'error':
        return <AlertCircle className="text-red-400" size={16} />;
      default:
        return <WifiOff className="text-gray-400" size={16} />;
    }
  };

  const getConnectionText = (status: string) => {
    switch (status) {
      case 'connected':
        return '接続済み';
      case 'connecting':
        return '接続中...';
      case 'error':
        return '接続エラー';
      default:
        return '未接続';
    }
  };

  const getWebcamStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <Camera className="text-blue-400" size={16} />;
      case 'error':
        return <AlertCircle className="text-red-400" size={16} />;
      case 'connecting':
        return <AlertCircle className="text-yellow-400" size={16} />;
      default:
        return <Camera className="text-gray-400" size={16} />;
    }
  };

  const getWebcamStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return '視線追跡中';
      case 'error':
        return 'カメラエラー';
      case 'connecting':
        return '接続中';
      default:
        return '無効';
    }
  };

  const dataTypes = [
    {
      id: 'keyboard',
      label: 'キーボード入力パターン',
      description: 'タイピング速度、リズム、エラー率の分析（文字内容は記録されません）',
      icon: '⌨️',
      sensitive: false
    },
    {
      id: 'mouse',
      label: 'マウス操作データ',
      description: '軌跡の滑らかさ、クリック精度、移動パターンの分析',
      icon: '🖱️',
      sensitive: false
    },
    {
      id: 'webcam',
      label: 'Webカメラ分析',
      description: '視線追跡、まばたき検出、瞳孔径測定（映像は保存されません）',
      icon: '📷',
      sensitive: true
    },
    {
      id: 'biometric',
      label: '生体データ',
      description: '心拍変動、ストレス指標、脳波データ（外部デバイス連携）',
      icon: '❤️',
      sensitive: true
    },
    {
      id: 'apps',
      label: 'アプリケーション使用履歴',
      description: 'アクティブアプリの切り替え、使用時間の記録',
      icon: '📱',
      sensitive: false
    }
  ];

  const handleDataToggle = (id: string) => {
    setDataSettings(prev => ({
      ...prev,
      [id]: !prev[id as keyof typeof prev]
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-2">
          <Shield size={24} className="text-emerald-400" />
          <h2 className="text-xl font-bold text-gray-100 tracking-wide">プライバシー設定</h2>
        </div>
        <p className="text-gray-400 tracking-wide">データ収集の制御とプライバシー保護の設定</p>
      </div>

      {/* Connection Status */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-100 tracking-wide">データ収集システムの状態</h3>
            <p className="text-sm text-gray-400 mt-2 tracking-wide">リアルタイムデータ収集の接続状況</p>
          </div>
          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm ${
            connectionStatus === 'connected' 
              ? 'bg-emerald-950/30 text-emerald-300 border border-emerald-800/30' 
              : connectionStatus === 'connecting'
              ? 'bg-yellow-950/30 text-yellow-300 border border-yellow-800/30'
              : 'bg-red-950/30 text-red-300 border border-red-800/30'
          }`}>
            {getConnectionIcon(connectionStatus)}
            <span className="font-medium">
              {getConnectionText(connectionStatus)}
            </span>
          </div>
        </div>
        
        <div className={`p-5 rounded-xl border backdrop-blur-sm ${
          connectionStatus === 'connected' 
            ? 'bg-emerald-950/30 border-emerald-700/30' 
            : 'bg-red-950/30 border-red-700/30'
        }`}>
          <div className="flex items-center gap-2">
            {connectionStatus === 'connected' ? (
              <>
                <Wifi size={16} className="text-emerald-400" />
                <span className="text-sm font-medium text-emerald-300 tracking-wide">
                  データ収集システムが正常に接続されています
                </span>
              </>
            ) : (
              <>
                <WifiOff size={16} className="text-red-400" />
                <span className="text-sm font-medium text-red-300 tracking-wide">
                  データ収集システムとの接続が確立されていません
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Webカメラステータス */}
      {webcamStatus !== 'inactive' && (
        <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-8 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-100 tracking-wide">Webカメラシステムの状態</h3>
              <p className="text-sm text-gray-400 mt-2 tracking-wide">視線追跡システムの動作状況</p>
            </div>
            <div className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm ${
              webcamStatus === 'active' 
                ? 'bg-blue-950/30 text-blue-300 border border-blue-800/30' 
                : webcamStatus === 'error'
                ? 'bg-red-950/30 text-red-300 border-red-800/30'
                : 'bg-yellow-950/30 text-yellow-300 border-yellow-800/30'
            }`}>
              {getWebcamStatusIcon(webcamStatus)}
              <span className="font-medium">
                {getWebcamStatusText(webcamStatus)}
              </span>
            </div>
          </div>
          
          <div className={`p-5 rounded-xl border backdrop-blur-sm ${
            webcamStatus === 'active' 
              ? 'bg-blue-950/30 border-blue-700/30' 
              : 'bg-red-950/30 border-red-700/30'
          }`}>
            <div className="flex items-center gap-2">
              {webcamStatus === 'active' ? (
                <>
                  <Camera size={16} className="text-blue-400" />
                  <span className="text-sm font-medium text-blue-300 tracking-wide">
                    視線追跡システムが正常に動作しています
                  </span>
                </>
              ) : (
                <>
                  <AlertCircle size={16} className="text-red-400" />
                  <span className="text-sm font-medium text-red-300 tracking-wide">
                    {webcamStatus === 'error' ? 'Webカメラでエラーが発生しています' : 'Webカメラの権限が拒否されています'}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Master Control */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-100 tracking-wide">データ収集の総合制御</h3>
            <p className="text-sm text-gray-400 mt-2 tracking-wide">全てのデータ収集を一時停止できます</p>
          </div>
          <button
            onClick={() => onToggleCollection(!isCollecting)}
            disabled={connectionStatus !== 'connected'}
            className={`relative inline-flex h-9 w-16 items-center rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-gray-900 shadow-lg ${
              isCollecting && connectionStatus === 'connected' ? 'bg-emerald-500 shadow-emerald-500/25' : 'bg-gray-600'
            } ${connectionStatus !== 'connected' ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <span
              className={`inline-block h-7 w-7 transform rounded-full bg-white transition-transform shadow-lg ${
                isCollecting && connectionStatus === 'connected' ? 'translate-x-8' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
        
        <div className={`p-5 rounded-xl border backdrop-blur-sm ${
          isCollecting && connectionStatus === 'connected'
            ? 'bg-emerald-950/30 border-emerald-700/30' 
            : 'bg-rose-950/30 border-rose-700/30'
        }`}>
          <div className="flex items-center gap-2">
            {isCollecting && connectionStatus === 'connected' ? (
              <>
                <Eye size={16} className="text-emerald-400" />
                <span className="text-sm font-medium text-emerald-300 tracking-wide">データ収集が有効です</span>
              </>
            ) : (
              <>
                <EyeOff size={16} className="text-rose-400" />
                <span className="text-sm font-medium text-rose-300 tracking-wide">
                  {connectionStatus !== 'connected' ? '接続エラーのためデータ収集が停止されています' : 'データ収集が停止されています'}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Data Collection Settings */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-8 shadow-2xl">
        <h3 className="text-lg font-semibold text-gray-100 mb-6 tracking-wide">収集データの詳細設定</h3>
        <div className="space-y-5">
          {dataTypes.map((dataType) => (
            <div key={dataType.id} className="flex items-start gap-5 p-6 border border-gray-700/30 rounded-xl bg-gray-800/20 backdrop-blur-sm">
              <div className="text-2xl">{dataType.icon}</div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-100 flex items-center gap-3 tracking-wide">
                    {dataType.label}
                    {dataType.sensitive && (
                      <span className="px-3 py-1 text-xs bg-amber-950/30 text-amber-300 rounded-full border border-amber-700/30 tracking-wide">
                        センシティブ
                      </span>
                    )}
                  </h4>
                  <button
                    onClick={() => handleDataToggle(dataType.id)}
                    disabled={!isCollecting || connectionStatus !== 'connected'}
                    className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-gray-900 shadow-lg ${
                      dataSettings[dataType.id as keyof typeof dataSettings] && isCollecting && connectionStatus === 'connected'
                        ? 'bg-blue-500 shadow-blue-500/25' 
                        : 'bg-gray-600'
                    } ${(!isCollecting || connectionStatus !== 'connected') ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform shadow-lg ${
                        dataSettings[dataType.id as keyof typeof dataSettings] && isCollecting && connectionStatus === 'connected'
                          ? 'translate-x-6'
                          : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                <p className="text-sm text-gray-400 tracking-wide leading-relaxed">{dataType.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Privacy Protection */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <Lock size={20} className="text-blue-400" />
          <h3 className="text-lg font-semibold text-gray-100 tracking-wide">プライバシー保護機能</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 bg-blue-950/20 backdrop-blur-sm rounded-xl border border-blue-700/20">
            <div className="flex items-center gap-2 mb-2">
              <Database size={16} className="text-blue-400" />
              <span className="font-medium text-blue-300 tracking-wide">ローカル保存</span>
            </div>
            <p className="text-sm text-blue-200 tracking-wide leading-relaxed">
              全てのデータはお使いのデバイス内にのみ保存され、外部サーバーには送信されません。
            </p>
          </div>
          
          <div className="p-6 bg-emerald-950/20 backdrop-blur-sm rounded-xl border border-emerald-700/20">
            <div className="flex items-center gap-2 mb-2">
              <Shield size={16} className="text-emerald-400" />
              <span className="font-medium text-emerald-300 tracking-wide">AES-256暗号化</span>
            </div>
            <p className="text-sm text-emerald-200 tracking-wide leading-relaxed">
              保存されるデータは軍事レベルの暗号化により保護されています。
            </p>
          </div>
          
          <div className="p-6 bg-violet-950/20 backdrop-blur-sm rounded-xl border border-violet-700/20">
            <div className="flex items-center gap-2 mb-2">
              <Eye size={16} className="text-violet-400" />
              <span className="font-medium text-violet-300 tracking-wide">映像非保存</span>
            </div>
            <p className="text-sm text-violet-200 tracking-wide leading-relaxed">
              Webカメラからの映像は分析後即座に削除され、数値データのみが保存されます。
            </p>
          </div>
          
          <div className="p-6 bg-amber-950/20 backdrop-blur-sm rounded-xl border border-amber-700/20">
            <div className="flex items-center gap-2 mb-2">
              <Trash2 size={16} className="text-amber-400" />
              <span className="font-medium text-amber-300 tracking-wide">自動削除</span>
            </div>
            <p className="text-sm text-amber-200 tracking-wide leading-relaxed">
              {privacySettings.autoDelete}日以上古いデータは自動的に削除されます。
            </p>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-8 shadow-2xl">
        <h3 className="text-lg font-semibold text-gray-100 mb-6 tracking-wide">データ管理</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button className="flex items-center justify-center gap-3 px-6 py-4 bg-blue-950/30 hover:bg-blue-950/50 text-blue-300 rounded-xl transition-all duration-200 border border-blue-700/30 hover:border-blue-600/50 backdrop-blur-sm">
            <Download size={16} />
            <span className="tracking-wide">データをエクスポート</span>
          </button>
          
          <button className="flex items-center justify-center gap-3 px-6 py-4 bg-gray-800/30 hover:bg-gray-800/50 text-gray-300 rounded-xl transition-all duration-200 border border-gray-700/30 hover:border-gray-600/50 backdrop-blur-sm">
            <Settings size={16} />
            <span className="tracking-wide">詳細設定</span>
          </button>
          
          <button className="flex items-center justify-center gap-3 px-6 py-4 bg-rose-950/30 hover:bg-rose-950/50 text-rose-300 rounded-xl transition-all duration-200 border border-rose-700/30 hover:border-rose-600/50 backdrop-blur-sm">
            <Trash2 size={16} />
            <span className="tracking-wide">全データ削除</span>
          </button>
        </div>
        
        <div className="mt-8 p-6 bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700/30">
          <h4 className="font-medium text-gray-100 mb-4 tracking-wide">データ使用量</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400 tracking-wide">総保存データ量:</span>
              <span className="font-medium text-gray-100 tracking-wide">127 MB</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400 tracking-wide">過去30日間のデータ:</span>
              <span className="font-medium text-gray-100 tracking-wide">45 MB</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400 tracking-wide">最古のデータ:</span>
              <span className="font-medium text-gray-100 tracking-wide">2024年11月15日</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacySettings;