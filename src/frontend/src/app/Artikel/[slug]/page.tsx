import Link from 'next/link';
import { ArrowLeft, Calendar, ExternalLink, FileText, User } from 'lucide-react';
import { fetchArticles } from '@/lib/api';

export const runtime = 'edge';

export default async function ArtikelDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const articles = await fetchArticles();
  const article = articles.find((a) => a.slug === slug) || articles[0];

  if (!article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-slate-300">Artikel tidak ditemukan.</p>
        <Link href="/Artikel" className="mt-4 inline-block text-emerald-300 underline">
          Kembali ke daftar artikel
        </Link>
      </div>
    );
  }

  const tags = (article.tags_csv || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  const photos = [article.foto_1_url, article.foto_2_url, article.foto_3_url].filter(
    Boolean
  ) as string[];

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/Artikel"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-emerald-300"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Kembali ke Artikel</span>
      </Link>

      <div className="glass-panel overflow-hidden rounded-3xl">
        {/* Header / Livery */}
        {article.livery_url && (
          <div className="h-64 w-full bg-slate-900 sm:h-80">
            <img
              src={article.livery_url}
              alt={`Header ${article.judul}`}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-300"
              >
                {tag.startsWith('#') ? tag : `#${tag}`}
              </span>
            ))}
          </div>

          <h1 className="text-2xl font-extrabold leading-tight text-white sm:text-4xl">
            {article.judul}
          </h1>

          {/* Metadata ala Portal Dispora */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-y border-white/10 py-3 text-xs text-slate-300">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <User className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Penulis: <strong>{article.penulis || 'Admin Toporoso'}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-sky-400" aria-hidden="true" />
                {new Date(article.published_at).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
            </div>

            {article.gdocs_url && (
              <a
                href={article.gdocs_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/30 bg-sky-400/10 px-3 py-1.5 font-semibold text-sky-200 hover:bg-sky-400/20"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Arsip Google Docs</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>

          {/* Konten */}
          <div className="prose prose-invert max-w-none text-base leading-relaxed text-slate-200 whitespace-pre-line">
            {article.konten_html
              ? article.konten_html.replace(/<[^>]+>/g, '')
              : article.ringkasan}
          </div>

          {/* Galeri 3 Foto */}
          {photos.length > 0 && (
            <div className="pt-4 space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                Galeri Dokumentasi
              </h2>
              <div className="grid gap-4 sm:grid-cols-3">
                {photos.map((url, idx) => (
                  <div
                    key={url + idx}
                    className="overflow-hidden rounded-2xl border border-white/15 bg-slate-900"
                  >
                    <img
                      src={url}
                      alt={`Dokumentasi ${idx + 1} - ${article.judul}`}
                      className="h-44 w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
