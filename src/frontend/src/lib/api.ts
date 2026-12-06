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
  published_at: string;
}

export interface VisitorStats {
  totalViews: number;
  todayViews: number;
  date: string;
}

const RAW_API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || '').trim().replace(/\/+$/, '');
const PROD_WORKERS_URL = 'https://serawung-roso-backend.toporoso-jabodetabek-hq.workers.dev';

export const API_BASE =
  RAW_API_BASE && !RAW_API_BASE.endsWith('.') && RAW_API_BASE.includes('.')
    ? RAW_API_BASE
    : process.env.NODE_ENV === 'production'
      ? PROD_WORKERS_URL
      : 'http://localhost:8787';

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
  email?: string;
  asal_daerah: string;
  no_whatsapp: string;
  kategori_kegiatan: string;
  nama_wadah?: string;
  sumber_kenal?: string;
  transkrip_audio?: string;
  voice_audio_url?: string;
  doodle_kesan_url?: string;
  doodle_tujuan_url?: string;
  created_at: string;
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
