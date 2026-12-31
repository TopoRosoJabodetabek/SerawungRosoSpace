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
import { gasGet } from './services/gasClient';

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

function extractDriveId(url?: string): string {
  const raw = String(url || '').trim();
  const match = raw.match(/\/d\/([a-zA-Z0-9_-]+)/) || raw.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return match ? match[1] : '';
}

app.get('/api/config/public', async (c) => {
  const cacheKey = 'cache:admin_config:public';
  const cached = await c.env.SERAWUNG_KV.get<{
    admin_whatsapp: string;
    card_template_url?: string;
    card_template_layout?: Record<string, unknown> | null;
  }>(cacheKey, 'json');
  if (cached?.admin_whatsapp) {
    return c.json({ ok: true, data: cached });
  }

  let adminWhatsapp = '6285772653454';
  let cardTemplateUrl = '';
  let cardTemplateLayout: Record<string, unknown> | null = null;
  try {
    const cfgRes = await gasGet<Array<{ config_key: string; config_value: string }>>(
      c.env,
      'get_config'
    );
    if (cfgRes.ok && Array.isArray(cfgRes.data)) {
      const foundWa = cfgRes.data.find((item) => item.config_key === 'admin_whatsapp');
      const rawWa = String(foundWa?.config_value || '').replace(/\D/g, '');
      if (rawWa) {
        adminWhatsapp = rawWa.startsWith('0') ? `62${rawWa.slice(1)}` : rawWa;
      }
      const foundTpl = cfgRes.data.find((item) => item.config_key === 'card_template_url');
      const rawTpl = String(foundTpl?.config_value || '').trim();
      if (rawTpl) {
        const driveId = extractDriveId(rawTpl);
        const origin = new URL(c.req.url).origin;
        cardTemplateUrl = driveId ? `${origin}/api/media/drive/${driveId}` : rawTpl;
      }
      const foundLayout = cfgRes.data.find((item) => item.config_key === 'card_template_layout');
      if (foundLayout?.config_value) {
        try {
          cardTemplateLayout = JSON.parse(String(foundLayout.config_value)) as Record<string, unknown>;
        } catch {
          cardTemplateLayout = null;
        }
      }
    }
  } catch {
    // Fallback ke default jika GAS belum merespons
  }

  const data = {
    admin_whatsapp: adminWhatsapp,
    card_template_url: cardTemplateUrl,
    card_template_layout: cardTemplateLayout,
  };
  await c.env.SERAWUNG_KV.put(cacheKey, JSON.stringify(data), { expirationTtl: 300 });
  return c.json({ ok: true, data });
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
