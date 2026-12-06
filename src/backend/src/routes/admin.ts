import { Hono } from 'hono';
import { Env } from '../types';
import { gasGet, gasPost } from '../services/gasClient';
import { ARTICLES_CACHE_KEY } from './articles';

const admin = new Hono<{ Bindings: Env }>();

admin.get('/members', async (c) => {
  const res = await gasGet(c.env, 'get_members');
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal mengambil data Sahabat Roso' }, 502);
  }
  return c.json({ ok: true, data: res.data || [] });
});

admin.post('/articles/publish', async (c) => {
  const body = await c.req.json<Record<string, unknown>>();
  const res = await gasPost(c.env, 'publish_article', body);

  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal mempublikasikan artikel' }, 502);
  }

  await c.env.SERAWUNG_KV.delete(ARTICLES_CACHE_KEY);
  return c.json({ ok: true, data: res.data });
});

admin.post('/setup-db', async (c) => {
  const res = await gasPost(c.env, 'setup_db', {});
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal setup Master Database' }, 502);
  }
  return c.json({ ok: true, data: res });
});

export default admin;
