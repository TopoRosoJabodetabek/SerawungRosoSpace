import { Hono } from 'hono';
import { sign } from 'hono/jwt';
import { Env } from '../types';
import { gasPost } from '../services/gasClient';

const auth = new Hono<{ Bindings: Env }>();

interface VerifiedUser {
  id: string;
  username: string;
  nama_lengkap: string;
  role: string;
}

auth.post('/login', async (c) => {
  const body = await c.req.json<{ username?: string; password?: string }>();
  const username = (body.username || '').trim();
  const password = body.password || '';

  if (!username || !password) {
    return c.json({ ok: false, error: 'Username dan password wajib diisi' }, 400);
  }

  let role = '';
  let displayName = username;

  // 1. Cek Env Secret Super Admin terlebih dahulu
  if (
    c.env.ADMIN_USERNAME &&
    c.env.ADMIN_PASSWORD &&
    username === c.env.ADMIN_USERNAME &&
    password === c.env.ADMIN_PASSWORD
  ) {
    role = 'super_admin';
  } else if (c.env.GAS_WEBHOOK_URL) {
    // 2. Cek tab Admin_Users (Role Management) di Google Sheets via GAS
    const gasRes = await gasPost<VerifiedUser>(c.env, 'verify_user', { username, password });
    if (gasRes.ok && gasRes.data) {
      role = gasRes.data.role || 'editor';
      displayName = gasRes.data.nama_lengkap || username;
    }
  }

  if (!role) {
    return c.json({ ok: false, error: 'Username atau password salah' }, 401);
  }

  const now = Math.floor(Date.now() / 1000);
  const token = await sign(
    {
      sub: username,
      name: displayName,
      role,
      iat: now,
      exp: now + 60 * 60 * 12, // 12 jam
    },
    c.env.JWT_SECRET,
    'HS256'
  );

  return c.json({ ok: true, token, role, expiresIn: 43200 });
});

export default auth;
