import { Hono } from 'hono';
import { Env } from '../types';
import { gasGet, gasPost } from '../services/gasClient';

const articles = new Hono<{ Bindings: Env }>();

export const ARTICLES_CACHE_KEY = 'cache:articles:published';

articles.get('/', async (c) => {
  c.header('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=60');
  const cached = await c.env.SERAWUNG_KV.get(ARTICLES_CACHE_KEY, 'json');
  if (cached) {
    return c.json({ ok: true, source: 'kv-cache', data: cached });
  }

  const res = await gasGet(c.env, 'get_articles');
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal mengambil artikel' }, 502);
  }

  await c.env.SERAWUNG_KV.put(ARTICLES_CACHE_KEY, JSON.stringify(res.data || []), {
    expirationTtl: 300, // Cache 5 menit
  });

  return c.json({ ok: true, source: 'gas', data: res.data || [] });
});

articles.post('/:slug/view', async (c) => {
  const slug = c.req.param('slug');
  c.executionCtx.waitUntil(
    gasPost(c.env, 'increment_article_view', { slug }).then(() =>
      c.env.SERAWUNG_KV.delete(ARTICLES_CACHE_KEY)
    )
  );
  return c.json({ ok: true });
});

export default articles;
