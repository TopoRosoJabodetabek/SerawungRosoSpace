import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { Env } from './types';
import { authGuard } from './middleware/authGuard';
import authRoutes from './routes/auth';
import statsRoutes from './routes/stats';
import articleRoutes from './routes/articles';
import registrationRoutes from './routes/registration';
import adminRoutes from './routes/admin';

const app = new Hono<{ Bindings: Env }>();

app.use('*', async (c, next) => {
  const allowedOrigin = c.env.ALLOWED_ORIGIN || '*';
  const corsMiddleware = cors({
    origin: allowedOrigin.split(',').map((o) => o.trim()),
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
app.route('/api', registrationRoutes);
app.route('/api/admin', adminRoutes);

export default app;
