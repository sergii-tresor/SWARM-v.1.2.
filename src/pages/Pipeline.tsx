import { useLeadsStore, usePipelineStore } from '../store/appStore';
import { 
  Linkedin, 
  Facebook, 
  AtSign, 
  X as XIcon, 
  ChevronRight, 
  MoreVertical,
  Clock
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import { LeadStatus } from '../types';

const platformIcons = {
  LinkedIn: Linkedin,
  Threads: AtSign,
  Facebook: Facebook,
  X: XIcon,
};

export default function Pipeline() {
  const { leads, updateLeadStatus } = useLeadsStore();
  const { columns } = usePipelineStore();

  const getLeadsByStatus = (status: string) => leads.filter(l => l.status === status);

  return (
    <div className="animate-in fade-in duration-500 h-[calc(100vh-12rem)] flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-50 tracking-tight">Sales Pipeline</h2>
          <p className="text-sm sm:text-base text-slate-400">Track your leads through the conversion funnel.</p>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-x-auto scrollbar-hide -mx-4 sm:mx-0 px-4 sm:px-0">
        <div className="flex gap-6 h-full min-w-[1500px] lg:min-w-0 lg:grid lg:grid-cols-6">
        {columns.map((column, colIdx) => {
          const columnLeads = getLeadsByStatus(column.id);
          return (
            <div key={column.id} className="flex flex-col min-h-0">
              <div className="flex items-center justify-between mb-4 px-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-200">{column.title}</h3>
                  <span className="bg-slate-800 text-slate-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-slate-700">
                    {columnLeads.length}
                  </span>
                </div>
                <button className="text-slate-500 hover:text-slate-300">
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 bg-slate-900/30 border border-slate-800/50 rounded-2xl p-3 space-y-3 overflow-y-auto scrollbar-hide">
                {columnLeads.map((lead) => {
                  const Icon = platformIcons[lead.platform];
                  return (
                    <motion.div
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      key={lead.id}
                      className="bg-slate-800 border border-slate-700 p-4 rounded-xl shadow-sm hover:border-indigo-500/50 transition-all group cursor-grab active:cursor-grabbing"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className={cn(
                            "w-6 h-6 rounded-md flex items-center justify-center",
                            lead.platform === 'LinkedIn' ? "bg-indigo-500/10 text-indigo-400" :
                            lead.platform === 'Threads' ? "bg-purple-500/10 text-purple-400" :
                            lead.platform === 'Facebook' ? "bg-blue-500/10 text-blue-500" :
                            "bg-slate-700 text-slate-400"
                          )}>
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <span className={cn(
                            "text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700",
                            lead.aiScore > 8 ? "text-emerald-500" : "text-amber-500"
                          )}>
                            Score: {lead.aiScore}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-slate-500 font-medium">
                          <Clock className="w-3 h-3" />
                          2d
                        </div>
                      </div>

                      <h4 className="text-sm font-bold text-slate-100 mb-0.5">{lead.name}</h4>
                      <p className="text-xs text-slate-500 mb-4">{lead.company}</p>

                      <div className="flex items-center justify-between">
                        <div className="flex -space-x-2">
                          <img src={lead.avatar} className="w-6 h-6 rounded-full border-2 border-slate-800" alt="" />
                        </div>
                        <button 
                          onClick={() => {
                            const nextCol = columns[colIdx + 1];
                            if (nextCol) {
                              updateLeadStatus(lead.id, nextCol.id as LeadStatus);
                            }
                          }}
                          className="p-1.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-400 hover:text-indigo-400 hover:border-indigo-500/50 transition-all"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
                {columnLeads.length === 0 && (
                  <div className="h-32 border-2 border-dashed border-slate-800 rounded-xl flex flex-col items-center justify-center text-slate-600">
                    <p className="text-xs font-medium">No leads here</p>
                  </div>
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
