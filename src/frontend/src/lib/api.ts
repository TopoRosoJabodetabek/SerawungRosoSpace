export interface ArticleItem {
  id: string;
  slug: string;
  judul: string;
  ringkasan: string;
  penulis: string;
  tags_csv: string;
  livery_url?: string;
  foto_1_url?: string;
  foto_2_url?: string;
  foto_3_url?: string;
  konten_html?: string;
  gdocs_url?: string;
  views_count?: number;
  status?: string;
  published_at: string;
}

export interface VisitorStats {
  totalViews: number;
  todayViews: number;
  date: string;
}

const RAW_API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || '').trim().replace(/\/+$/, '');
const PROD_WORKERS_URL = 'https://serawung-roso-backend.toporoso-jabodetabek-hq.workers.dev';

import type { CardTemplateLayout } from './cardLayout';

export const API_BASE =
  RAW_API_BASE && !RAW_API_BASE.endsWith('.') && RAW_API_BASE.includes('.')
    ? RAW_API_BASE
    : process.env.NODE_ENV === 'production'
      ? PROD_WORKERS_URL
      : 'http://localhost:8787';

/**
 * Mengubah URL Google Drive (uc?export=view/download atau /file/d/...) menjadi
 * URL proxy Cloudflare Workers agar gambar & audio selalu bisa dimuat seamless.
 */
export function resolveDriveMediaUrl(rawUrl?: string): string {
  if (!rawUrl) return '';
  if (rawUrl.startsWith('data:') || rawUrl.startsWith('/')) return rawUrl;
  const match = rawUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/) || rawUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (match && match[1]) {
    return `${API_BASE}/api/media/drive/${match[1]}`;
  }
  return rawUrl;
}

export const FALLBACK_ARTICLES: ArticleItem[] = [
  {
    id: 'demo-1',
    slug: 'menapaki-jalan-serawung-indonesia',
    judul: 'Menapaki Jalan Serawung: Ruang Kebersamaan Para Pejalan',
    ringkasan:
      'Mengenal filosofi Serawung Roso dan bagaimana komunitas Toporoso merawat ruang dialog lintas daerah dan karya.',
    penulis: 'Tim Redaksi Toporoso',
    tags_csv: '#SerawungRoso,#Toporoso,#Komunitas',
    published_at: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'demo-2',
    slug: 'rosofunding-gerakan-gotong-royong',
    judul: 'Rosofunding: Menghidupkan Gotong Royong untuk Ruang Berkarya',
    ringkasan:
      'Inisiatif pendanaan komunitas untuk mendukung kegiatan sosial, literasi, dan pertemuan sahabat roso di berbagai kota.',
    penulis: 'Divisi Rosofunding',
    tags_csv: '#Rosofunding,#GotongRoyong,#Karya',
    published_at: '2026-12-03T10:30:00.000Z',
  },
  {
    id: 'demo-3',
    slug: 'kisah-sahabat-roso-dari-nusantara',
    judul: 'Cerita Para Pejalan: Dari Artisan hingga Penggerak Lokal',
    ringkasan:
      'Potret aktivitas produktif Sahabat Roso yang menghubungkan nilai spiritualitas dengan karya nyata di masyarakat.',
    penulis: 'Sahabat Roso Nusantara',
    tags_csv: '#SahabatRoso,#Artisan,#Produktivitas',
    published_at: '2026-12-05T14:15:00.000Z',
  },
];

export async function fetchArticles(): Promise<ArticleItem[]> {
  try {
    const res = await fetch(`${API_BASE}/api/articles`, { next: { revalidate: 60 } });
    if (!res.ok) return FALLBACK_ARTICLES;
    const json = (await res.json()) as { ok?: boolean; data?: ArticleItem[] };
    if (json.ok && Array.isArray(json.data) && json.data.length > 0) {
      return json.data;
    }
    return FALLBACK_ARTICLES;
  } catch {
    return FALLBACK_ARTICLES;
  }
}

