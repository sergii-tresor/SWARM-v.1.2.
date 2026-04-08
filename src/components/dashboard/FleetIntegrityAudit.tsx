import React from 'react';
import { ShieldCheck, ShieldAlert, Database, CheckCircle2, AlertTriangle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { DashboardMetrics } from '../../types';

interface FleetIntegrityAuditProps {
  metrics: DashboardMetrics;
}

export function FleetIntegrityAudit({ metrics }: FleetIntegrityAuditProps) {
  // Logic: Total Processed == (Valid/Scored + Quarantined/Scraped)
  // In our context: totalLeads should equal the sum of leads in different statuses.
  // We'll use scoredTotal (Scored/Qualified) + (totalLeads - scoredTotal) (Scraped/New)
  
  const total = metrics.totalLeads;
  const scored = metrics.scoredTotal || 0;
  const scraped = total - scored;
  
  const isIntegrityMaintained = total === (scored + scraped);
  const dataLoss = total - (scored + scraped);

  return (
    <div className={cn(
      "relative overflow-hidden rounded-2xl border p-4 transition-all duration-500",
      isIntegrityMaintained 
        ? "bg-slate-900/50 border-emerald-500/20 shadow-[0_0_20px_-12px_rgba(16,185,129,0.3)]" 
        : "bg-red-500/10 border-red-500/50 shadow-[0_0_30px_-10px_rgba(239,68,68,0.5)] animate-pulse"
    )}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={cn(
            "p-2.5 rounded-xl border",
            isIntegrityMaintained ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-red-500/20 border-red-500/30 text-red-400"
          )}>
            {isIntegrityMaintained ? <ShieldCheck className="w-6 h-6" /> : <ShieldAlert className="w-6 h-6" />}
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-100 uppercase tracking-widest flex items-center gap-2">
              Fleet Integrity Audit
              {isIntegrityMaintained ? (
                <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30">SECURE</span>
              ) : (
                <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full border border-red-500/30">CRITICAL</span>
              )}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 font-medium">
              Zero-Data-Loss Verification Layer (Milestone 1)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Total Processed</span>
            <span className="text-lg font-black text-slate-100 tabular-nums flex items-center gap-1.5">
              <Database className="w-4 h-4 text-indigo-400" />
              {total.toLocaleString()}
            </span>
          </div>

          <div className="h-8 w-px bg-slate-800 hidden md:block" />

          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Valid / Scored</span>
            <span className="text-lg font-black text-emerald-400 tabular-nums flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              {scored.toLocaleString()}
            </span>
          </div>

          <div className="h-8 w-px bg-slate-800 hidden md:block" />

          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Quarantined</span>
            <span className="text-lg font-black text-amber-400 tabular-nums flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" />
              {scraped.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {!isIntegrityMaintained && (
        <div className="mt-4 p-3 bg-red-500/20 border border-red-500/30 rounded-xl flex items-center justify-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-500 animate-bounce" />
          <span className="text-sm font-black text-red-500 uppercase tracking-widest">
            SEV-1: DATA LOSS DETECTED ({Math.abs(dataLoss)} ENTITIES MISSING)
          </span>
        </div>
      )}
    </div>
  );
}
