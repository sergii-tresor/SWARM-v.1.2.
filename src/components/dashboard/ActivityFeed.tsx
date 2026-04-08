import React from 'react';
import { Scan, BrainCircuit, RefreshCw, Send } from 'lucide-react';

export function ActivityFeed() {
  const activities = [
    {
      id: 1,
      icon: Scan,
      title: 'Знайдено 12 нових лідів у LinkedIn',
      time: '5 хв тому',
      iconBg: 'bg-indigo-500/10',
      iconColor: 'text-indigo-400',
    },
    {
      id: 2,
      icon: BrainCircuit,
      title: 'AI проаналізував профіль Олександра Коваленка (Score: 9.2)',
      time: '15 хв тому',
      iconBg: 'bg-emerald-500/10',
      iconColor: 'text-emerald-400',
    },
    {
      id: 3,
      icon: RefreshCw,
      title: 'Ліда "Smart Build" переведено в стадію Qualified',
      time: '1 год тому',
      iconBg: 'bg-slate-700/50',
      iconColor: 'text-slate-400',
    },
    {
      id: 4,
      icon: Send,
      title: 'Згенеровано 3 нових пости для LinkedIn',
      time: '3 год тому',
      iconBg: 'bg-orange-500/10',
      iconColor: 'text-orange-400',
    },
    {
      id: 5,
      icon: Scan,
      title: 'Парсинг Threads завершено',
      time: '5 год тому',
      iconBg: 'bg-indigo-500/10',
      iconColor: 'text-indigo-400',
    },
  ];

  return (
    <div className="bg-[#1E293B] border border-slate-700/50 rounded-2xl p-5 h-full flex flex-col shadow-sm">
      <h3 className="text-lg font-bold text-white mb-6">System Activity</h3>
      
      <div className="flex-1 space-y-6">
        {activities.map((activity) => (
          <div key={activity.id} className="flex gap-4">
            <div className={`w-10 h-10 shrink-0 flex items-center justify-center rounded-xl border border-slate-700/50 ${activity.iconBg}`}>
              <activity.icon className={`w-5 h-5 ${activity.iconColor}`} />
            </div>
            <div className="flex flex-col flex-1">
              <span className="text-sm font-semibold text-slate-200 leading-tight block mb-1">
                {activity.title}
              </span>
              <span className="text-xs font-medium text-slate-500">{activity.time}</span>
            </div>
          </div>
        ))}
      </div>

      <button className="w-full mt-6 py-3 px-4 bg-slate-800/50 hover:bg-slate-700 rounded-xl border border-slate-700 hover:border-slate-500 text-slate-300 font-bold transition-all text-sm">
        View Full Logs
      </button>
    </div>
  );
}
