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
    <div className="rounded-[20px] border border-white/25 bg-white/15 p-5 text-white backdrop-blur-xl shadow-lg">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-ksi-gold" aria-hidden="true" />
          <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-white/90">
            Statistik Akses Portal
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-ksi-teal/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200 border border-emerald-300/30">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
          Live
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-white/20 bg-white/10 p-3 backdrop-blur-sm">
          <div className="flex items-center gap-1.5 text-xs text-ksi-softBlue">
            <Eye className="h-3.5 w-3.5 text-ksi-gold" aria-hidden="true" />
            <span>Hari Ini</span>
          </div>
          <p className="mt-1 font-heading text-2xl font-bold tabular-nums text-white">
            {stats.todayViews.toLocaleString('id-ID')}
          </p>
        </div>

        <div className="rounded-xl border border-white/20 bg-white/10 p-3 backdrop-blur-sm">
          <div className="flex items-center gap-1.5 text-xs text-ksi-softBlue">
            <Users className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
            <span>Total Akses</span>
          </div>
          <p className="mt-1 font-heading text-2xl font-bold tabular-nums text-white">
            {stats.totalViews.toLocaleString('id-ID')}
          </p>
        </div>
      </div>
    </div>
  );
}
