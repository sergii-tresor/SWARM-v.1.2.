import React, { useState } from 'react';
import { useSettingsStore } from '../../store/appStore';
import { Plus, ChevronDown, ChevronUp, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export const TopicSelector: React.FC<{ onAddCustom: () => void }> = ({ onAddCustom }) => {
  const { themes, selectedThemeIds, setSelectedThemeIds, setThemes } = useSettingsStore();
  const [expandedThemeId, setExpandedThemeId] = useState<string | null>(null);

  const toggleTheme = (id: string) => {
    if (selectedThemeIds.includes(id)) {
      setSelectedThemeIds(selectedThemeIds.filter(tid => tid !== id));
    } else {
      setSelectedThemeIds([...selectedThemeIds, id]);
    }
  };

  const updateThemeMinusWords = (themeId: string, word: string) => {
    setThemes(themes.map(t => {
      if (t.id === themeId) {
        return { ...t, minusWords: [...t.minusWords, word] };
      }
      return t;
    }));
  };

  const removeThemeMinusWord = (themeId: string, word: string) => {
    setThemes(themes.map(t => {
      if (t.id === themeId) {
        return { ...t, minusWords: t.minusWords.filter(w => w !== word) };
      }
      return t;
    }));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Select Topics</h3>
        <button 
          onClick={onAddCustom}
          className="flex items-center gap-1.5 text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Custom Theme
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {themes.map((theme) => (
          <div 
            key={theme.id}
            className={cn(
              "rounded-xl border transition-all overflow-hidden",
              selectedThemeIds.includes(theme.id) 
                ? "bg-indigo-500/10 border-indigo-500/50" 
                : "bg-slate-800/50 border-slate-700 hover:border-slate-600"
            )}
          >
            <div className="flex items-center p-3">
              <button
                onClick={() => toggleTheme(theme.id)}
                className={cn(
                  "w-5 h-5 rounded border flex items-center justify-center transition-colors mr-3",
                  selectedThemeIds.includes(theme.id)
                    ? "bg-indigo-500 border-indigo-500"
                    : "border-slate-600 hover:border-indigo-500"
                )}
              >
                {selectedThemeIds.includes(theme.id) && (
                  <div className="w-2 h-2 bg-white rounded-sm" />
                )}
              </button>
              
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className={cn(
                    "text-sm font-medium",
                    selectedThemeIds.includes(theme.id) ? "text-indigo-100" : "text-slate-300"
                  )}>
                    {theme.title}
                  </span>
                  {theme.isCustom && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                      AI
                    </span>
                  )}
                </div>
              </div>

              <button 
                onClick={() => setExpandedThemeId(expandedThemeId === theme.id ? null : theme.id)}
                className="p-1 hover:bg-slate-700 rounded-lg transition-colors"
              >
                {expandedThemeId === theme.id ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>
            </div>

            {expandedThemeId === theme.id && (
              <div className="px-3 pb-3 pt-1 border-t border-slate-700/50 bg-slate-900/30">
                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] font-semibold text-slate-500 uppercase mb-1.5 block">
                      Keywords (RU/UA)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {[...theme.keywords.ru, ...theme.keywords.ua].map((kw, i) => (
                        <span key={i} className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <span className="text-[10px] font-semibold text-slate-500 uppercase mb-1.5 block">
                      Theme Minus Words
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {theme.minusWords.map((word, i) => (
                        <span 
                          key={i} 
                          className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-red-500/10 text-red-400 border border-red-500/20"
                        >
                          {word}
                          <button onClick={() => removeThemeMinusWord(theme.id, word)}>
                            <X className="w-2.5 h-2.5 hover:text-red-300" />
                          </button>
                        </span>
                      ))}
                      <input 
                        type="text"
                        placeholder="+ add"
                        className="bg-transparent border-none text-[10px] text-slate-400 focus:ring-0 p-0 w-12"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            const val = e.currentTarget.value.trim();
                            if (val) {
                              updateThemeMinusWords(theme.id, val);
                              e.currentTarget.value = '';
                            }
                          }
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
