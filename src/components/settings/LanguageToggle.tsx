import React from 'react';
import { useSettingsStore } from '../../store/appStore';
import { Language } from '../../types';
import { cn } from '../../lib/utils';

export const LanguageToggle: React.FC = () => {
  const { activeLanguages, setActiveLanguages } = useSettingsStore();

  const toggleLanguage = (lang: Language) => {
    if (activeLanguages.includes(lang)) {
      // Don't allow deselecting all languages
      if (activeLanguages.length > 1) {
        setActiveLanguages(activeLanguages.filter(l => l !== lang));
      }
    } else {
      setActiveLanguages([...activeLanguages, lang]);
    }
  };

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Languages</h3>
      <div className="flex gap-4">
        <button
          onClick={() => toggleLanguage('ru')}
          className={cn(
            "flex items-center gap-3 px-4 py-3 rounded-xl border transition-all flex-1",
            activeLanguages.includes('ru')
              ? "bg-indigo-500/10 border-indigo-500/50 text-indigo-100"
              : "bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-600"
          )}
        >
          <div className={cn(
            "w-4 h-4 rounded border flex items-center justify-center transition-colors",
            activeLanguages.includes('ru') ? "bg-indigo-500 border-indigo-500" : "border-slate-600"
          )}>
            {activeLanguages.includes('ru') && <div className="w-1.5 h-1.5 bg-white rounded-sm" />}
          </div>
          <span className="text-sm font-medium">🇷🇺 Русский (Primary)</span>
        </button>

        <button
          onClick={() => toggleLanguage('ua')}
          className={cn(
            "flex items-center gap-3 px-4 py-3 rounded-xl border transition-all flex-1",
            activeLanguages.includes('ua')
              ? "bg-indigo-500/10 border-indigo-500/50 text-indigo-100"
              : "bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-600"
          )}
        >
          <div className={cn(
            "w-4 h-4 rounded border flex items-center justify-center transition-colors",
            activeLanguages.includes('ua') ? "bg-indigo-500 border-indigo-500" : "border-slate-600"
          )}>
            {activeLanguages.includes('ua') && <div className="w-1.5 h-1.5 bg-white rounded-sm" />}
          </div>
          <span className="text-sm font-medium">🇺🇦 Українська (Secondary)</span>
        </button>
      </div>
    </div>
  );
};
