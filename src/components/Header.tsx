import React from 'react';
import { Brain, Activity } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const Header: React.FC = () => {
  const { t } = useLanguage();

  return (
    <header className="bg-gray-950/95 backdrop-blur-xl border-b border-gray-800/50 sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <Brain size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-100 tracking-wide">Sekisui</h1>
              <p className="text-xs text-gray-400 tracking-wide">{t('header.subtitle')}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-2 bg-emerald-950/30 rounded-lg border border-emerald-700/30">
              <Activity size={16} className="text-emerald-400" />
              <span className="text-sm font-medium text-emerald-300 tracking-wide">{t('header.monitoring.active')}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;