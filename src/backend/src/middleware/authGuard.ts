import { Context, Next } from 'hono';
import { verify } from 'hono/jwt';
import { Env } from '../types';

/**
 * Middleware Login Guard untuk route /api/admin/*.
 * Memvalidasi Bearer JWT token dari header Authorization.
 */
export async function authGuard(c: Context<{ Bindings: Env }>, next: Next) {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ ok: false, error: 'Unauthorized: Token tidak ditemukan' }, 401);
  }

  const token = authHeader.slice(7);
  try {
    const payload = await verify(token, c.env.JWT_SECRET, 'HS256');
    c.set('jwtPayload', payload);
    await next();
  } catch {
    return c.json({ ok: false, error: 'Unauthorized: Token tidak valid atau kedaluwarsa' }, 401);
  }
}
