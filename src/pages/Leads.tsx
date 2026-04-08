import React, { useEffect, useState, useMemo } from 'react';
import { api } from '../lib/api';
import { Lead } from '../types';
import {
  Download, Search, SlidersHorizontal, Eye, MessageCircle, Trash2,
  Linkedin, Facebook, AtSign, Flame, TrendingUp, Snowflake, X as XIcon
} from 'lucide-react';
import { format } from 'date-fns';

// ─── Platform Cell ──────────────────────────────────────────────────────────────
const PlatformCell = ({ platform }: { platform: string }) => {
  const key = (platform || '').toLowerCase();
  const cfg: Record<string, { icon: React.ReactNode; label: string; color: string }> = {
    linkedin: { icon: <Linkedin className="w-3.5 h-3.5" />, label: 'LinkedIn', color: 'text-indigo-400' },
    facebook: { icon: <Facebook className="w-3.5 h-3.5" />, label: 'Facebook', color: 'text-blue-400' },
    threads:  { icon: <AtSign   className="w-3.5 h-3.5" />, label: 'Threads',  color: 'text-slate-300' },
    x:        { icon: <XIcon    className="w-3.5 h-3.5" />, label: 'X',        color: 'text-slate-200' },
  };
  const { icon, label, color } = cfg[key] ?? cfg.threads;
  return (
    <div className={`flex items-center gap-1.5 text-sm font-medium ${color}`}>
      {icon}
      <span className="text-slate-300">{label}</span>
    </div>
  );
};

// ─── Segment Badge ──────────────────────────────────────────────────────────────
const SegmentBadge = ({ score }: { score: number }) => {
  if (score >= 8) return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-500/10 border border-orange-500/25 text-orange-400 text-[10px] font-bold tracking-wide">
      <Flame className="w-2.5 h-2.5" /> Hot
    </span>
  );
  if (score >= 5) return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/25 text-amber-400 text-[10px] font-bold tracking-wide">
      <TrendingUp className="w-2.5 h-2.5" /> Warm
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-500/10 border border-sky-500/20 text-sky-400 text-[10px] font-bold tracking-wide">
      <Snowflake className="w-2.5 h-2.5" /> Cold
    </span>
  );
};

// ─── Score Bar ──────────────────────────────────────────────────────────────────
const ScoreBar = ({ score }: { score: number }) => {
  const pct = Math.min(100, Math.max(0, (score / 10) * 100));
  const color = score >= 8 ? 'bg-emerald-400' : score >= 5 ? 'bg-amber-400' : 'bg-slate-600';
  const textColor = score >= 8 ? 'text-emerald-400' : score >= 5 ? 'text-amber-400' : 'text-slate-500';
  const glowColor = score >= 8 ? 'shadow-[0_0_8px_rgba(52,211,153,0.5)]' : score >= 5 ? 'shadow-[0_0_8px_rgba(251,191,36,0.4)]' : '';

  return (
    <div className="flex items-center gap-2">
      {/* Progress bar */}
      <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/60">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color} ${glowColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {/* Score number */}
      <span className={`text-xs font-bold w-6 text-right tabular-nums ${textColor}`}>
        {score > 0 ? score.toFixed(1) : '—'}
      </span>
    </div>
  );
};