export async function recordPageHit(route: string): Promise<VisitorStats | null> {
  try {
    const res = await fetch(`${API_BASE}/api/stats/hit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ route }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { ok?: boolean; data?: VisitorStats };
    return json.ok && json.data ? json.data : null;
  } catch {
    return null;
  }
}

export async function fetchStats(): Promise<VisitorStats | null> {
  try {
    const res = await fetch(`${API_BASE}/api/stats`);
    if (!res.ok) return null;
    const json = (await res.json()) as { ok?: boolean; data?: VisitorStats };
    return json.ok && json.data ? json.data : null;
  } catch {
    return null;
  }
}

export interface MemberRecord {
  id: string;
  nama_lengkap: string;
  nama_panggilan: string;
  usia?: string;
  email?: string;
  asal_daerah: string;
  no_whatsapp: string;
  kategori_kegiatan: string;
  nama_wadah?: string;
  tujuan_goals?: string;
  interest_tags_csv?: string;
  sumber_kenal?: string;
  transkrip_audio?: string;
  voice_audio_url?: string;
  doodle_kesan_url?: string;
  doodle_tujuan_url?: string;
  status_verifikasi?: string;
  created_at: string;
  tanggal_lahir?: string;
  weton?: string;
  hero_tibo?: string;
  hero_archetype?: string;
  numerologi_core?: string;
  numerologi_surface?: string;
  relic_name?: string;
  fortune_avatar_url?: string;
  fortune_relic_url?: string;
  jenis_kelamin?: string;
  hero_nama?: string;
  hero_title?: string;
  hero_persona_deskripsi?: string;
  hero_kemampuan_utama?: string;
  hero_peran_rekomendasi?: string;
  core_archetype?: string;
  core_relic_title?: string;
  surface_character?: string;
  surface_manifestation?: string;
  relic_form?: string;
  relic_energy_type?: string;
  relic_evolution?: string;
  attr_leadership?: number | string;
  attr_empathy?: number | string;
  attr_creativity?: number | string;
  attr_strategy?: number | string;
  attr_resilience?: number | string;
  kekuatan_utama?: string;
  potensi_bayangan?: string;
  arah_pengembangan?: string;
  warna_palet?: string;
  simbol_persona?: string;
  hero_prompt?: string;
  jam_lahir?: string;
  hari_lahir_efektif?: string;
  swot_ringkasan?: string;
}

export async function adminLogin(
  username: string,
  password: string
): Promise<{ ok: boolean; token?: string; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    return (await res.json()) as { ok: boolean; token?: string; error?: string };
  } catch {
    return { ok: false, error: 'Gagal terhubung ke server API.' };
  }
}

export async function fetchAdminMembers(
  token: string
): Promise<{ ok: boolean; status?: number; data?: MemberRecord[]; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/members`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = (await res.json()) as { ok: boolean; data?: MemberRecord[]; error?: string };
    return { ...json, status: res.status };
  } catch {
    return { ok: false, error: 'Gagal memuat data Sahabat Roso.' };
  }
}

export async function publishAdminArticle(
  token: string,
  payload: Record<string, unknown>
): Promise<{ ok: boolean; status?: number; data?: ArticleItem; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/articles/publish`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as { ok: boolean; data?: ArticleItem; error?: string };
    return { ...json, status: res.status };
  } catch {
    return { ok: false, error: 'Gagal mempublikasikan artikel.' };
  }
}

export interface AdminUserItem {
  id: string;
  username: string;
  nama_lengkap: string;
  role: string;
  status: string;
  created_at: string;
}

export interface RolePolicyItem {
  role: string;
  can_view_members: string | boolean;
  can_publish_articles: string | boolean;
  can_manage_roles: string | boolean;
  can_view_rosofunding: string | boolean;
  updated_at?: string;
}

export interface RosofundingSummary {
  connected: boolean;
  message?: string;
  sheetName?: string;
  totalDonasi?: number;
  saldoKas?: number;
  jumlahDonatur?: number;
  totalTransaksi?: number;
  recentRows?: Record<string, unknown>[];
}

export async function fetchRosofundingKpi(): Promise<RosofundingSummary | null> {
  try {
    const res = await fetch(`${API_BASE}/api/rosofunding/kpi`, { next: { revalidate: 120 } });
    if (!res.ok) return null;
    const json = (await res.json()) as { ok?: boolean; data?: RosofundingSummary };
    return json.ok && json.data ? json.data : null;
  } catch {
    return null;
  }
}

export async function fetchRolesData(token: string): Promise<{
  ok: boolean;
  status?: number;
  data?: { users: AdminUserItem[]; policies: RolePolicyItem[] };
  error?: string;
}> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/roles-data`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = (await res.json()) as {
      ok: boolean;
      data?: { users: AdminUserItem[]; policies: RolePolicyItem[] };
      error?: string;
    };
    return { ...json, status: res.status };
  } catch {
    return { ok: false, error: 'Gagal memuat data Role & Policy.' };
  }
}

