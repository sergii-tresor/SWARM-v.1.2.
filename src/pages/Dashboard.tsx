import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, FileOutput, ArrowUpRight, BarChart3, Users2, Flame, DollarSign, TrendingUp, ShieldCheck } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { api } from '../lib/api';
import { LeadCard } from '../components/leads/LeadCard';
import { ActivityFeed } from '../components/dashboard/ActivityFeed';
import { FleetIntegrityAudit } from '../components/dashboard/FleetIntegrityAudit';
import { Lead } from '../types';

const MOCK_TRENDS = [
  { day: 'Mar 10', conversion: 4.2 },
  { day: 'Mar 15', conversion: 5.1 },
  { day: 'Mar 20', conversion: 4.8 },
  { day: 'Mar 25', conversion: 6.2 },
  { day: 'Mar 30', conversion: 5.9 },
  { day: 'Apr 04', conversion: 8.4 },
  { day: 'Apr 08', conversion: 11.9 }
];

export default function Dashboard() {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState<any>(null);
  const [latestLeads, setLatestLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [m, l] = await Promise.all([
        api.metrics.get(),
        api.leads.getAll()
      ]);
      setMetrics(m);
      setLatestLeads(l.slice(0, 50));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const MetricCard = ({ icon: Icon, title, value, subtitle, trend, colorClass }: any) => (
    <div className="bg-[#1E293B] rounded-2xl p-5 border border-slate-700/50 flex flex-col justify-between hover:border-slate-600 transition-colors shadow-sm">
      <div className="flex justify-between items-start">
        <div className={`p-2 rounded-lg bg-[#0F172A] border border-slate-700/50 ${colorClass}`}>
          <Icon className="w-5 h-5" />
        </div>
        {trend && (
          <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded uppercase font-mono tracking-wider">
            <ArrowUpRight className="w-3 h-3" /> {trend}
          </div>
        )}
      </div>
      <div className="mt-4">
        <h3 className="text-sm font-semibold text-slate-400 mb-1">{title}</h3>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-slate-100 tracking-tight">{value}</span>
          {subtitle && <span className="text-xs text-slate-500 font-bold tracking-widest uppercase">{subtitle}</span>}
        </div>
      </div>
    </div>
  );

  return (
    <div className="animate-in fade-in duration-500 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-50 tracking-tight">Fleet Dashboard</h2>
          <p className="text-slate-400 mt-1">
            {metrics ? `${metrics.totalLeads.toLocaleString()} leads processed · Milestone 1: Automated Parsing & Scoring` : 'Loading...'}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            disabled={loading}
            className="hidden sm:flex items-center gap-2 px-4 py-2 bg-[#1E293B] text-slate-300 hover:text-slate-100 rounded-xl transition-all border border-slate-700 hover:border-slate-500 disabled:opacity-50 text-sm font-bold"
          >
            <FileOutput className="w-4 h-4" />
            Export Audit
          </button>
          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="p-2 text-slate-400 hover:text-slate-200 bg-[#1E293B] hover:bg-slate-700 rounded-xl transition-all border border-slate-700 hover:border-slate-500 disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Fleet Integrity Subheader */}
      <div className="bg-[#0F172B] border border-emerald-500/20 rounded-2xl p-5 flex flex-wrap gap-4 items-center justify-between shadow-[0_0_20px_rgba(16,185,129,0.05)] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent pointer-events-none" />
        <div className="flex items-center gap-5 relative z-10 w-full sm:w-auto">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
             <ShieldCheck className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h3 className="text-lg font-bold text-emerald-50 tracking-tight uppercase">Fleet Integrity Audit</h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded border bg-emerald-500/20 text-emerald-400 border-emerald-500/20 uppercase tracking-widest shadow-[0_0_10px_rgba(16,185,129,0.2)]">SECURE</span>
            </div>
            <p className="text-sm text-emerald-500/80">Zero-Data-Loss Verification Layer (Milestone 1)</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-8 relative z-10 sm:mr-4">
          <div className="text-right flex-1 sm:flex-none">
             <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Total Processed</span>
             <span className="text-xl font-bold text-indigo-400 flex items-center justify-end gap-2 text-shadow-sm min-w-[80px]">
               <div className="w-3 h-3 rounded-md bg-indigo-500 border border-indigo-400/50 shadow-[0_0_8px_rgba(99,102,241,0.6)]"></div> {metrics?.totalLeads || 0}
             </span>
          </div>
           <div className="text-right flex-1 sm:flex-none">
             <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Valid / Scored</span>
             <span className="text-xl font-bold text-emerald-400 flex items-center justify-end gap-2 min-w-[80px]">
               <ShieldCheck className="w-4 h-4" /> {metrics?.passed || 0}
             </span>
          </div>
           <div className="text-right flex-1 sm:flex-none">
             <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Quarantined</span>
             <span className="text-xl font-bold text-amber-500 flex items-center justify-end gap-2 text-shadow-sm min-w-[80px]">
               ⚠️ {metrics?.quarantined || 0}
             </span>
          </div>
        </div>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard icon={Users2} title="Total Leads" value={(metrics?.totalLeads || 0).toLocaleString()} trend="47" colorClass="text-indigo-400" />
        <MetricCard icon={Flame} title="Hot Leads" value={metrics?.hotLeads || 0} trend="8" colorClass="text-orange-400" />
        <MetricCard icon={TrendingUp} title="Warm Leads" value={metrics?.warmLeads || 0} colorClass="text-amber-400" />
        <MetricCard icon={Users2} title="Contacted" value={metrics?.contacted || 0} trend="12" colorClass="text-emerald-400" />
        
        <MetricCard icon={BarChart3} title="Conversion Rate" value={`${metrics?.conversionRate || '0.0'}`} subtitle="%" trend="0.3pp" colorClass="text-purple-400" />
        <MetricCard icon={Flame} title="Avg Hot Score" value={`${metrics?.avgHotScore || '0.0'}`} subtitle="/10" colorClass="text-rose-400" />
        <MetricCard icon={DollarSign} title="Cost / Lead" value={`$${metrics?.costPerLead || '0.025'}`} colorClass="text-emerald-400" />
        <MetricCard icon={DollarSign} title="Total AI Cost" value={`$${(metrics?.totalAiCost || 0).toFixed(2)}`} colorClass="text-slate-400" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-[#1E293B] rounded-2xl border border-slate-700/50 p-6 flex flex-col h-64 lg:h-80">
           <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-slate-100 tracking-tight">Conversion Trends</h3>
              <select className="bg-[#0F172A] border border-slate-700 rounded-lg text-xs py-1.5 px-3 text-slate-400 outline-none font-medium">
                <option>Last 30 days</option>
              </select>
           </div>
           <div className="flex-1 w-full min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MOCK_TRENDS} margin={{top: 0, right: 0, left: 0, bottom: 0}}>
                  <defs>
                    <linearGradient id="colorC" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#1E293B', borderRadius: '12px' }} itemStyle={{ color: '#8b5cf6', fontWeight: 'bold' }} />
                  <Area type="monotone" dataKey="conversion" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorC)" />
                </AreaChart>
              </ResponsiveContainer>
           </div>
        </div>

        <div className="bg-[#1E293B] rounded-2xl border border-slate-700/50 p-6 flex flex-col items-center justify-between h-64 lg:h-auto">
           <div className="flex w-full justify-between items-center mb-6">
              <h3 className="font-bold text-slate-100 tracking-tight">Leads by Platform</h3>
           </div>
           <div className="flex-1 w-full flex flex-col justify-center max-w-[200px]">
             <div className="space-y-6">
                {[
                  { n: 'LinkedIn', color: 'bg-indigo-500' },
                  { n: 'Threads', color: 'bg-purple-500' },
                  { n: 'Facebook', color: 'bg-blue-500' },
                  { n: 'X', color: 'bg-slate-500' }
                ].map(p => (
                  <div key={p.n} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-300">{p.n}</span>
                    <div className={`w-8 h-4 rounded-sm shadow-sm ${p.color}`}></div>
                  </div>
                ))}
             </div>
           </div>
        </div>

        <div className="bg-[#1E293B] rounded-2xl border border-slate-700/50 p-6 h-64 lg:h-auto overflow-y-auto custom-scrollbar">
           <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-slate-100 tracking-tight">Conversion Funnel</h3>
              <span className="text-xs font-semibold text-slate-500">{metrics?.conversionRate || 0}% overall conversion</span>
           </div>
           <div className="space-y-5 mt-8">
              {[
                { label: 'Parsed', count: metrics?.totalLeads || 0, total: metrics?.totalLeads || 1, c: 'bg-indigo-500', t: 'text-indigo-400' },
                { label: 'Pass 1', count: metrics?.passed || 0, total: metrics?.totalLeads || 1, c: 'bg-purple-500', t: 'text-purple-400' },
                { label: 'Scored', count: metrics?.passed || 0, total: metrics?.totalLeads || 1, c: 'bg-emerald-500', t: 'text-emerald-400' },
                { label: 'Contacted', count: metrics?.contacted || 0, total: metrics?.totalLeads || 1, c: 'bg-orange-500', t: 'text-orange-400' },
                { label: 'Converted', count: 0, total: metrics?.totalLeads || 1, c: 'bg-rose-500', t: 'text-rose-400' },
              ].map((step, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex items-center text-xs">
                    <span className="text-slate-400 w-24">{step.label}</span>
                    <span className="font-bold text-slate-100 border-l border-slate-700 pl-4 w-16">{step.count}</span>
                    <div className="flex-1 flex justify-end">
                       <span className={`font-bold ${step.t}`}>{(step.count / step.total * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                  <div className="h-4 bg-[#0F172A] rounded-r-md border border-slate-800 border-l-0 overflow-hidden relative">
                    <div 
                      className={`h-full ${step.c} rounded-r-md shadow-sm transition-all duration-1000`}
                      style={{ width: `${Math.max(1, (step.count / step.total) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
           </div>
        </div>
      </div>

      {/* Latest leads + activity */}
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Latest leads feed */}
        <div className="lg:w-2/3 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              📊 Latest Processed Leads
              <span className="text-xs font-medium text-slate-500">(Showing last 50)</span>
            </h3>
            <button
              onClick={() => navigate('/leads')}
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
            >
              View all leads <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {latestLeads.map((lead) => (
              <LeadCard key={lead.id} lead={lead} onClick={() => {}} onAction={() => {}} />
            ))}
          </div>

          {!loading && latestLeads.length === 0 && (
            <div className="bg-[#1E293B] border border-slate-700/50 rounded-2xl p-10 text-center shadow-sm">
              <p className="text-slate-400">Database is empty. Run the parser to ingest leads.</p>
            </div>
          )}
        </div>

        {/* System Activity Panel */}
        <div className="lg:w-1/3">
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
}
