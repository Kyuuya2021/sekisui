import React from 'react';
import { Globe, Check } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const LanguageToggle: React.FC = () => {
  const { language, setLanguage } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(language === 'ja' ? 'en' : 'ja');
  };

  return (
    <div className="flex items-center gap-2">
      <Globe size={16} className="text-gray-400" />
      <button
        onClick={toggleLanguage}
        className="relative inline-flex h-8 w-16 items-center rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-gray-900 shadow-lg bg-gray-700 hover:bg-gray-600"
      >
        <span
          className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform shadow-lg flex items-center justify-center ${
            language === 'ja' ? 'translate-x-1' : 'translate-x-9'
          }`}
        >
          <span className="text-xs font-bold text-gray-700">
            {language === 'ja' ? 'JA' : 'EN'}
          </span>
        </span>
        <div className="absolute inset-0 flex items-center justify-between px-2 pointer-events-none">
          <span className="text-xs font-medium text-gray-300">JA</span>
          <span className="text-xs font-medium text-gray-300">EN</span>
        </div>
      </button>
      {language === 'ja' && (
        <span className="text-xs text-gray-400">日本語</span>
      )}
      {language === 'en' && (
        <span className="text-xs text-gray-400">English</span>
      )}
    </div>
  );
};

export default LanguageToggle;
