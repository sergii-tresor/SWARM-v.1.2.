import React from 'react';
import { useSettingsStore } from '../../store/appStore';
import { Sliders, Zap, RefreshCw } from 'lucide-react';
import { cn } from '../../lib/utils';

export const ParsingStrategy: React.FC = () => {
  const { 
    oneThemePerSession, 
    setOneThemePerSession,
    randomizeKeys,
    setRandomizeKeys,
    refreshMin,
    refreshMax,
    setRefreshRange
  } = useSettingsStore();

  return (
    <div className="space-y-6">
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Parsing Strategy</h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          onClick={() => setOneThemePerSession(!oneThemePerSession)}
          className={cn(
            "flex items-center justify-between p-4 rounded-xl border transition-all",
            oneThemePerSession
              ? "bg-indigo-500/10 border-indigo-500/50 text-indigo-100"
              : "bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-600"
          )}
        >
          <div className="flex items-center gap-3">
            <Zap className={cn("w-4 h-4", oneThemePerSession ? "text-indigo-400" : "text-slate-500")} />
            <span className="text-sm font-medium">One theme per session</span>
          </div>
          <div className={cn(
            "w-10 h-5 rounded-full relative transition-colors",
            oneThemePerSession ? "bg-indigo-500" : "bg-slate-700"
          )}>
            <div className={cn(
              "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
              oneThemePerSession ? "right-1" : "left-1"
            )} />
          </div>
        </button>

        <button
          onClick={() => setRandomizeKeys(!randomizeKeys)}
          className={cn(
            "flex items-center justify-between p-4 rounded-xl border transition-all",
            randomizeKeys
              ? "bg-indigo-500/10 border-indigo-500/50 text-indigo-100"
              : "bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-600"
          )}
        >
          <div className="flex items-center gap-3">
            <RefreshCw className={cn("w-4 h-4", randomizeKeys ? "text-indigo-400" : "text-slate-500")} />
            <span className="text-sm font-medium">Random key rotation</span>
          </div>
          <div className={cn(
            "w-10 h-5 rounded-full relative transition-colors",
            randomizeKeys ? "bg-indigo-500" : "bg-slate-700"
          )}>
            <div className={cn(
              "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
              randomizeKeys ? "right-1" : "left-1"
            )} />
          </div>
        </button>
      </div>

      <div className="space-y-4 p-4 bg-slate-900/50 border border-slate-700 rounded-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-slate-400" />
            <span className="text-sm font-medium text-slate-300">Session interval</span>
          </div>
          <span className="text-xs font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md">
            {refreshMin}m — {refreshMax}m
          </span>
        </div>
        
        <div className="space-y-6 pt-2">
          <div className="relative h-1.5 bg-slate-700 rounded-full">
            <div 
              className="absolute h-full bg-indigo-500 rounded-full"
              style={{ 
                left: `${(refreshMin / 1440) * 100}%`, 
                right: `${100 - (refreshMax / 1440) * 100}%` 
              }}
            />
            <input 
              type="range" 
              min="15" 
              max="1440" 
              step="15"
              value={refreshMin}
              onChange={(e) => setRefreshRange(Math.min(parseInt(e.target.value), refreshMax - 15), refreshMax)}
              className="absolute w-full h-full opacity-0 cursor-pointer z-10"
            />
            <input 
              type="range" 
              min="15" 
              max="1440" 
              step="15"
              value={refreshMax}
              onChange={(e) => setRefreshRange(refreshMin, Math.max(parseInt(e.target.value), refreshMin + 15))}
              className="absolute w-full h-full opacity-0 cursor-pointer z-10"
            />
          </div>
          <div className="flex justify-between text-[10px] text-slate-500 font-medium px-1">
            <span>15m</span>
            <span>6h</span>
            <span>12h</span>
            <span>24h</span>
          </div>
        </div>
        <p className="text-[10px] text-slate-500 italic">
          The parser will wait a random amount of time between {refreshMin} and {refreshMax} minutes between sessions to avoid detection.
        </p>
      </div>
    </div>
  );
};
