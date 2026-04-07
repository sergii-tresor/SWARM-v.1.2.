import React, { useState } from 'react';
import { useSettingsStore } from '../../store/appStore';
import { generateKeywords } from '../../services/aiService';
import { X, Sparkles, Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export const CustomThemeModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [title, setTitle] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const { addCustomTheme, activeLanguages } = useSettingsStore();

  const handleGenerate = async () => {
    if (!title.trim()) return;
    setIsGenerating(true);
    try {
      const result = await generateKeywords(title, activeLanguages);
      addCustomTheme({
        id: `custom-${Date.now()}`,
        title: title.trim(),
        isCustom: true,
        keywords: {
          ru: result.keywords.ru || [],
          ua: result.keywords.ua || []
        },
        minusWords: result.minusWords
      });
      onClose();
      setTitle('');
    } catch (error) {
      console.error('Failed to generate keywords:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-white">Add Custom Theme</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-lg transition-colors">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Theme Topic</label>
            <input 
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Логистика, Юридические услуги..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 transition-all"
            />
            <p className="text-[10px] text-slate-500 italic">
              AI will generate 5-7 high-frequency keywords and relevant minus words for this topic.
            </p>
          </div>

          <button
            onClick={handleGenerate}
            disabled={!title.trim() || isGenerating}
            className={cn(
              "w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all",
              !title.trim() || isGenerating
                ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                : "bg-indigo-500 hover:bg-indigo-400 text-white shadow-lg shadow-indigo-500/20"
            )}
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating Keywords...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate with AI
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
