import { Hono } from 'hono';
import { Env } from '../types';

const media = new Hono<{ Bindings: Env }>();

/**
 * Proxy stream file dari Google Drive agar bisa diputar langsung di <audio>
 * tanpa terblokir CORS / redirect download page.
 */
media.get('/drive/:id', async (c) => {
  const fileId = c.req.param('id').replace(/[^a-zA-Z0-9_-]/g, '');
  if (!fileId) {
    return c.json({ ok: false, error: 'Invalid file ID' }, 400);
  }

  const driveUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;
  const upstream = await fetch(driveUrl, { redirect: 'follow' });

  if (!upstream.ok) {
    return c.json({ ok: false, error: 'Gagal mengambil media dari Drive' }, 502);
  }

  const headers = new Headers();
  headers.set('Content-Type', upstream.headers.get('Content-Type') || 'audio/webm');
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Cache-Control', 'public, max-age=3600');
  headers.set('Access-Control-Allow-Origin', '*');

  return new Response(upstream.body, {
    status: 200,
    headers,
  });
});

export default media;
