import React from 'react';
import { Lightbulb, TrendingUp, Clock, Target, AlertTriangle, Star } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const InsightsPanel: React.FC = () => {
  const { t } = useLanguage();
  const insights = [
    {
      type: 'peak',
      icon: Star,
      titleKey: 'insights.type.peak.title',
      descriptionKey: 'insights.type.peak.description',
      recommendationKey: 'insights.type.peak.recommendation',
      color: 'border-amber-500/50 text-amber-200',
      iconColor: 'text-amber-400'
    },
    {
      type: 'improvement',
      icon: TrendingUp,
      titleKey: 'insights.type.improvement.title',
      descriptionKey: 'insights.type.improvement.description',
      recommendationKey: 'insights.type.improvement.recommendation',
      color: 'border-emerald-500/50 text-emerald-200',
      iconColor: 'text-emerald-400'
    },
    {
      type: 'warning',
      icon: AlertTriangle,
      titleKey: 'insights.type.warning.title',
      descriptionKey: 'insights.type.warning.description',
      recommendationKey: 'insights.type.warning.recommendation',
      color: 'border-amber-500/50 text-amber-200',
      iconColor: 'text-amber-400'
    },
    {
      type: 'habit',
      icon: Target,
      titleKey: 'insights.type.habit.title',
      descriptionKey: 'insights.type.habit.description',
      recommendationKey: 'insights.type.habit.recommendation',
      color: 'border-blue-500/50 text-blue-200',
      iconColor: 'text-blue-400'
    }
  ];

  const weeklyReport = [
    { labelKey: 'insights.weekly.total.focus', valueKey: 'insights.weekly.total.focus.value', changeKey: 'insights.weekly.total.focus.change', positive: true },
    { labelKey: 'insights.weekly.avg.score', valueKey: 'insights.weekly.avg.score.value', changeKey: 'insights.weekly.avg.score.change', positive: true },
    { labelKey: 'insights.weekly.deep.sessions', valueKey: 'insights.weekly.deep.sessions.value', changeKey: 'insights.weekly.deep.sessions.change', positive: true },
    { labelKey: 'insights.weekly.distractions', valueKey: 'insights.weekly.distractions.value', changeKey: 'insights.weekly.distractions.change', positive: true }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-2">
          <Lightbulb size={24} className="text-amber-400" />
          <h2 className="text-xl font-bold text-gray-100 tracking-wide">{t('insights.title')}</h2>
        </div>
        <p className="text-gray-400 tracking-wide">{t('insights.subtitle')}</p>
      </div>

      {/* Weekly Summary */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-8 shadow-2xl">
        <h3 className="text-lg font-semibold text-gray-100 mb-6 tracking-wide">{t('insights.weekly.summary')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {weeklyReport.map((item, index) => (
            <div key={index} className="text-center p-5 bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700/30">
              <div className="text-3xl font-light text-gray-100 mb-2 tracking-tight">{t(item.valueKey)}</div>
              <div className="text-sm text-gray-300 mb-3 tracking-wide">{t(item.labelKey)}</div>
              <div className={`text-xs font-medium tracking-wide ${item.positive ? 'text-emerald-400' : 'text-rose-400'}`}>
                {t(item.changeKey)} {t('insights.weekly.change')}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Insights */}
      <div className="space-y-6">
        {insights.map((insight, index) => {
          const Icon = insight.icon;
          return (
            <div key={index} className={`border-l-4 rounded-r-2xl p-8 bg-gray-900/50 backdrop-blur-xl shadow-2xl border-r border-t border-b border-gray-700/30 ${insight.color}`}>
              <div className="flex items-start gap-5">
                <div className={`w-12 h-12 rounded-xl bg-gray-800/50 backdrop-blur-sm flex items-center justify-center ${insight.iconColor} border border-gray-600/30`}>
                  <Icon size={20} />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-lg mb-3 tracking-wide">{t(insight.titleKey)}</h4>
                  <p className="text-sm leading-relaxed mb-4 tracking-wide">{t(insight.descriptionKey)}</p>
                  <div className="bg-gray-800/30 backdrop-blur-sm rounded-xl p-4 border border-gray-600/20">
                    <p className="text-sm font-medium mb-2 tracking-wide">💡 {t('insights.recommendation')}</p>
                    <p className="text-sm tracking-wide">{t(insight.recommendationKey)}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Productivity Tips */}
      <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-700/30 p-8 shadow-2xl">
        <h3 className="text-lg font-semibold text-gray-100 mb-6 tracking-wide">{t('insights.productivity.tips')}</h3>
        <div className="space-y-6">
          <div className="flex items-start gap-4 p-6 bg-blue-950/20 backdrop-blur-sm rounded-xl border border-blue-700/20">
            <Clock size={20} className="text-blue-400 mt-0.5" />
            <div>
              <h5 className="font-medium text-blue-300 mb-2 tracking-wide">{t('insights.tips.optimal.time.title')}</h5>
              <p className="text-sm text-blue-200 tracking-wide leading-relaxed">
                {t('insights.tips.optimal.time.description')}
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-4 p-6 bg-emerald-950/20 backdrop-blur-sm rounded-xl border border-emerald-700/20">
            <Target size={20} className="text-emerald-400 mt-0.5" />
            <div>
              <h5 className="font-medium text-emerald-300 mb-2 tracking-wide">{t('insights.tips.break.timing.title')}</h5>
              <p className="text-sm text-emerald-200 tracking-wide leading-relaxed">
                {t('insights.tips.break.timing.description')}
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-4 p-6 bg-violet-950/20 backdrop-blur-sm rounded-xl border border-violet-700/20">
            <Lightbulb size={20} className="text-violet-400 mt-0.5" />
            <div>
              <h5 className="font-medium text-violet-300 mb-2 tracking-wide">{t('insights.tips.environment.title')}</h5>
              <p className="text-sm text-violet-200 tracking-wide leading-relaxed">
                {t('insights.tips.environment.description')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsightsPanel;