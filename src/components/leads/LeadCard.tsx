import React, { useState } from 'react';
import {
  AtSign, MessageCircle, Calendar, Archive, Copy, Check,
  Flame, TrendingUp, Snowflake, Linkedin, Facebook, X as XIcon,
  ExternalLink, User, Hash
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Lead, Segment } from '../../types';
import { api } from '../../lib/api';

// ─── Segment config ───────────────────────────────────────────────────────────

const SEGMENT_CONFIG: Record<Segment, { icon: React.ElementType; color: string; bg: string; label: string }> = {
  Hot:  { icon: Flame,      color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30', label: 'Hot' },
  Warm: { icon: TrendingUp, color: 'text-amber-400',  bg: 'bg-amber-500/10 border-amber-500/30',  label: 'Warm' },
  Cold: { icon: Snowflake,  color: 'text-blue-400',   bg: 'bg-blue-500/10 border-blue-500/30',    label: 'Cold' },
};

const PLATFORM_ICONS = {
  LinkedIn: Linkedin,
  Threads: AtSign,
  Facebook: Facebook,
  X: XIcon,
};

const BRANCH_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  tresor: { label: 'Tresor.tech', color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/30' },
  landing: { label: 'Landing.ua', color: 'text-cyan-400', bg: 'bg-cyan-500/10 border-cyan-500/30' },
  unknown: { label: 'Unknown', color: 'text-slate-400', bg: 'bg-slate-500/10 border-slate-500/30' },
};

// ─── Component ────────────────────────────────────────────────────────────────

interface LeadCardProps {
  lead: Lead;
  onAction?: (action: 'contacted' | 'scheduled' | 'archived', leadId: string) => void;
  onClick?: (lead: Lead) => void;
  compact?: boolean;
}

export function LeadCard({ lead, onAction, onClick }: LeadCardProps) {
  const [copied, setCopied] = useState(false);
  const [acting, setActing] = useState<string | null>(null);

  const segment = lead.segment ?? (lead.aiScore >= 8 ? 'Hot' : lead.aiScore >= 5 ? 'Warm' : 'Cold');
  const seg = SEGMENT_CONFIG[segment];
  const PlatformIcon = PLATFORM_ICONS[lead.platform as keyof typeof PLATFORM_ICONS] ?? AtSign;
  const branch = lead.branch || 'unknown';
  const branchCfg = BRANCH_CONFIG[branch];

  const copyMessage = async () => {
    if (!lead.text) return;
    await navigator.clipboard.writeText(lead.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleContact = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setActing('contact');
    try {
      await api.leads.contact(lead.id);
      onAction?.('contacted', lead.id);
    } catch {
      // optimistic — ignore
    } finally {
      setActing(null);
    }
  };

  const handleArchive = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setActing('archive');
    try {
      await api.leads.archive(lead.id);
      onAction?.('archived', lead.id);
    } catch {
      // optimistic
    } finally {
      setActing(null);
    }
  };

  return (
    <div
      className={cn(
        'bg-slate-800 border rounded-2xl transition-all duration-200 hover:border-slate-600 cursor-pointer overflow-hidden',
        segment === 'Hot'  ? 'border-orange-500/20 hover:border-orange-500/40' :
        segment === 'Warm' ? 'border-amber-500/20  hover:border-amber-500/40' :
                             'border-slate-700',
      )}
      onClick={() => onClick?.(lead)}
    >
      <div className="p-4 sm:p-5">
        {/* Header row */}
        <div className="flex items-start gap-3 mb-4">
          <div className="relative shrink-0">
            {lead.avatar ? (
              <img src={lead.avatar} alt={lead.name} className="w-12 h-12 rounded-xl object-cover border border-slate-700" />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-slate-700 flex items-center justify-center border border-slate-600">
                <User className="w-6 h-6 text-slate-500" />
              </div>
            )}
            <div className="absolute -bottom-1 -right-1 bg-slate-900 p-1 rounded-lg border border-slate-700">
              <PlatformIcon className="w-3 h-3 text-slate-400" />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <p className="text-base font-bold text-slate-100 truncate">{lead.name}</p>
              
              {/* Branch badge */}
              <span className={cn('flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border uppercase tracking-wider', branchCfg.bg, branchCfg.color)}>
                {branchCfg.label}
              </span>
            </div>
            
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <Hash className="w-3 h-3" />
                {lead.platformId || 'no-nick'}
              </span>
              <span>·</span>
              <span className="truncate">{lead.company}</span>
            </div>
          </div>

          {/* Score pill */}
          <div className="flex flex-col items-center gap-1">
            <div className={cn(
              'shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-black border shadow-lg',
              lead.aiScore >= 8 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
              lead.aiScore >= 5 ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
                                  'bg-slate-700 text-slate-400 border-slate-600',
            )}>
              {lead.aiScore > 0 ? lead.aiScore.toFixed(1) : '—'}
            </div>
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Score</span>
          </div>
        </div>

        {/* Original Message (Zero-Data-Loss) */}
        <div className="relative bg-slate-900/40 rounded-xl p-3 mb-4 border border-slate-700/50 group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Original Message</span>
            <button
              onClick={(e) => { e.stopPropagation(); copyMessage(); }}
              className="p-1 text-slate-600 hover:text-indigo-400 transition-colors"
              title="Copy original text"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed line-clamp-4 italic">
            "{lead.text || 'No message content captured.'}"
          </p>
        </div>

        {/* Metadata + Link */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <span className={cn('flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border', seg.bg, seg.color)}>
              <seg.icon className="w-3 h-3" />
              {seg.label}
            </span>
            {lead.confidence > 0 && (
              <span className="text-[10px] text-slate-500 font-medium">
                Conf: {(lead.confidence * 100).toFixed(0)}%
              </span>
            )}
          </div>

          {lead.sourceUrl && (
            <a
              href={lead.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              View Profile
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        {/* Action row */}
        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={handleContact}
            disabled={acting !== null}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 rounded-xl text-xs font-bold transition-all border border-indigo-500/20 hover:border-indigo-500/40 disabled:opacity-50"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            {acting === 'contact' ? 'Processing...' : 'Mark Contacted'}
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onAction?.('scheduled', lead.id); }}
            className="p-2.5 text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 rounded-xl transition-all border border-slate-700 hover:border-amber-500/30"
            title="Schedule follow-up"
          >
            <Calendar className="w-4 h-4" />
          </button>
          <button
            onClick={handleArchive}
            disabled={acting !== null}
            className="p-2.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all border border-slate-700 hover:border-red-500/30"
            title="Archive"
          >
            <Archive className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
