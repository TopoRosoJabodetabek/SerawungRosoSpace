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

admin.get('/articles', async (c) => {
  const res = await gasGet(c.env, 'get_all_articles');
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal mengambil daftar artikel' }, 502);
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

admin.post('/articles/toggle', async (c) => {
  const body = await c.req.json<{ id: string; status: string }>();
  const res = await gasPost(c.env, 'toggle_article_status', body);
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal mengubah status artikel' }, 502);
  }
  await c.env.SERAWUNG_KV.delete(ARTICLES_CACHE_KEY);
  return c.json({ ok: true });
});

admin.delete('/articles/:id', async (c) => {
  const id = c.req.param('id');
  const res = await gasPost(c.env, 'delete_article', { id });
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal menghapus artikel' }, 502);
  }
  await c.env.SERAWUNG_KV.delete(ARTICLES_CACHE_KEY);
  return c.json({ ok: true });
});

admin.post('/articles/seed-dummy', async (c) => {
  const body = await c.req.json<{ articles: Record<string, unknown>[] }>();
  const res = await gasPost(c.env, 'seed_dummy_articles', body);
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal import artikel dummy' }, 502);
  }
  await c.env.SERAWUNG_KV.delete(ARTICLES_CACHE_KEY);
  return c.json({ ok: true, data: res });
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

admin.get('/config', async (c) => {
  const res = await gasGet(c.env, 'get_config');
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal memuat konfigurasi dari GSheet' }, 502);
  }
  return c.json({ ok: true, data: res.data || [] });
});

admin.post('/config', async (c) => {
  const body = await c.req.json<{ config_key: string; config_value: string; description?: string }>();
  const res = await gasPost(c.env, 'upsert_admin_config', body);
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal menyimpan konfigurasi ke GSheet' }, 502);
  }
  await Promise.all([
    c.env.SERAWUNG_KV.delete('cache:admin_config:gemini_key'),
    c.env.SERAWUNG_KV.delete('cache:admin_config:public'),
  ]);
  return c.json({ ok: true });
});

export default admin;
