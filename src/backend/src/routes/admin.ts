import { Hono } from 'hono';
import { Env } from '../types';
import { gasGet, gasPost } from '../services/gasClient';
import {
  arrayBufferToBase64,
  resolveGeminiApiKey,
  transcribeWithGemini,
} from '../services/geminiTranscribe';
import { ARTICLES_CACHE_KEY } from './articles';

const admin = new Hono<{ Bindings: Env }>();

function isSuperAdminRole(c: { get: (k: string) => unknown }): boolean {
  const payload = c.get('jwtPayload') as { role?: string } | undefined;
  const role = String(payload?.role || '').toLowerCase();
  return role === 'super_admin' || role === 'superadmin';
}

admin.get('/members', async (c) => {
  const res = await gasGet(c.env, 'get_members');
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal mengambil data Sahabat Roso' }, 502);
  }
  return c.json({ ok: true, data: res.data || [] });
});

admin.post('/members/:id/retranscribe', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json<{ voice_audio_url?: string }>().catch(() => ({ voice_audio_url: '' }));
  const audioUrl = String(body.voice_audio_url || '').trim();
  if (!audioUrl) {
    return c.json({ ok: false, error: 'URL rekaman audio tidak ditemukan.' }, 400);
  }

  const geminiKey = await resolveGeminiApiKey(c.env);
  if (!geminiKey) {
    return c.json(
      { ok: false, error: 'GEMINI_API_KEY belum diisi di Pengaturan / Google Sheets.' },
      400
    );
  }

  const match = audioUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/) || audioUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
  const fetchUrl =
    match && match[1]
      ? `https://drive.google.com/uc?export=download&id=${match[1]}`
      : audioUrl;

  const audioRes = await fetch(fetchUrl, { redirect: 'follow' });
  if (!audioRes.ok) {
    return c.json({ ok: false, error: 'Gagal mengunduh file audio dari Google Drive.' }, 502);
  }

  const mimeType = audioRes.headers.get('content-type') || 'audio/webm';
  const buf = await audioRes.arrayBuffer();
  const base64Audio = arrayBufferToBase64(buf);

  const transcript = await transcribeWithGemini(geminiKey, base64Audio, mimeType);
  if (!transcript) {
    return c.json(
      { ok: false, error: 'Gemini tidak mendeteksi suara yang jelas pada rekaman ini.' },
      422
    );
  }

  const saveRes = await gasPost(c.env, 'update_member_transcript', {
    id,
    transkrip_audio: transcript,
  });
  if (!saveRes.ok) {
    return c.json(
      { ok: false, error: saveRes.error || 'Transkrip berhasil dibuat namun gagal disimpan ke GSheet.' },
      502
    );
  }

  return c.json({ ok: true, data: { id, transkrip_audio: transcript } });
});

admin.post('/members', async (c) => {
  if (!isSuperAdminRole(c)) {
    return c.json({ ok: false, error: 'Akses ditolak: CRUD Sahabat Roso hanya untuk Superadmin.' }, 403);
  }
  const body = await c.req.json<Record<string, unknown>>();
  const res = await gasPost(c.env, 'upsert_member', { member: body });
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal menyimpan data Sahabat Roso' }, 502);
  }
  return c.json({ ok: true, data: res.data });
});

admin.put('/members/:id', async (c) => {
  if (!isSuperAdminRole(c)) {
    return c.json({ ok: false, error: 'Akses ditolak: CRUD Sahabat Roso hanya untuk Superadmin.' }, 403);
  }
  const id = c.req.param('id');
  const body = await c.req.json<Record<string, unknown>>();
  const res = await gasPost(c.env, 'upsert_member', { member: { ...body, id } });
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal memperbarui data Sahabat Roso' }, 502);
  }
  return c.json({ ok: true, data: res.data });
});

admin.delete('/members/:id', async (c) => {
  if (!isSuperAdminRole(c)) {
    return c.json({ ok: false, error: 'Akses ditolak: CRUD Sahabat Roso hanya untuk Superadmin.' }, 403);
  }
  const id = c.req.param('id');
  const res = await gasPost(c.env, 'delete_member', { id });
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal menghapus data Sahabat Roso' }, 502);
  }
  return c.json({ ok: true });
});

admin.get('/articles', async (c) => {
  const res = await gasGet(c.env, 'get_all_articles');
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal mengambil daftar artikel' }, 502);
  }
  return c.json({ ok: true, data: res.data || [] });
});

admin.post('/articles/publish', async (c) => {
  if (!isSuperAdminRole(c)) {
    return c.json({ ok: false, error: 'Akses ditolak: CMS Artikel hanya untuk Superadmin.' }, 403);
  }
  const body = await c.req.json<Record<string, unknown>>();
  const res = await gasPost(c.env, 'publish_article', body);

  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal mempublikasikan artikel' }, 502);
  }

  await c.env.SERAWUNG_KV.delete(ARTICLES_CACHE_KEY);
  return c.json({ ok: true, data: res.data });
});

