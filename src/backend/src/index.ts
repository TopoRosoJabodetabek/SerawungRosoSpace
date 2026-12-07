import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { Env } from './types';
import { authGuard } from './middleware/authGuard';
import authRoutes from './routes/auth';
import statsRoutes from './routes/stats';
import articleRoutes from './routes/articles';
import registrationRoutes from './routes/registration';
import adminRoutes from './routes/admin';
import rosofundingRoutes from './routes/rosofunding';
import mediaRoutes from './routes/media';

const app = new Hono<{ Bindings: Env }>();

app.use('*', async (c, next) => {
  const allowedList = (c.env.ALLOWED_ORIGIN || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const corsMiddleware = cors({
    origin: (origin) => {
      if (!origin) return '*';
      if (allowedList.includes('*') || allowedList.includes(origin)) return origin;
      if (/^https:\/\/([a-z0-9-]+\.)?s-roso-space\.pages\.dev$/i.test(origin)) return origin;
      if (/^http:\/\/localhost:\d+$/.test(origin)) return origin;
      return allowedList[0] || 'https://s-roso-space.pages.dev';
    },
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
  });
  return corsMiddleware(c, next);
});

app.get('/', (c) => {
  return c.json({
    ok: true,
    service: 'Serawung Roso Space API',
    version: '0.1.0',
  });
});

// Proteksi seluruh route admin dengan Login Guard JWT
app.use('/api/admin/*', authGuard);

app.route('/api/auth', authRoutes);
app.route('/api/stats', statsRoutes);
app.route('/api/articles', articleRoutes);
app.route('/api/rosofunding', rosofundingRoutes);
app.route('/api/media', mediaRoutes);
app.route('/api', registrationRoutes);
app.route('/api/admin', adminRoutes);

export default app;
