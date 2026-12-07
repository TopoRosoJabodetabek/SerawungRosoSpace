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

// Role & Policy Manager
admin.get('/roles-data', async (c) => {
  const res = await gasGet(c.env, 'get_roles_data');
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal memuat data Role & User' }, 502);
  }
  return c.json({ ok: true, data: res.data });
});

admin.post('/users', async (c) => {
  const body = await c.req.json<Record<string, unknown>>();
  const res = await gasPost(c.env, 'upsert_user', { user: body });
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal menyimpan user' }, 502);
  }
  return c.json({ ok: true, data: res.data });
});

admin.delete('/users/:id', async (c) => {
  const id = c.req.param('id');
  const res = await gasPost(c.env, 'delete_user', { id });
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal menghapus user' }, 502);
  }
  return c.json({ ok: true });
});

admin.post('/policies', async (c) => {
  const body = await c.req.json<Record<string, unknown>>();
  const res = await gasPost(c.env, 'upsert_policy', { policy: body });
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal menyimpan policy' }, 502);
  }
  return c.json({ ok: true });
});

// Rosofunding Monitor (via GAS Sheet ID atau endpoint Rosofunding)
admin.get('/rosofunding', async (c) => {
  const res = await gasGet(c.env, 'get_rosofunding_summary');
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal memuat monitor Rosofunding' }, 502);
  }
  return c.json({ ok: true, data: res.data });
});

export default admin;
