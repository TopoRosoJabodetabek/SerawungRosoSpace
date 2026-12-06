import { Hono } from 'hono';
import { sign } from 'hono/jwt';
import { Env } from '../types';

const auth = new Hono<{ Bindings: Env }>();

auth.post('/login', async (c) => {
  const body = await c.req.json<{ username?: string; password?: string }>();
  const username = (body.username || '').trim();
  const password = body.password || '';

  if (!username || !password) {
    return c.json({ ok: false, error: 'Username dan password wajib diisi' }, 400);
  }

  if (username !== c.env.ADMIN_USERNAME || password !== c.env.ADMIN_PASSWORD) {
    return c.json({ ok: false, error: 'Username atau password salah' }, 401);
  }

  const now = Math.floor(Date.now() / 1000);
  const token = await sign(
    {
      sub: username,
      role: 'admin',
      iat: now,
      exp: now + 60 * 60 * 12, // 12 jam
    },
    c.env.JWT_SECRET,
    'HS256'
  );

  return c.json({ ok: true, token, expiresIn: 43200 });
});

export default auth;