export async function saveAdminUser(
  token: string,
  user: Partial<AdminUserItem> & { password?: string }
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(user),
    });
    return (await res.json()) as { ok: boolean; error?: string };
  } catch {
    return { ok: false, error: 'Gagal menyimpan user.' };
  }
}

export async function deleteAdminUser(
  token: string,
  id: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    return (await res.json()) as { ok: boolean; error?: string };
  } catch {
    return { ok: false, error: 'Gagal menghapus user.' };
  }
}

export async function saveRolePolicy(
  token: string,
  policy: RolePolicyItem
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/policies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(policy),
    });
    return (await res.json()) as { ok: boolean; error?: string };
  } catch {
    return { ok: false, error: 'Gagal menyimpan policy.' };
  }
}

export async function fetchRosofundingSummary(token: string): Promise<{
  ok: boolean;
  data?: RosofundingSummary;
  error?: string;
}> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/rosofunding`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return (await res.json()) as { ok: boolean; data?: RosofundingSummary; error?: string };
  } catch {
    return { ok: false, error: 'Gagal memuat monitor Rosofunding.' };
  }
}

export async function fetchAdminArticles(token: string): Promise<{
  ok: boolean;
  data?: ArticleItem[];
  error?: string;
}> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/articles`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return (await res.json()) as { ok: boolean; data?: ArticleItem[]; error?: string };
  } catch {
    return { ok: false, error: 'Gagal memuat daftar artikel.' };
  }
}

export async function toggleArticleStatus(
  token: string,
  id: string,
  status: 'published' | 'hidden'
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/articles/toggle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ id, status }),
    });
    return (await res.json()) as { ok: boolean; error?: string };
  } catch {
    return { ok: false, error: 'Gagal mengubah status artikel.' };
  }
}

export async function deleteAdminArticle(
  token: string,
  id: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/articles/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    return (await res.json()) as { ok: boolean; error?: string };
  } catch {
    return { ok: false, error: 'Gagal menghapus artikel.' };
  }
}

export async function seedDummyArticles(token: string): Promise<{
  ok: boolean;
  error?: string;
}> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/articles/seed-dummy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ articles: FALLBACK_ARTICLES }),
    });
    return (await res.json()) as { ok: boolean; error?: string };
  } catch {
    return { ok: false, error: 'Gagal mengimpor artikel dummy.' };
  }
}

export interface AdminConfigItem {
  config_key: string;
  config_value: string;
  description?: string;
  updated_at?: string;
}

export async function fetchPublicConfig(): Promise<{
  admin_whatsapp: string;
  card_template_url: string;
  card_template_layout: Partial<CardTemplateLayout> | null;
}> {
  try {
    const res = await fetch(`${API_BASE}/api/config/public`, { cache: 'no-store' });
    if (!res.ok) {
      return { admin_whatsapp: '6285772653454', card_template_url: '', card_template_layout: null };
    }
    const json = (await res.json()) as {
      ok?: boolean;
      data?: {
        admin_whatsapp?: string;
        card_template_url?: string;
        card_template_layout?: Partial<CardTemplateLayout> | null;
      };
    };
    return {
      admin_whatsapp: json.data?.admin_whatsapp || '6285772653454',
      card_template_url: json.data?.card_template_url || '',
      card_template_layout: json.data?.card_template_layout || null,
    };
  } catch {
    return { admin_whatsapp: '6285772653454', card_template_url: '', card_template_layout: null };
  }
}

