import React from 'react';
import { mockPosts } from '../data/mockData';
import {
  Plus, Linkedin, Facebook, AtSign, Sparkles,
  ChevronLeft, ChevronRight, X as XIcon, X as ModalClose
} from 'lucide-react';
import { format, startOfWeek, addDays } from 'date-fns';
import { Post } from '../types';

// ─── Helpers ────────────────────────────────────────────────────────────────────
const platformConfig: Record<string, { icon: React.ElementType; bg: string; text: string }> = {
  LinkedIn: { icon: Linkedin, bg: 'bg-indigo-500/15', text: 'text-indigo-400' },
  Threads:  { icon: AtSign,   bg: 'bg-purple-500/15', text: 'text-purple-400' },
  Facebook: { icon: Facebook, bg: 'bg-blue-500/15',   text: 'text-blue-400'   },
  X:        { icon: XIcon,    bg: 'bg-slate-700',     text: 'text-slate-300'  },
};

export default function Content() {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [weekOffset, setWeekOffset]   = React.useState(0);
  const [selectedPost, setSelectedPost] = React.useState<Post | null>(null);

  const weekStart = addDays(startOfWeek(new Date()), weekOffset * 7);
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const weekLabel = `${format(days[0], 'MMM d')} - ${format(days[6], 'MMM d')}`;

  const today = format(new Date(), 'yyyy-MM-dd');

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => setIsGenerating(false), 2000);
  };

  return (
    <div className="animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Content Calendar</h2>
          <p className="text-slate-400 mt-1">AI-driven content strategy and scheduling.</p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-500 hover:bg-indigo-600 active:scale-95 text-white rounded-xl font-bold shadow-[0_0_20px_rgba(99,102,241,0.4)] transition-all disabled:opacity-60"
        >
          {isGenerating ? <Sparkles className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Generate Post
        </button>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">

        {/* ── Calendar ── */}
        <div className="xl:col-span-3 bg-[#1E293B] border border-slate-700/50 rounded-2xl overflow-hidden shadow-sm">

          {/* Calendar toolbar */}
          <div className="p-5 border-b border-slate-700/50 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h3 className="text-base font-bold text-slate-200">Weekly Schedule</h3>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setWeekOffset(w => w - 1)}
                  className="p-1.5 hover:bg-slate-700 rounded-lg text-slate-400 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-sm font-semibold text-slate-300 px-1">{weekLabel}</span>
                <button
                  onClick={() => setWeekOffset(w => w + 1)}
                  className="p-1.5 hover:bg-slate-700 rounded-lg text-slate-400 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0F172A] rounded-lg border border-slate-700">
                <div className="w-2 h-2 bg-indigo-500 rounded-full" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">LinkedIn</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0F172A] rounded-lg border border-slate-700">
                <div className="w-2 h-2 bg-purple-500 rounded-full" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Threads</span>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto custom-scrollbar">
            <div style={{ minWidth: 700 }}>
              {/* Day headers */}
              <div className="grid grid-cols-7 border-b border-slate-700/50">
                {days.map((day) => {
                  const isToday = format(day, 'yyyy-MM-dd') === today;
                  return (
                    <div key={day.toString()} className="p-4 text-center border-r border-slate-700/30 last:border-r-0">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                        {format(day, 'EEE')}
                      </p>
                      <p className={`text-sm font-bold w-8 h-8 flex items-center justify-center mx-auto rounded-full transition-colors ${
                        isToday ? 'bg-indigo-500 text-white shadow-[0_0_12px_rgba(99,102,241,0.5)]' : 'text-slate-300'
                      }`}>
                        {format(day, 'd')}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Post slots */}
              <div className="grid grid-cols-7 min-h-[480px]">
                {days.map((day) => {
                  const dayStr  = format(day, 'yyyy-MM-dd');
                  const dayPosts = mockPosts.filter(p => p.publishTime.startsWith(dayStr)) as Post[];
                  return (
                    <div key={day.toString()} className="p-2 border-r border-slate-700/30 last:border-r-0 space-y-2 bg-[#0F172A]/20">
                      {dayPosts.map((post) => {
                        const cfg = platformConfig[post.platform] ?? platformConfig['X'];
                        const Icon = cfg.icon;
                        const isPublished = post.status === 'Published';
                        return (
                          <div
                            key={post.id}
                            onClick={() => setSelectedPost(post)}
                            className="bg-[#1E293B] border border-slate-700/60 hover:border-slate-500 p-3 rounded-xl cursor-pointer transition-all group"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className={`w-6 h-6 rounded-md flex items-center justify-center ${cfg.bg} ${cfg.text}`}>
                                <Icon className="w-3 h-3" />
                              </div>
                              <span className="text-[9px] font-bold text-slate-500">
                                {format(new Date(post.publishTime), 'HH:mm')}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-300 line-clamp-3 leading-relaxed mb-2">
                              {post.content}
                            </p>
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded inline-block ${
                              isPublished
                                ? 'bg-emerald-500/10 text-emerald-400'
                                : 'bg-amber-500/10 text-amber-400'
                            }`}>
                              {post.status}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ── Sidebar ── */}
        <div className="space-y-5">
          {/* Queue Status */}
          <div className="bg-[#1E293B] border border-slate-700/50 rounded-2xl p-5 shadow-sm">
            <h3 className="text-base font-bold text-slate-100 mb-5">Queue Status</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Scheduled Posts</span>
                <span className="text-sm font-bold text-slate-200">24</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Drafts</span>
                <span className="text-sm font-bold text-slate-200">8</span>
              </div>
              <div className="h-2 bg-[#0F172A] rounded-full overflow-hidden border border-slate-800 mt-2">
                <div className="h-full bg-indigo-500 rounded-full shadow-[0_0_8px_rgba(99,102,241,0.5)]" style={{ width: '75%' }} />
              </div>
              <p className="text-[10px] text-slate-500 text-center font-semibold">75% of weekly goal reached</p>
            </div>
          </div>

          {/* AI Suggestions */}
          <div className="bg-[#1E293B] border border-slate-700/50 rounded-2xl p-5 shadow-sm">
            <h3 className="text-base font-bold text-slate-100 mb-4">AI Suggestions</h3>
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="p-3 bg-[#0F172A] border border-slate-700/60 hover:border-indigo-500/30 rounded-xl cursor-pointer transition-all">
                  <p className="text-[10px] font-bold text-indigo-400 mb-1.5 uppercase tracking-widest">Trending Topic</p>
                  <p className="text-sm text-slate-200 font-semibold mb-2 leading-snug">
                    Impact of AI on Ukrainian construction costs
                  </p>
                  <button className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 hover:text-slate-300 transition-colors">
                    <Sparkles className="w-3 h-3" />
                    Draft post
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Post Preview Modal ── */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setSelectedPost(null)}
        >
          <div
            className="bg-[#1E293B] border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-700/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {(() => {
                  const cfg = platformConfig[selectedPost.platform] ?? platformConfig['X'];
                  const Icon = cfg.icon;
                  return (
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${cfg.bg} ${cfg.text}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                  );
                })()}
                <h3 className="font-bold text-slate-100">Post Preview</h3>
              </div>
              <button
                onClick={() => setSelectedPost(null)}
                className="p-2 hover:bg-slate-700 rounded-full text-slate-400 transition-colors"
              >
                <ModalClose className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 font-bold uppercase tracking-widest">Scheduled Time</span>
                <span className="text-slate-200 font-bold">{format(new Date(selectedPost.publishTime), 'PPp')}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 font-bold uppercase tracking-widest">Status</span>
                <span className={`px-2.5 py-1 rounded font-bold text-[11px] ${
                  selectedPost.status === 'Published'
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : 'bg-amber-500/10 text-amber-400'
                }`}>
                  {selectedPost.status}
                </span>
              </div>
              <div className="bg-[#0F172A] rounded-xl p-5 border border-slate-700/50">
                <p className="text-slate-200 leading-relaxed whitespace-pre-wrap text-sm">{selectedPost.content}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-slate-700/50 rounded-full text-[10px] font-bold text-slate-400 uppercase">
                  Topic: {selectedPost.topic}
                </span>
                <span className="px-3 py-1 bg-slate-700/50 rounded-full text-[10px] font-bold text-slate-400 uppercase">
                  Tone: {selectedPost.tone}
                </span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-[#0F172A]/50 border-t border-slate-700/50 flex justify-end">
              <button
                onClick={() => setSelectedPost(null)}
                className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold border border-slate-700 transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
