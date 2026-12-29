'use client';

import { ChangeEvent, FormEvent, useState } from 'react';
import { BookOpen, Calendar, Eye, ImagePlus, Layout, Save, User, X } from 'lucide-react';
import { ArticleItem, publishAdminArticle, resolveDriveMediaUrl } from '@/lib/api';
import { swalError } from '@/lib/swal';

interface ArticleEditorModalProps {
  article: ArticleItem;
  token: string;
  onClose: () => void;
  onSaved: (updated: ArticleItem, msg: string) => void;
  onUnauthorized: () => void;
}

/**
 * Mengonversi file gambar menjadi WebP Resolusi Tinggi (maks lebar 2048px, kualitas 0.94).
 */
export async function convertFileToHighResWebp(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = () => {
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    img.onload = () => {
      const maxW = 2048;
      const scale = img.width > maxW ? maxW / img.width : 1;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas context unavailable'));
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/webp', 0.94));
    };
    reader.readAsDataURL(file);
  });
}

export function ArticleEditorModal({
  article,
  token,
  onClose,
  onSaved,
  onUnauthorized,
}: ArticleEditorModalProps) {
  const isDemo = article.id.startsWith('demo-');
  const [judul, setJudul] = useState(article.judul || '');
  const [penulis, setPenulis] = useState(article.penulis || 'Admin Toporoso');
  const [ringkasan, setRingkasan] = useState(article.ringkasan || '');
  const [tagsCsv, setTagsCsv] = useState(article.tags_csv || '#SerawungRoso, #Toporoso');
  const [status, setStatus] = useState<'published' | 'hidden'>(
    article.status === 'hidden' ? 'hidden' : 'published'
  );
  const [kontenHtml, setKontenHtml] = useState(article.konten_html || article.ringkasan || '');

  const [liveryB64, setLiveryB64] = useState('');
  const [fotosB64, setFotosB64] = useState<[string, string, string]>(['', '', '']);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [previewMode, setPreviewMode] = useState<'detail' | 'card'>('detail');

  const liveryPreview = liveryB64 || resolveDriveMediaUrl(article.livery_url);
  const fotoPreviews: [string, string, string] = [
    fotosB64[0] || resolveDriveMediaUrl(article.foto_1_url),
    fotosB64[1] || resolveDriveMediaUrl(article.foto_2_url),
    fotosB64[2] || resolveDriveMediaUrl(article.foto_3_url),
  ];

  async function handlePick(e: ChangeEvent<HTMLInputElement>, target: 'livery' | 0 | 1 | 2) {
    const file = e.target.files?.[0];
    if (!file) return;
    const b64 = await convertFileToHighResWebp(file);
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

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');

    const slugBase = judul
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');

    const res = await publishAdminArticle(token, {
      article: {
        id: isDemo ? undefined : article.id,
        slug: !isDemo && article.slug ? article.slug : `${slugBase}-${Date.now().toString(36)}`,
        judul,
        ringkasan,
        penulis,
        tags_csv: tagsCsv,
        status,
        konten_html: kontenHtml,
        gdocs_url: article.gdocs_url || undefined,
      },
      livery_base64: liveryB64 || undefined,
      foto_1_base64: fotosB64[0] || undefined,
      foto_2_base64: fotosB64[1] || undefined,
      foto_3_base64: fotosB64[2] || undefined,
    });

    setSaving(false);
    if (res.status === 401) {
      onUnauthorized();
      return;
    }

    if (res.ok && res.data) {
      onSaved(res.data, `Artikel "${judul}" berhasil disimpan & gambar WebP High-Res diunggah ke GDrive!`);
    } else {
      const msg = res.error || 'Gagal menyimpan perubahan artikel.';
      setErrorMsg(msg);
      await swalError('Gagal Menyimpan Artikel', msg);
    }
  }

  const parsedTags = tagsCsv
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Pop-up Editor & Live Preview Artikel"
    >
      <div className="flex h-[92vh] w-full max-w-7xl flex-col overflow-hidden rounded-3xl border border-white/20 bg-white shadow-2xl dark:bg-ksi-deep">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-ksi-ocean px-6 py-4 text-white dark:border-white/10">
          <div>
            <h2 className="font-heading text-base font-extrabold sm:text-lg">
              Editor Artikel &amp; Live Preview Web
            </h2>
            <p className="text-[11px] text-ksi-softBlue/85">
              Gambar otomatis dikonversi ke WebP High-Res (2048px) &amp; tersimpan ke Google Drive.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-white/15 p-2 text-white transition-colors hover:bg-white/25"
            aria-label="Tutup Editor"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Split Body */}
        <div className="grid flex-1 overflow-hidden lg:grid-cols-2">
          {/* LEFT: Form Editor */}
          <form
            onSubmit={handleSubmit}
            className="overflow-y-auto border-b border-slate-200 p-5 space-y-4 lg:border-b-0 lg:border-r dark:border-white/10"
          >
            {errorMsg && (
              <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200">
                {errorMsg}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-ksi-charcoal dark:text-slate-300">
                  Judul Artikel
                </label>
                <input
                  type="text"
                  required
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  className="ksi-input text-sm"
                />
              </div>
              <div>
                <span className="mb-1 block text-xs font-semibold text-ksi-charcoal dark:text-slate-300">
                  Status Tayang
                </span>
                <div className="flex h-[42px] items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 dark:border-white/15 dark:bg-white/5">
                  <span
                    className={`text-[11px] font-bold ${
                      status === 'published'
                        ? 'text-ksi-teal dark:text-emerald-300'
                        : 'text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {status === 'published' ? 'LIVE Publish' : 'Hide'}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={status === 'published'}
                    onClick={() => setStatus((p) => (p === 'published' ? 'hidden' : 'published'))}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors ${
                      status === 'published'
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                        : 'bg-slate-300 dark:bg-white/20'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                        status === 'published' ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-ksi-charcoal dark:text-slate-300">
                  Penulis
                </label>
                <input
                  type="text"
                  required
                  value={penulis}
                  onChange={(e) => setPenulis(e.target.value)}
                  className="ksi-input text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ksi-charcoal dark:text-slate-300">
                  Tagging (#)
                </label>
                <input
                  type="text"
                  value={tagsCsv}
                  onChange={(e) => setTagsCsv(e.target.value)}
                  className="ksi-input text-xs"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ksi-charcoal dark:text-slate-300">
                Ringkasan Singkat
              </label>
              <input
                type="text"
                required
                value={ringkasan}
                onChange={(e) => setRingkasan(e.target.value)}
                className="ksi-input text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ksi-charcoal dark:text-slate-300">
                Isi Berita / Artikel
              </label>
              <textarea
                required
                rows={7}
                value={kontenHtml}
                onChange={(e) => setKontenHtml(e.target.value)}
                className="ksi-input text-xs leading-relaxed"
              />
            </div>

            <div>
              <span className="mb-2 block text-xs font-semibold text-ksi-charcoal dark:text-slate-300">
                Gambar Artikel (Otomatis WebP High-Res ke GDrive)
              </span>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-ksi-navy/30 bg-ksi-ivory p-2.5 text-center hover:bg-ksi-softGold/40 dark:border-white/25 dark:bg-white/5">
                  {liveryPreview ? (
                    <img src={liveryPreview} alt="Livery" className="h-14 w-full rounded-lg object-cover" />
                  ) : (
                    <ImagePlus className="h-5 w-5 text-ksi-gold" aria-hidden="true" />
                  )}
                  <span className="mt-1.5 text-[11px] font-semibold text-ksi-navy dark:text-slate-200">
                    {liveryB64 ? 'Livery Baru ✓' : 'Header / Livery'}
                  </span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handlePick(e, 'livery')} />
                </label>

                {[0, 1, 2].map((idx) => (
                  <label
                    key={idx}
                    className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-ksi-navy/30 bg-ksi-softBlue/50 p-2.5 text-center hover:bg-ksi-softBlue dark:border-white/25 dark:bg-white/5"
                  >
                    {fotoPreviews[idx] ? (
                      <img src={fotoPreviews[idx]} alt={`Foto ${idx + 1}`} className="h-14 w-full rounded-lg object-cover" />
                    ) : (
                      <ImagePlus className="h-5 w-5 text-ksi-navy dark:text-ksi-gold" aria-hidden="true" />
                    )}
                    <span className="mt-1.5 text-[11px] font-semibold text-ksi-navy dark:text-slate-200">
                      {fotosB64[idx] ? `Foto ${idx + 1} Baru ✓` : `Foto ${idx + 1}`}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handlePick(e, idx as 0 | 1 | 2)}
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-ksi-slate hover:bg-slate-100 dark:border-white/15 dark:text-slate-300"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="ksi-btn-ocean inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold disabled:opacity-60 dark:bg-ksi-gold-grad dark:text-ksi-deep"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{saving ? 'Menyimpan ke GDrive & GSheet...' : 'Simpan Perubahan'}</span>
              </button>
            </div>
          </form>

          {/* RIGHT: Live Preview */}
          <div className="flex flex-col overflow-y-auto bg-ksi-ambient/80 p-5 dark:bg-black/25">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ksi-navy dark:text-ksi-gold">
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>Live Preview Website</span>
              </span>
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 dark:border-white/15 dark:bg-white/5">
                <button
                  type="button"
                  onClick={() => setPreviewMode('detail')}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 text-[11px] font-semibold ${
                    previewMode === 'detail'
                      ? 'bg-ksi-ocean text-white dark:bg-ksi-gold dark:text-ksi-deep'
                      : 'text-ksi-slate dark:text-slate-300'
                  }`}
                >
                  <Layout className="h-3 w-3" aria-hidden="true" />
                  <span>Halaman Artikel</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('card')}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 text-[11px] font-semibold ${
                    previewMode === 'card'
                      ? 'bg-ksi-ocean text-white dark:bg-ksi-gold dark:text-ksi-deep'
                      : 'text-ksi-slate dark:text-slate-300'
                  }`}
                >
                  <BookOpen className="h-3 w-3" aria-hidden="true" />
                  <span>Kartu Beranda</span>
                </button>
              </div>
            </div>

            {previewMode === 'card' ? (
              <div className="mx-auto w-full max-w-sm">
                <article className="ksi-card overflow-hidden">
                  <div className="relative h-44 w-full bg-ksi-horizon/20 dark:bg-ksi-deep">
                    {liveryPreview || fotoPreviews[0] ? (
                      <img
                        src={liveryPreview || fotoPreviews[0]}
                        alt={judul}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-ksi-navy/30 dark:text-white/25">
                        <BookOpen className="h-10 w-10" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="mb-3 flex flex-wrap gap-1.5">
                      {parsedTags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-ksi-softGold px-2 py-0.5 text-[11px] font-semibold text-ksi-navy dark:bg-ksi-gold/20 dark:text-ksi-gold"
                        >
                          {tag.startsWith('#') ? tag : `#${tag}`}
                        </span>
                      ))}
                    </div>
                    <h3 className="font-heading text-lg font-bold leading-snug text-ksi-charcoal dark:text-white">
                      {judul || 'Judul Artikel'}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm text-ksi-slate dark:text-slate-300">
                      {ringkasan || 'Ringkasan artikel...'}
                    </p>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-100/80 px-5 py-3 text-xs text-ksi-slate dark:border-white/10 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-ksi-navy dark:text-ksi-gold" aria-hidden="true" />
                      {penulis || 'Admin Toporoso'}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-ksi-teal dark:text-emerald-400" aria-hidden="true" />
                      {new Date(article.published_at || Date.now()).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </article>
              </div>
            ) : (
              <div className="ksi-card overflow-hidden">
                {liveryPreview && (
                  <div className="h-48 w-full bg-ksi-softBlue dark:bg-ksi-deep">
                    <img src={liveryPreview} alt={judul} className="h-full w-full object-cover" />
                  </div>
                )}
                <div className="p-5 space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    {parsedTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-ksi-softGold px-2.5 py-0.5 text-[11px] font-semibold text-ksi-navy dark:bg-ksi-gold/20 dark:text-ksi-gold"
                      >
                        {tag.startsWith('#') ? tag : `#${tag}`}
                      </span>
                    ))}
                  </div>
                  <h1 className="font-heading text-xl font-extrabold text-ksi-navy dark:text-white">
                    {judul || 'Judul Artikel'}
                  </h1>
                  <div className="flex items-center gap-4 border-y border-slate-200 py-2 text-xs text-ksi-slate dark:border-white/10 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3.5 w-3.5 text-ksi-navy dark:text-ksi-gold" aria-hidden="true" />
                      {penulis || 'Admin Toporoso'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-ksi-teal dark:text-emerald-400" aria-hidden="true" />
                      {new Date(article.published_at || Date.now()).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="whitespace-pre-line text-sm leading-relaxed text-ksi-charcoal dark:text-slate-200">
                    {kontenHtml ? kontenHtml.replace(/<[^>]+>/g, '') : ringkasan}
                  </div>
                  {fotoPreviews.some(Boolean) && (
                    <div className="grid grid-cols-3 gap-2 pt-2">
                      {fotoPreviews.map((url, idx) =>
                        url ? (
                          <img
                            key={idx}
                            src={url}
                            alt={`Dokumentasi ${idx + 1}`}
                            className="h-24 w-full rounded-xl object-cover"
                          />
                        ) : null
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
