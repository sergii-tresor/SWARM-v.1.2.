import React, { useEffect, useState } from 'react';
import {
  Linkedin, Facebook, AtSign, ChevronRight, MoreVertical, Clock
} from 'lucide-react';
import { api } from '../lib/api';
import { Lead } from '../types';
import { formatDistanceToNow } from 'date-fns';

// ─── Config ─────────────────────────────────────────────────────────────────────
const COLUMNS = [
  { id: 'Scraped',   title: 'Scraped'   },
  { id: 'Scored',    title: 'Scored'    },
  { id: 'Qualified', title: 'Qualified' },
  { id: 'Contacted', title: 'Contacted' },
  { id: 'Replied',   title: 'Replied'   },
  { id: 'Converted', title: 'Converted' },
];

// Platform icon helper
const PlatformIcon = ({ platform }: { platform: string }) => {
  const p = (platform || '').toLowerCase();
  if (p === 'linkedin') return <Linkedin className="w-3 h-3" />;
  if (p === 'facebook') return <Facebook className="w-3 h-3" />;
  if (p === 'threads')  return <AtSign   className="w-3 h-3" />;
  return <span className="text-[10px] font-black">X</span>;
};

const platformBg: Record<string, string> = {
  linkedin: 'bg-indigo-500/15 text-indigo-400',
  facebook: 'bg-blue-500/15 text-blue-400',
  threads:  'bg-purple-500/15 text-purple-400',
  x:        'bg-slate-700 text-slate-300',
};

// Score badge color
const scoreBadgeStyle = (score: number) => {
  if (score >= 8) return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20';
  if (score >= 5) return 'bg-amber-500/15 text-amber-400 border-amber-500/20';
  return 'bg-rose-500/15 text-rose-400 border-rose-500/20';
};

// ─── Single Kanban Card ──────────────────────────────────────────────────────────
function KanbanCard({ lead, onAdvance }: { lead: Lead; onAdvance?: () => void }) {
  const pKey = (lead.platform || '').toLowerCase();
  const platStyle = platformBg[pKey] ?? platformBg['x'];
  const timeAgo = formatDistanceToNow(new Date(lead.lastActivity || lead.createdAt), { addSuffix: false });

  return (
    <div className="bg-[#1E293B] border border-slate-700/60 hover:border-indigo-500/40 rounded-2xl p-4 transition-all cursor-grab active:cursor-grabbing shadow-sm group">
      {/* Top row: platform icon + score + time */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${platStyle}`}>
            <PlatformIcon platform={lead.platform} />
          </div>
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${scoreBadgeStyle(lead.aiScore)}`}>
            Score: {lead.aiScore.toFixed(0)}
          </span>
        </div>
        <div className="flex items-center gap-1 text-[10px] text-slate-500 font-medium">
          <Clock className="w-3 h-3" />
          {timeAgo}
        </div>
      </div>

      {/* Name & Company */}
      <h4 className="text-sm font-bold text-slate-100 leading-snug mb-0.5">{lead.name}</h4>
      <p className="text-xs text-slate-500 mb-4 truncate">{lead.company || lead.platformId || '—'}</p>

      {/* Bottom row: avatar + advance button */}
      <div className="flex items-center justify-between">
        <img
          src={`https://i.pravatar.cc/40?u=${lead.id}`}
          alt={lead.name}
          className="w-7 h-7 rounded-full object-cover border-2 border-slate-700"
        />
        <button
          onClick={(e) => { e.stopPropagation(); onAdvance?.(); }}
          className="p-1.5 bg-[#0F172A] border border-slate-700 hover:border-indigo-500/50 hover:text-indigo-400 rounded-lg text-slate-400 transition-all"
          title="Advance to next stage"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ─── Main Page ──────────────────────────────────────────────────────────────────
export default function Pipeline() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const data = await api.leads.getAll();
      setLeads(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLeads(); }, []);

  const getByStatus = (status: string) => {
    const s = status.toLowerCase();
    return leads.filter((l) => (l.status || 'scraped').toLowerCase() === s);
  };

  return (
    <div className="flex flex-col animate-in fade-in duration-500" style={{ height: 'calc(100vh - 9rem)' }}>
      {/* Header */}
      <div className="mb-6 flex-shrink-0">
        <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Sales Pipeline</h2>
        <p className="text-slate-400 mt-1 text-sm">Track your leads through the conversion funnel.</p>
      </div>

      {/* Kanban board */}
      <div className="flex-1 min-h-0 overflow-x-auto custom-scrollbar pb-4">
        <div className="flex gap-5 h-full" style={{ minWidth: `${COLUMNS.length * 260}px` }}>
          {COLUMNS.map((col, colIdx) => {
            const colLeads = getByStatus(col.id);
            return (
              <div key={col.id} className="flex flex-col min-h-0" style={{ width: 240, flexShrink: 0 }}>
                {/* Column Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-200 text-sm">{col.title}</h3>
                    <span className="bg-slate-800 text-slate-400 text-[10px] font-bold px-1.5 py-0.5 rounded-md border border-slate-700">
                      {loading ? '…' : colLeads.length}
                    </span>
                  </div>
                  <button className="text-slate-600 hover:text-slate-400 transition-colors">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>

                {/* Cards */}
                <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar space-y-3 pr-1">
                  {loading ? (
                    <>
                      {[0, 1, 2].map(i => (
                        <div key={i} className="bg-[#1E293B] border border-slate-700/50 rounded-2xl p-4 animate-pulse h-36" />
                      ))}
                    </>
                  ) : (
                    <>
                      {colLeads.map((lead) => (
                        <KanbanCard
                          key={lead.id}
                          lead={lead}
                          onAdvance={async () => {
                            const nextCol = COLUMNS[colIdx + 1];
                            if (!nextCol) return;
                            // Optimistic update
                            setLeads(prev =>
                              prev.map(l =>
                                l.id === lead.id ? { ...l, status: nextCol.id as any } : l
                              )
                            );
                          }}
                        />
                      ))}
                      {colLeads.length === 0 && (
                        <div className="h-28 border-2 border-dashed border-slate-800 rounded-2xl flex items-center justify-center">
                          <p className="text-xs text-slate-600 font-medium">No leads</p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
