import { Hono } from 'hono';
import { Env } from '../types';
import { gasPost } from '../services/gasClient';

const stats = new Hono<{ Bindings: Env }>();

interface StatsSnapshot {
  totalViews: number;
  todayViews: number;
  date: string;
}

const STATS_KEY = 'stats:snapshot';

stats.get('/', async (c) => {
  c.header('Cache-Control', 'public, max-age=30, s-maxage=60, stale-while-revalidate=30');
  const today = new Date().toISOString().slice(0, 10);
  const cached = await c.env.SERAWUNG_KV.get<StatsSnapshot>(STATS_KEY, 'json');

  if (!cached) {
    return c.json({ ok: true, data: { totalViews: 0, todayViews: 0, date: today } });
  }

  return c.json({
    ok: true,
    data: {
      totalViews: cached.totalViews,
      todayViews: cached.date === today ? cached.todayViews : 0,
      date: today,
    },
  });
});

stats.post('/hit', async (c) => {
  const today = new Date().toISOString().slice(0, 10);
  const body = await c.req.json<{ route?: string }>().catch(() => ({ route: '/' }));
  const current = (await c.env.SERAWUNG_KV.get<StatsSnapshot>(STATS_KEY, 'json')) || {
    totalViews: 0,
    todayViews: 0,
    date: today,
  };

  const updated: StatsSnapshot = {
    totalViews: current.totalViews + 1,
    todayViews: current.date === today ? current.todayViews + 1 : 1,
    date: today,
  };

  await c.env.SERAWUNG_KV.put(STATS_KEY, JSON.stringify(updated));

  // Sinkronkan ke Google Sheets secara background (setiap kelipatan 10 hit agar hemat kuota GAS)
  if (updated.totalViews % 10 === 0) {
    c.executionCtx.waitUntil(
      gasPost(c.env, 'sync_stats', {
        stats: {
          tanggal: today,
          page_views: updated.todayViews,
          unique_visitors: updated.todayViews,
          top_route: body.route || '/',
        },
      })
    );
  }

  return c.json({ ok: true, data: updated });
});

export default stats;