admin.post('/articles/toggle', async (c) => {
  if (!isSuperAdminRole(c)) {
    return c.json({ ok: false, error: 'Akses ditolak: Publikasi artikel hanya untuk Superadmin.' }, 403);
  }
  const body = await c.req.json<{ id: string; status: string }>();
  const res = await gasPost(c.env, 'toggle_article_status', body);
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal mengubah status artikel' }, 502);
  }
  await c.env.SERAWUNG_KV.delete(ARTICLES_CACHE_KEY);
  return c.json({ ok: true });
});

admin.delete('/articles/:id', async (c) => {
  if (!isSuperAdminRole(c)) {
    return c.json({ ok: false, error: 'Akses ditolak: Hapus artikel hanya untuk Superadmin.' }, 403);
  }
  const id = c.req.param('id');
  const res = await gasPost(c.env, 'delete_article', { id });
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal menghapus artikel' }, 502);
  }
  await c.env.SERAWUNG_KV.delete(ARTICLES_CACHE_KEY);
  return c.json({ ok: true });
});

admin.post('/articles/seed-dummy', async (c) => {
  if (!isSuperAdminRole(c)) {
    return c.json({ ok: false, error: 'Akses ditolak: CMS Artikel hanya untuk Superadmin.' }, 403);
  }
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

admin.post('/verify-pin', async (c) => {
  if (!isSuperAdminRole(c)) {
    return c.json({ ok: false, error: 'Akses ditolak: Khusus Superadmin.' }, 403);
  }
  const body = await c.req.json<{ pin?: string }>().catch(() => ({ pin: '' }));
  const inputPin = String(body.pin || '').trim();
  if (!inputPin) {
    return c.json({ ok: false, error: 'PIN wajib diisi.' }, 400);
  }

  let expectedPin = '2026';
  const cachedPin = await c.env.SERAWUNG_KV.get('cache:admin_config:pin');
  if (cachedPin) {
    expectedPin = cachedPin;
  } else {
    const cfgRes = await gasGet<Array<{ config_key: string; config_value: string }>>(
      c.env,
      'get_config'
    );
    if (cfgRes.ok && Array.isArray(cfgRes.data)) {
      const found = cfgRes.data.find((item) => item.config_key === 'admin_pin');
      const val = String(found?.config_value || '').trim();
      if (val) expectedPin = val;
    }
    await c.env.SERAWUNG_KV.put('cache:admin_config:pin', expectedPin, { expirationTtl: 300 });
  }

  if (inputPin !== expectedPin) {
    return c.json({ ok: false, error: 'PIN Keamanan salah!' }, 403);
  }
  return c.json({ ok: true });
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
    c.env.SERAWUNG_KV.delete('cache:admin_config:pin'),
  ]);
  return c.json({ ok: true });
});

admin.post('/card-template', async (c) => {
  const body = await c.req.json<{ image_base64?: string; mime_type?: string }>();
  if (!body.image_base64) {
    return c.json({ ok: false, error: 'Gambar template wajib diunggah.' }, 400);
  }
  const res = await gasPost<{ url?: string; fileId?: string }>(c.env, 'upload_card_template', {
    image_base64: body.image_base64,
    mime_type: body.mime_type || 'image/webp',
  });
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal mengunggah template ke Drive' }, 502);
  }
  await c.env.SERAWUNG_KV.delete('cache:admin_config:public');
  const fileId = res.data?.fileId || '';
  const origin = new URL(c.req.url).origin;
  const proxyUrl = fileId ? `${origin}/api/media/drive/${fileId}` : res.data?.url || '';
  return c.json({
    ok: true,
    data: {
      url: res.data?.url || '',
      proxy_url: proxyUrl,
      fileId,
    },
  });
});

admin.post('/card-layout', async (c) => {
  const body = await c.req.json<{ layout?: Record<string, unknown> }>().catch(() => ({ layout: undefined }));
  if (!body.layout || typeof body.layout !== 'object') {
    return c.json({ ok: false, error: 'Payload layout tidak valid.' }, 400);
  }
  const res = await gasPost(c.env, 'upsert_admin_config', {
    config_key: 'card_template_layout',
    config_value: JSON.stringify(body.layout),
    description: 'Konstanta JSON posisi, ukuran (w/h/fontSize), jenis font, & warna variabel Kartu ID Membership',
  });
  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal menyimpan konstanta layout ke GSheet' }, 502);
  }
  await c.env.SERAWUNG_KV.delete('cache:admin_config:public');
  return c.json({ ok: true, data: body.layout });
});

export default admin;