export async function uploadAdminCardTemplate(
  token: string,
  imageBase64: string,
  mimeType = 'image/webp'
): Promise<{ ok: boolean; data?: { url: string; proxy_url: string; fileId?: string }; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/card-template`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ image_base64: imageBase64, mime_type: mimeType }),
    });
    return (await res.json()) as {
      ok: boolean;
      data?: { url: string; proxy_url: string; fileId?: string };
      error?: string;
    };
  } catch {
    return { ok: false, error: 'Gagal mengunggah template kartu.' };
  }
}

export async function fetchAdminConfig(token: string): Promise<AdminConfigItem[]> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/config`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { ok?: boolean; data?: AdminConfigItem[] };
    return Array.isArray(json.data) ? json.data : [];
  } catch {
    return [];
  }
}

export async function upsertAdminConfig(
  token: string,
  payload: { config_key: string; config_value: string; description?: string }
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/config`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
    return (await res.json()) as { ok: boolean; error?: string };
  } catch {
    return { ok: false, error: 'Gagal menyimpan konfigurasi ke Google Sheets.' };
  }
}

export async function retranscribeMemberAudio(
  token: string,
  memberId: string,
  voiceAudioUrl: string
): Promise<{ ok: boolean; transkrip_audio?: string; error?: string }> {
  try {
    const res = await fetch(
      `${API_BASE}/api/admin/members/${encodeURIComponent(memberId)}/retranscribe`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ voice_audio_url: voiceAudioUrl }),
      }
    );
    const json = (await res.json()) as {
      ok?: boolean;
      data?: { transkrip_audio?: string };
      error?: string;
    };
    return {
      ok: Boolean(res.ok && json.ok),
      transkrip_audio: json.data?.transkrip_audio,
      error: json.error,
    };
  } catch {
    return { ok: false, error: 'Gagal menghubungi server untuk Re-Transcribe.' };
  }
}

export async function saveAdminMember(
  token: string,
  member: Partial<MemberRecord>
): Promise<{ ok: boolean; data?: MemberRecord; error?: string }> {
  try {
    const isEdit = Boolean(member.id);
    const url = isEdit
      ? `${API_BASE}/api/admin/members/${encodeURIComponent(member.id as string)}`
      : `${API_BASE}/api/admin/members`;
    const res = await fetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(member),
    });
    const json = (await res.json()) as { ok?: boolean; data?: MemberRecord; error?: string };
    return {
      ok: Boolean(res.ok && json.ok),
      data: json.data,
      error: json.error,
    };
  } catch {
    return { ok: false, error: 'Gagal menyimpan data Sahabat Roso.' };
  }
}

export async function deleteAdminMember(
  token: string,
  memberId: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/members/${encodeURIComponent(memberId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = (await res.json()) as { ok?: boolean; error?: string };
    return { ok: Boolean(res.ok && json.ok), error: json.error };
  } catch {
    return { ok: false, error: 'Gagal menghapus data Sahabat Roso.' };
  }
}

export async function verifyAdminPin(
  token: string,
  pin: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/verify-pin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ pin }),
    });
    const json = (await res.json()) as { ok?: boolean; error?: string };
    return { ok: Boolean(res.ok && json.ok), error: json.error };
  } catch {
    return { ok: false, error: 'Gagal memverifikasi PIN ke server.' };
  }
}

export async function recordArticleView(slug: string): Promise<void> {
  try {
    await fetch(`${API_BASE}/api/articles/${encodeURIComponent(slug)}/view`, {
      method: 'POST',
    });
  } catch {
    // Abaikan jika gagal
  }
}
