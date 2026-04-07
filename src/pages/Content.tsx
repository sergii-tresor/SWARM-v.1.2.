import React from 'react';
import { mockPosts } from '../data/mockData';
import { 
  Plus, 
  Linkedin, 
  Facebook, 
  AtSign, 
  X as XIcon, 
  Sparkles,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';
import { cn } from '../lib/utils';
import { format, startOfWeek, addDays } from 'date-fns';
import { Post } from '../types';

const platformIcons = {
  LinkedIn: Linkedin,
  Threads: AtSign,
  Facebook: Facebook,
  X: XIcon,
};

export default function Content() {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [selectedPost, setSelectedPost] = React.useState<Post | null>(null);
  const weekStart = startOfWeek(new Date());
  const days = Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i));

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => setIsGenerating(false), 2000);
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-50 tracking-tight">Content Calendar</h2>
          <p className="text-sm sm:text-base text-slate-400">AI-driven content strategy and scheduling.</p>
        </div>
        <button 
          onClick={handleGenerate}
          disabled={isGenerating}
          className="flex items-center justify-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-indigo-500/20 transition-all disabled:opacity-50 min-h-[48px]"
        >
          {isGenerating ? <Sparkles className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Generate Post
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        <div className="xl:col-span-3">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
            <div className="p-4 sm:p-6 border-b border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <h3 className="text-lg font-bold text-slate-100">Weekly Schedule</h3>
                <div className="flex items-center gap-1">
                  <button className="p-1.5 hover:bg-slate-700 rounded-md text-slate-400"><ChevronLeft className="w-4 h-4" /></button>
                  <span className="text-sm font-medium text-slate-300">Apr 6 - Apr 12</span>
                  <button className="p-1.5 hover:bg-slate-700 rounded-md text-slate-400"><ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 rounded-lg border border-slate-700">
                  <div className="w-2 h-2 bg-indigo-500 rounded-full" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase">LinkedIn</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 rounded-lg border border-slate-700">
                  <div className="w-2 h-2 bg-purple-500 rounded-full" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Threads</span>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto scrollbar-hide">
              <div className="min-w-[700px]">
                <div className="grid grid-cols-7 border-b border-slate-700">
                  {days.map((day) => (
                    <div key={day.toString()} className="p-4 border-r border-slate-700 last:border-r-0 text-center">
                      <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">{format(day, 'EEE')}</p>
                      <p className={cn(
                        "text-sm font-bold w-8 h-8 flex items-center justify-center mx-auto rounded-full",
                        format(day, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd') ? "bg-indigo-500 text-white" : "text-slate-300"
                      )}>
                        {format(day, 'd')}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 min-h-[500px]">
                  {days.map((day) => {
                    const dayPosts = mockPosts.filter(p => p.publishTime.startsWith(format(day, 'yyyy-MM-dd'))) as Post[];
                    return (
                      <div key={day.toString()} className="p-3 border-r border-slate-700 last:border-r-0 space-y-3 bg-slate-900/20">
                        {dayPosts.map((post) => {
                          const Icon = platformIcons[post.platform];
                          return (
                            <div 
                              key={post.id} 
                              onClick={() => setSelectedPost(post)}
                              className="bg-slate-800 border border-slate-700 p-3 rounded-xl shadow-sm hover:border-slate-600 transition-all cursor-pointer group"
                            >
                              <div className="flex items-center justify-between mb-2">
                                <div className={cn(
                                  "w-6 h-6 rounded-md flex items-center justify-center",
                                  post.platform === 'LinkedIn' ? "bg-indigo-500/10 text-indigo-400" :
                                  post.platform === 'Threads' ? "bg-purple-500/10 text-purple-400" :
                                  post.platform === 'Facebook' ? "bg-blue-500/10 text-blue-500" :
                                  "bg-slate-700 text-slate-400"
                                )}>
                                  <Icon className="w-3.5 h-3.5" />
                                </div>
                                <span className="text-[9px] font-bold text-slate-500 uppercase">{format(new Date(post.publishTime), 'HH:mm')}</span>
                              </div>
                              <p className="text-[11px] text-slate-300 line-clamp-3 leading-relaxed mb-2">
                                {post.content}
                              </p>
                              <div className={cn(
                                "text-[9px] font-bold px-1.5 py-0.5 rounded inline-block",
                                post.status === 'Published' ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"
                              )}>
                                {post.status}
                              </div>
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
        </div>

        <div className="space-y-6">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-slate-100 mb-4">Queue Status</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Scheduled Posts</span>
                <span className="text-sm font-bold text-slate-200">24</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Drafts</span>
                <span className="text-sm font-bold text-slate-200">8</span>
              </div>
              <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 w-3/4" />
              </div>
              <p className="text-[10px] text-slate-500 text-center font-medium">75% of weekly goal reached</p>
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-slate-100 mb-4">AI Suggestions</h3>
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="p-3 bg-slate-900/50 border border-slate-700 rounded-xl hover:border-indigo-500/30 transition-all cursor-pointer">
                  <p className="text-xs font-bold text-indigo-400 mb-1">Trending Topic</p>
                  <p className="text-sm text-slate-200 font-medium mb-2">Impact of AI on Ukrainian construction costs</p>
                  <button className="text-[10px] font-bold text-slate-500 hover:text-slate-300 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    Draft post
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Post Preview Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-slate-700 flex items-center justify-between bg-slate-800/50">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center",
                  selectedPost.platform === 'LinkedIn' ? "bg-indigo-500/10 text-indigo-400" :
                  selectedPost.platform === 'Threads' ? "bg-purple-500/10 text-purple-400" :
                  selectedPost.platform === 'Facebook' ? "bg-blue-500/10 text-blue-500" :
                  "bg-slate-700 text-slate-400"
                )}>
                  {React.createElement(platformIcons[selectedPost.platform], { className: "w-4 h-4" })}
                </div>
                <h3 className="font-bold text-slate-100">Post Preview</h3>
              </div>
              <button 
                onClick={() => setSelectedPost(null)}
                className="p-2 hover:bg-slate-700 rounded-full text-slate-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                  <span className="text-slate-500">Scheduled Time</span>
                  <span className="text-slate-200">{format(new Date(selectedPost.publishTime), 'PPP p')}</span>
                </div>
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                  <span className="text-slate-500">Status</span>
                  <span className={cn(
                    "px-2 py-0.5 rounded",
                    selectedPost.status === 'Published' ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"
                  )}>
                    {selectedPost.status}
                  </span>
                </div>
              </div>
              <div className="bg-slate-900 rounded-xl p-6 border border-slate-700">
                <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">
                  {selectedPost.content}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-slate-700/50 rounded-full text-[10px] font-bold text-slate-400 uppercase">Topic: {selectedPost.topic}</span>
                <span className="px-3 py-1 bg-slate-700/50 rounded-full text-[10px] font-bold text-slate-400 uppercase">Tone: {selectedPost.tone}</span>
              </div>
            </div>
            <div className="p-4 bg-slate-900/50 border-t border-slate-700 flex justify-end">
              <button 
                onClick={() => setSelectedPost(null)}
                className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold transition-all border border-slate-700"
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