// ─── Status Pill ────────────────────────────────────────────────────────────────
const StatusPill = ({ status }: { status: string }) => {
  const s = (status || 'SCRAPED').toUpperCase();
  const map: Record<string, string> = {
    QUALIFIED:    'bg-amber-500/10 border-amber-500/25 text-amber-400',
    CONVERTED:    'bg-emerald-500/10 border-emerald-500/25 text-emerald-400',
    CONTACTED:    'bg-indigo-500/10 border-indigo-500/25 text-indigo-300',
    SCORED:       'bg-purple-500/10 border-purple-500/20 text-purple-300',
    REPLIED:      'bg-teal-500/10 border-teal-500/20 text-teal-300',
    SCRAPED:      'bg-slate-700/50 border-slate-600/50 text-slate-400',
    NEEDS_REVIEW: 'bg-rose-500/10 border-rose-500/25 text-rose-400',
  };
  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-widest uppercase border ${map[s] ?? map.SCRAPED}`}>
      {s}
    </span>
  );
};

// ─── Intent Badge ───────────────────────────────────────────────────────────────
const IntentBadge = ({ lead }: { lead: Lead }) => {
  // Derive intent from score / keywords in text
  const text = (lead.text || '').toLowerCase();
  if (text.includes('urgent') || text.includes('срочно') || text.includes('нужно') || lead.aiScore >= 8)
    return <span className="text-[10px] font-bold text-rose-400">🔥 Urgent</span>;
  if (lead.aiScore >= 5)
    return <span className="text-[10px] font-bold text-amber-400">📌 Active</span>;
  return <span className="text-[10px] text-slate-600 font-medium">Passive</span>;
};

// ─── Table Header ───────────────────────────────────────────────────────────────
const TH = ({ label, className = '' }: { label: string; className?: string }) => (
  <th className={`text-[10px] font-bold uppercase tracking-widest text-slate-500 py-3 px-4 text-left whitespace-nowrap ${className}`}>
    {label}
  </th>
);

// ─── Main Page ──────────────────────────────────────────────────────────────────
export default function Leads() {
  const [leads, setLeads]     = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [filter, setFilter]   = useState<'all'|'hot'|'warm'|'cold'>('all');

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = await api.leads.getAll();
        const sorted = [...data].sort(
          (a, b) =>
            new Date(b.lastActivity || b.createdAt).getTime() -
            new Date(a.lastActivity || a.createdAt).getTime()
        );
        setLeads(sorted);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    })();
  }, []);

  const filtered = useMemo(() => {
    let result = leads;
    if (filter === 'hot')  result = result.filter(l => l.aiScore >= 8);
    if (filter === 'warm') result = result.filter(l => l.aiScore >= 5 && l.aiScore < 8);
    if (filter === 'cold') result = result.filter(l => l.aiScore < 5);
    const q = search.toLowerCase();
    if (!q) return result;
    return result.filter(l =>
      l.name?.toLowerCase().includes(q) ||
      l.company?.toLowerCase().includes(q) ||
      l.text?.toLowerCase().includes(q)
    );
  }, [leads, search, filter]);

  const stats = useMemo(() => ({
    hot:  leads.filter(l => l.aiScore >= 8).length,
    warm: leads.filter(l => l.aiScore >= 5 && l.aiScore < 8).length,
    cold: leads.filter(l => l.aiScore < 5).length,
  }), [leads]);

  return (
    <div className="flex flex-col animate-in fade-in duration-500 min-h-0" style={{ height: 'calc(100vh - 6rem)' }}>

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5 flex-shrink-0">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Lead Management</h2>
          <p className="text-slate-400 mt-1 text-sm">{filtered.length} leads found</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-[0_0_20px_rgba(99,102,241,0.35)] transition-all active:scale-95 whitespace-nowrap">
          <Download className="w-4 h-4" />
          <span className="hidden sm:inline">Export CSV</span>
        </button>
      </div>

      {/* ── Segment Quick-filters ───────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-2 mb-4 flex-shrink-0">
        {([
          { key: 'all',  label: 'All',  count: leads.length },
          { key: 'hot',  label: '🔥 Hot',  count: stats.hot  },
          { key: 'warm', label: '📌 Warm', count: stats.warm },
          { key: 'cold', label: '❄️ Cold', count: stats.cold },
        ] as const).map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              filter === f.key
                ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'
                : 'bg-transparent border-slate-700 text-slate-500 hover:border-slate-500 hover:text-slate-300'
            }`}
          >
            {f.label}
            <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${filter === f.key ? 'bg-indigo-500/20 text-indigo-300' : 'bg-slate-800 text-slate-500'}`}>
              {f.count}
            </span>
          </button>
        ))}
      </div>

      {/* ── Search + Filters ────────────────────────────────────────────────── */}
      <div className="flex gap-2 sm:gap-3 mb-4 flex-shrink-0">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, company, bio..."
            className="w-full bg-[#1E293B] border border-slate-700 hover:border-slate-600 focus:border-indigo-500/50 text-slate-200 rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 transition-all text-sm placeholder:text-slate-600"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-[#1E293B] border border-slate-700 hover:border-slate-500 text-slate-400 hover:text-slate-200 rounded-xl transition-all text-sm font-bold whitespace-nowrap">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Filters</span>
        </button>
      </div>

      {/* ── Table ───────────────────────────────────────────────────────────── */}
      <div className="flex-1 min-h-0 bg-[#1E293B]/50 border border-slate-700/50 rounded-2xl overflow-hidden flex flex-col shadow-sm">
        {/* Horizontal scroll wrapper */}
        <div className="flex-1 min-h-0 overflow-auto custom-scrollbar">
          <table className="w-full border-collapse" style={{ minWidth: 860 }}>
            {/* Head */}
            <thead className="sticky top-0 z-10">
              <tr className="bg-[#0F172A] border-b border-slate-700/60">
                <TH label="Lead"        className="pl-5 w-[220px]" />
                <TH label="Platform"    className="w-28" />
                <TH label="Segment"     className="w-24" />
                <TH label="AI Score"    className="w-32" />
                <TH label="Intent"      className="w-24" />
                <TH label="Status"      className="w-28" />
                <TH label="Last Active" className="w-28" />
                <TH label="Actions"     className="w-24 text-right pr-5" />
              </tr>
            </thead>

            {/* Body */}
            <tbody className="divide-y divide-slate-700/30">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(8)].map((_, j) => (
                      <td key={j} className="px-4 py-4">
                        <div className="h-3 bg-slate-800 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-16 text-slate-500">
                    {search ? 'No leads match your search.' : 'Database is empty. Run the parser to ingest leads.'}
                  </td>
                </tr>
              ) : (
                filtered.map(lead => (
                  <tr
                    key={lead.id}
                    className="hover:bg-slate-800/40 group transition-colors cursor-pointer"
                  >
                    {/* Lead */}
                    <td className="pl-5 pr-4 py-3.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={`https://i.pravatar.cc/40?u=${lead.id}`}
                          alt={lead.name}
                          className="w-8 h-8 rounded-full flex-shrink-0 object-cover ring-1 ring-slate-700"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-200 text-sm truncate leading-snug">
                            {lead.name || 'Unknown'}
                          </p>
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {lead.company || 'No company'}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Platform */}
                    <td className="px-4 py-3.5">
                      <PlatformCell platform={lead.platform} />
                    </td>

                    {/* Segment */}
                    <td className="px-4 py-3.5">
                      <SegmentBadge score={lead.aiScore} />
                    </td>

                    {/* AI Score */}
                    <td className="px-4 py-3.5">
                      <ScoreBar score={lead.aiScore} />
                    </td>

                    {/* Intent */}
                    <td className="px-4 py-3.5">
                      <IntentBadge lead={lead} />
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3.5">
                      <StatusPill status={lead.status || 'SCRAPED'} />
                    </td>

                    {/* Last Active */}
                    <td className="px-4 py-3.5">
                      <span className="text-xs text-slate-400 font-medium tabular-nums">
                        {(() => {
                          try {
                            return format(new Date(lead.lastActivity || lead.createdAt), 'MMM d, yyyy');
                          } catch { return '—'; }
                        })()}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3.5 pr-5">
                      <div className="flex items-center justify-end gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                        <button
                          title="View detail"
                          className="p-1.5 text-slate-500 hover:text-slate-200 hover:bg-slate-700 rounded-lg transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          title="Message"
                          className="p-1.5 text-slate-500 hover:text-indigo-400 hover:bg-slate-700 rounded-lg transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </button>
                        <button
                          title="Archive"
                          className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-700 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        {!loading && filtered.length > 0 && (
          <div className="border-t border-slate-700/50 px-5 py-3 flex items-center justify-between bg-[#0F172A]/30 flex-shrink-0">
            <span className="text-xs text-slate-500">
              Showing <span className="text-slate-300 font-semibold">{filtered.length}</span> of <span className="text-slate-300 font-semibold">{leads.length}</span> leads
            </span>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1"><Flame className="w-3 h-3 text-orange-400" />{stats.hot} hot</span>
              <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3 text-amber-400" />{stats.warm} warm</span>
              <span className="flex items-center gap-1"><Snowflake className="w-3 h-3 text-sky-400" />{stats.cold} cold</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
