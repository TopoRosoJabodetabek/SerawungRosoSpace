'use client';

import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ExternalLink,
  FilePlus2,
  FileText,
  ImagePlus,
  LogOut,
  Search,
  Send,
  Users,
  Volume2,
} from 'lucide-react';
import {
  fetchAdminMembers,
  MemberRecord,
  publishAdminArticle,
} from '@/lib/api';

const TOKEN_KEY = 'serawung_admin_token';

/**
 * Mengonversi File gambar menjadi WebP Base64 terkompresi (maks lebar 1200px)
 * agar ringan saat dikirim ke Backend & Google Drive.
 */
async function fileToWebpBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = () => {
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    img.onload = () => {
      const maxW = 1200;
      const scale = img.width > maxW ? maxW / img.width : 1;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas context unavailable'));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/webp', 0.85));
    };
    reader.readAsDataURL(file);
  });
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [token, setToken] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'members' | 'cms'>('members');

  // State Data Sahabat Roso
  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingMembers, setLoadingMembers] = useState(true);

  // State CMS Artikel
  const [judul, setJudul] = useState('');
  const [penulis, setPenulis] = useState('Admin Toporoso');
  const [ringkasan, setRingkasan] = useState('');
  const [tagsCsv, setTagsCsv] = useState('#SerawungRoso, #Toporoso');
  const [kontenHtml, setKontenHtml] = useState('');
  const [liveryB64, setLiveryB64] = useState('');
  const [fotosB64, setFotosB64] = useState<[string, string, string]>(['', '', '']);
  const [publishing, setPublishing] = useState(false);
  const [publishResult, setPublishResult] = useState<{ ok: boolean; msg: string; gdocsUrl?: string } | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(TOKEN_KEY);
    if (!saved) {
      router.replace('/Admin/login');
      return;
    }
    setToken(saved);

    fetchAdminMembers(saved).then((res) => {
      if (res.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        router.replace('/Admin/login');
        return;
      }
      if (res.ok && res.data) {
        setMembers(res.data);
      }
      setLoadingMembers(false);
    });
  }, [router]);

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    router.push('/Admin/login');
  }

  async function handleImagePick(
    e: ChangeEvent<HTMLInputElement>,
    target: 'livery' | 0 | 1 | 2
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    const b64 = await fileToWebpBase64(file);
    if (target === 'livery') {
      setLiveryB64(b64);
    } else {
      setFotosB64((prev) => {
        const next: [string, string, string] = [...prev] as [string, string, string];
        next[target] = b64;
        return next;
      });
    }
  }

  async function handlePublishArticle(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setPublishing(true);
    setPublishResult(null);

    const slug = judul
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');

    const res = await publishAdminArticle(token, {
      article: {
        slug: `${slug}-${Date.now().toString(36)}`,
        judul,
        ringkasan,
        penulis,
        tags_csv: tagsCsv,
        konten_html: kontenHtml,
      },
      livery_base64: liveryB64 || undefined,
      foto_1_base64: fotosB64[0] || undefined,
      foto_2_base64: fotosB64[1] || undefined,
      foto_3_base64: fotosB64[2] || undefined,
    });

    setPublishing(false);
    if (res.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      router.replace('/Admin/login');
      return;
    }

    if (res.ok && res.data) {
      setPublishResult({
        ok: true,
        msg: 'Artikel berhasil tayang dan tersimpan ke Google Docs!',
        gdocsUrl: res.data.gdocs_url,
      });
      setJudul('');
      setRingkasan('');
      setKontenHtml('');
      setLiveryB64('');
      setFotosB64(['', '', '']);
    } else {
      setPublishResult({
        ok: false,
        msg: res.error || 'Gagal mempublikasikan artikel.',
      });
    }
  }

  const filteredMembers = members.filter((m) => {
    const q = searchQuery.toLowerCase();
    return (
      !q ||
      (m.nama_lengkap || '').toLowerCase().includes(q) ||
      (m.asal_daerah || '').toLowerCase().includes(q) ||
      (m.kategori_kegiatan || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Dashboard */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Dashboard Admin Toporoso</h1>
          <p className="mt-1 text-sm text-slate-400">
            Kelola pendaftaran Sahabat Roso dan publikasi konten artikel + Google Docs.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/20"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Keluar</span>
        </button>
      </div>

      {/* Tab Switcher */}
      <div className="mb-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('members')}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
            activeTab === 'members'
              ? 'bg-emerald-400 text-slate-950'
              : 'glass-panel text-slate-300 hover:text-white'
          }`}
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          <span>Pendaftaran Sahabat Roso ({members.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('cms')}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
            activeTab === 'cms'
              ? 'bg-sky-400 text-slate-950'
              : 'glass-panel text-slate-300 hover:text-white'
          }`}
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          <span>CMS Content (Artikel &amp; GDocs)</span>
        </button>
      </div>

      {/* TAB 1: Data Pendaftaran Sahabat Roso */}
      {activeTab === 'members' && (
        <section className="glass-panel rounded-2xl p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-white">Daftar Sahabat Roso</h2>
            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama, daerah, kegiatan..."
                className="w-full rounded-xl border border-white/15 bg-white/5 py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
              />
            </div>
          </div>

          {loadingMembers ? (
            <p className="py-8 text-center text-sm text-slate-400">Memuat data dari Google Sheets...</p>
          ) : filteredMembers.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              Belum ada data pendaftar yang cocok.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredMembers.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-white">
                        {m.nama_lengkap}{' '}
                        <span className="text-xs font-normal text-emerald-300">
                          ({m.nama_panggilan})
                        </span>
                      </h3>
                      <p className="text-xs text-slate-400">
                        {m.asal_daerah} • WA: {m.no_whatsapp} {m.email ? `• ${m.email}` : ''}
                      </p>
                    </div>
                    <span className="rounded-full bg-sky-400/15 px-2.5 py-0.5 text-[11px] font-medium text-sky-300">
                      {m.kategori_kegiatan}
                    </span>
                  </div>

                  {m.transkrip_audio && (
                    <div className="rounded-lg bg-black/25 p-3 text-xs text-slate-300">
                      <span className="mb-1 block font-semibold text-emerald-300">
                        Transkrip Suara:
                      </span>
                      {m.transkrip_audio}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 pt-1 text-xs">
                    {m.voice_audio_url && (
                      <a
                        href={m.voice_audio_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-400/15 px-2.5 py-1 text-emerald-300 hover:bg-emerald-400/25"
                      >
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Putar Audio</span>
                      </a>
                    )}
                    {m.doodle_kesan_url && (
                      <a
                        href={m.doodle_kesan_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-slate-200 hover:bg-white/20"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Doodle Kesan</span>
                      </a>
                    )}
                    {m.doodle_tujuan_url && (
                      <a
                        href={m.doodle_tujuan_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-slate-200 hover:bg-white/20"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Doodle Tujuan</span>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: CMS Content (Artikel -> Auto-Publish & Auto-Save GDocs) */}
      {activeTab === 'cms' && (
        <section className="glass-panel rounded-2xl p-6">
          <div className="mb-5 flex items-center gap-2">
            <FileText className="h-5 w-5 text-sky-400" aria-hidden="true" />
            <h2 className="text-lg font-bold text-white">
              Buat Artikel Baru (Auto-Tayang &amp; Simpan ke Google Docs)
            </h2>
          </div>

          {publishResult && (
            <div
              role="status"
              className={`mb-5 rounded-xl border p-4 text-sm ${
                publishResult.ok
                  ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200'
                  : 'border-rose-400/30 bg-rose-500/15 text-rose-200'
              }`}
            >
              <p>{publishResult.msg}</p>
              {publishResult.gdocsUrl && (
                <a
                  href={publishResult.gdocsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 font-semibold text-white underline"
                >
                  <span>Buka File Google Docs</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          )}

          <form onSubmit={handlePublishArticle} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Judul Artikel
                </label>
                <input
                  type="text"
                  required
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  placeholder="Contoh: Gathering Serawung Roso Nusantara"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Nama Penulis
                </label>
                <input
                  type="text"
                  required
                  value={penulis}
                  onChange={(e) => setPenulis(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Tagging (#) — pisahkan dengan koma
                </label>
                <input
                  type="text"
                  value={tagsCsv}
                  onChange={(e) => setTagsCsv(e.target.value)}
                  placeholder="#SerawungRoso, #Toporoso, #Kabar"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Ringkasan Singkat
                </label>
                <input
                  type="text"
                  required
                  value={ringkasan}
                  onChange={(e) => setRingkasan(e.target.value)}
                  placeholder="1-2 kalimat ringkasan artikel"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Isi Artikel
              </label>
              <textarea
                required
                rows={7}
                value={kontenHtml}
                onChange={(e) => setKontenHtml(e.target.value)}
                placeholder="Tuliskan isi artikel lengkap di sini..."
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white focus:border-sky-400 focus:outline-none"
              />
            </div>

            {/* Upload Header/Livery & 3 Foto */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/25 bg-white/5 p-4 text-center hover:bg-white/10">
                <ImagePlus className="h-6 w-6 text-amber-300" aria-hidden="true" />
                <span className="mt-2 text-xs font-semibold text-slate-200">
                  {liveryB64 ? 'Livery Terpilih ✓' : 'Upload Header / Livery'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImagePick(e, 'livery')}
                />
              </label>

              {[0, 1, 2].map((idx) => (
                <label
                  key={idx}
                  className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/25 bg-white/5 p-4 text-center hover:bg-white/10"
                >
                  <ImagePlus className="h-6 w-6 text-sky-300" aria-hidden="true" />
                  <span className="mt-2 text-xs font-semibold text-slate-200">
                    {fotosB64[idx] ? `Foto ${idx + 1} Terpilih ✓` : `Upload Foto ${idx + 1}`}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImagePick(e, idx as 0 | 1 | 2)}
                  />
                </label>
              ))}
            </div>

            <button
              type="submit"
              disabled={publishing}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-emerald-400 px-6 py-3 text-sm font-bold text-slate-950 transition-opacity hover:opacity-95 disabled:opacity-60"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{publishing ? 'Mempublikasikan & Membuat GDocs...' : 'Publish Artikel Sekarang'}</span>
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
