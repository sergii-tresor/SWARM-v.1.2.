import React from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, FileOutput } from 'lucide-react';
import { MetricsPanel } from '../components/dashboard/MetricsPanel';
import { FunnelChart } from '../components/dashboard/FunnelChart';
import { LeadChart } from '../components/dashboard/LeadChart';
import { ActivityFeed } from '../components/dashboard/ActivityFeed';
import { FleetIntegrityAudit } from '../components/dashboard/FleetIntegrityAudit';
import { LeadCard } from '../components/leads/LeadCard';
import { useAnalytics } from '../hooks/useAnalytics';
import { useLeadData } from '../hooks/useLeadData';
import { Lead } from '../types';
import { exportBatchToObsidian } from '../lib/audit';

export default function Dashboard() {
  const navigate = useNavigate();

  // Analytics (metrics + funnel + trend)
  const { metrics, funnel, loading: analyticsLoading, refresh: refreshAnalytics } = useAnalytics(7);

  // Latest leads feed (top 50 for dashboard audit)
  const { leads: latestLeads, loading: leadsLoading, refresh: refreshLeads } = useLeadData({
    limit: 50,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const loading = analyticsLoading || leadsLoading;

  const handleRefresh = () => {
    refreshAnalytics();
    refreshLeads();
  };

  const handleExport = async () => {
    if (latestLeads.length === 0) return;
    const success = await exportBatchToObsidian(latestLeads);
    if (success) {
      alert('Audit report successfully exported to Obsidian!');
    }
  };

  return (
    <div className="animate-in fade-in duration-500 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-50 tracking-tight">Fleet Dashboard</h2>
          <p className="text-slate-400 mt-1">
            {metrics
              ? `${metrics.totalLeads.toLocaleString()} leads processed · Milestone 1: Automated Parsing & Scoring`
              : 'Loading metrics...'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExport}
            disabled={loading || latestLeads.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-slate-300 hover:text-slate-100 hover:bg-slate-700 rounded-xl transition-all border border-slate-700 disabled:opacity-50 text-sm font-bold"
          >
            <FileOutput className="w-4 h-4" />
            Export Audit
          </button>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-700 rounded-xl transition-all border border-slate-700 disabled:opacity-50"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Zero-Data-Loss Audit Widget */}
      {metrics && <FleetIntegrityAudit metrics={metrics} />}

      {/* KPI cards */}
      <MetricsPanel metrics={metrics} loading={analyticsLoading} />

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LeadChart />
        <FunnelChart funnel={funnel} />
      </div>

      {/* Latest leads + activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Latest leads feed */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-100">
              📊 Latest Processed Leads
              {metrics && <span className="ml-2 text-sm font-normal text-slate-400">(Showing last 50)</span>}
            </h3>
            <button
              onClick={() => navigate('/leads')}
              className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              View all leads →
            </button>
          </div>

          {leadsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-slate-800 border border-slate-700 rounded-2xl p-5 animate-pulse">
                  <div className="flex gap-3 mb-3">
                    <div className="w-10 h-10 bg-slate-700 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-slate-700 rounded w-3/4" />
                      <div className="h-2 bg-slate-700 rounded w-1/2" />
                    </div>
                  </div>
                  <div className="h-12 bg-slate-700 rounded-xl" />
                </div>
              ))}
            </div>
          ) : latestLeads.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {latestLeads.map((lead) => (
                <LeadCard
                  key={lead.id}
                  lead={lead}
                  onClick={(l: Lead) => navigate(`/leads/${l.id}`)}
                  onAction={(action, leadId) => {
                    if (action === 'archived') refreshLeads();
                    console.log(`[Dashboard] Lead ${leadId}: ${action}`);
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="bg-slate-800 border border-slate-700 rounded-2xl p-8 text-center">
              <p className="text-slate-500 text-sm">No leads processed yet — run the ingestion layer to start.</p>
            </div>
          )}
        </div>

        {/* Activity feed */}
        <div>
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
}
