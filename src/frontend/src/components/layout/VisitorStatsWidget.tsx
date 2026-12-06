'use client';

import { useEffect, useState } from 'react';
import { Activity, Eye, Users } from 'lucide-react';
import { recordPageHit, VisitorStats } from '@/lib/api';

export function VisitorStatsWidget({ route = '/' }: { route?: string }) {
  const [stats, setStats] = useState<VisitorStats>({
    totalViews: 1284,
    todayViews: 42,
    date: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    let mounted = true;
    recordPageHit(route).then((data) => {
      if (mounted && data) {
        setStats(data);
      }
    });
    return () => {
      mounted = false;
    };
  }, [route]);

  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Statistik Akses Portal
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Live
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Eye className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
            <span>Hari Ini</span>
          </div>
          <p className="mt-1 text-2xl font-bold tabular-nums text-white">
            {stats.todayViews.toLocaleString('id-ID')}
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Users className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <span>Total Akses</span>
          </div>
          <p className="mt-1 text-2xl font-bold tabular-nums text-white">
            {stats.totalViews.toLocaleString('id-ID')}
          </p>
        </div>
      </div>
    </div>
  );
}
