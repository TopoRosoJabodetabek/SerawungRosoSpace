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
    <div className="ksi-card p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-ksi-navy dark:text-ksi-gold" aria-hidden="true" />
          <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-ksi-navy dark:text-slate-200">
            Statistik Akses Portal
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-ksi-teal/15 px-2.5 py-0.5 text-[11px] font-semibold text-ksi-teal dark:bg-emerald-500/20 dark:text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-ksi-teal animate-pulse dark:bg-emerald-400" />
          Live
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-200/80 bg-ksi-softBlue/60 p-3 dark:border-white/10 dark:bg-white/5">
          <div className="flex items-center gap-1.5 text-xs text-ksi-slate dark:text-slate-300">
            <Eye className="h-3.5 w-3.5 text-ksi-navy dark:text-ksi-gold" aria-hidden="true" />
            <span>Hari Ini</span>
          </div>
          <p className="mt-1 font-heading text-2xl font-bold tabular-nums text-ksi-navy dark:text-white">
            {stats.todayViews.toLocaleString('id-ID')}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-ksi-ivory p-3 dark:border-white/10 dark:bg-white/5">
          <div className="flex items-center gap-1.5 text-xs text-ksi-slate dark:text-slate-300">
            <Users className="h-3.5 w-3.5 text-ksi-teal dark:text-emerald-400" aria-hidden="true" />
            <span>Total Akses</span>
          </div>
          <p className="mt-1 font-heading text-2xl font-bold tabular-nums text-ksi-navy dark:text-white">
            {stats.totalViews.toLocaleString('id-ID')}
          </p>
        </div>
      </div>
    </div>
  );
}
