import React, { useState } from 'react';
import { useSettingsStore } from '../../store/appStore';
import { X, RotateCcw, Plus } from 'lucide-react';

export const MinusWordsInput: React.FC = () => {
  const { globalMinusWords, setGlobalMinusWords, resetGlobalMinusWords } = useSettingsStore();
  const [inputValue, setInputValue] = useState('');

  const addWord = () => {
    if (inputValue.trim() && !globalMinusWords.includes(inputValue.trim())) {
      setGlobalMinusWords([...globalMinusWords, inputValue.trim()]);
      setInputValue('');
    }
  };

  const removeWord = (word: string) => {
    setGlobalMinusWords(globalMinusWords.filter(w => w !== word));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Global Minus Words</h3>
        <button 
          onClick={resetGlobalMinusWords}
          className="flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-300 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset to defaults
        </button>
      </div>

      <div className="p-4 bg-slate-900/50 border border-slate-700 rounded-xl min-h-[120px] flex flex-wrap gap-2 content-start">
        {globalMinusWords.map((word, index) => (
          <div 
            key={index}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400 group"
          >
            <span>{word}</span>
            <button 
              onClick={() => removeWord(word)}
              className="p-0.5 hover:bg-red-500/20 rounded-md transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
        
        <div className="flex items-center gap-2 flex-1 min-w-[120px]">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addWord()}
            placeholder="Add minus word..."
            className="bg-transparent border-none text-xs text-slate-300 focus:ring-0 p-0 w-full"
          />
          <button 
            onClick={addWord}
            className="p-1 text-slate-500 hover:text-indigo-400 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
      <p className="text-[10px] text-slate-500 italic">
        Global minus words are applied to all selected topics automatically.
      </p>
    </div>
  );
};
