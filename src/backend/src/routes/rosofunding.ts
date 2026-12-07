import { Hono } from 'hono';
import { Env } from '../types';
import { gasGet } from '../services/gasClient';

const rosofunding = new Hono<{ Bindings: Env }>();

const KPI_CACHE_KEY = 'cache:rosofunding:kpi';

rosofunding.get('/kpi', async (c) => {
  const cached = await c.env.SERAWUNG_KV.get(KPI_CACHE_KEY, 'json');
  if (cached) {
    return c.json({ ok: true, source: 'kv-cache', data: cached });
  }

  const res = await gasGet(c.env, 'get_rosofunding_kpi');
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal membaca KPI Rosofunding' }, 502);
  }

  await c.env.SERAWUNG_KV.put(KPI_CACHE_KEY, JSON.stringify(res.data || {}), {
    expirationTtl: 300, // Cache 5 menit
  });

  return c.json({ ok: true, source: 'gas', data: res.data });
});

export default rosofunding;
