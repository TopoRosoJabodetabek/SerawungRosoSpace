import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  HeartHandshake,
  Sparkles,
  User,
  UserPlus,
} from 'lucide-react';
import { fetchArticles } from '@/lib/api';
import { VisitorStatsWidget } from '@/components/layout/VisitorStatsWidget';

export const runtime = 'edge';

export default async function HomePage() {
  const articles = await fetchArticles();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Announcement Bar ala Portal Publik */}
      <div className="glass-pill mb-8 flex flex-wrap items-center justify-between gap-3 px-4 py-2 text-xs text-slate-200">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          <span>
            Selamat datang di <strong>Serawung Roso Space</strong> — Ruang Unifikasi Komunitas
            Serawung Indonesia / Toporoso.
          </span>
        </div>
        <Link
          href="/JoinSerawung"
          className="font-semibold text-emerald-300 hover:text-emerald-200"
        >
          Daftar Sahabat Roso &rarr;
        </Link>
      </div>

      {/* Hero Section: Clean, Clear, Glassmorphism */}
      <section className="grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7 space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
            Portal Resmi Komunitas Toporoso
          </span>

          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:leading-[1.15]">
            Ruang Bertemu, Berbagi Rasa, dan{' '}
            <span className="bg-gradient-to-r from-emerald-300 via-sky-300 to-amber-200 bg-clip-text text-transparent">
              Menumbuhkan Karya
            </span>
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Satu ruang terpadu untuk para pejalan Serawung Indonesia. Kenali sesama Sahabat Roso,
            bagikan perjalanan spiritualmu, ikuti kabar komunitas, dan dukung gerakan bersama
            melalui Rosofunding.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/JoinSerawung"
              className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-sky-400 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/25 transition-transform hover:scale-[1.02]"
            >
              <UserPlus className="h-5 w-5" aria-hidden="true" />
              <span>Jadi Sahabat Roso</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/Rosofunding"
              className="glass-panel inline-flex items-center gap-2.5 rounded-xl border-amber-400/30 bg-amber-400/10 px-6 py-3.5 text-sm font-bold text-amber-200 transition-colors hover:bg-amber-400/20"
            >
              <HeartHandshake className="h-5 w-5 text-amber-300" aria-hidden="true" />
              <span>Donasi Rosofunding</span>
            </Link>
          </div>
        </div>

        {/* Right Column: Quick Portal Cards + Live Visitor Stats */}
        <div className="lg:col-span-5 space-y-4">
          <div className="glass-panel rounded-2xl p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
              Akses Cepat Layanan
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Link
                href="/JoinSerawung"
                className="rounded-xl border border-white/10 bg-white/5 p-4 transition-colors hover:bg-white/10"
              >
                <UserPlus className="h-5 w-5 text-emerald-400" aria-hidden="true" />
                <p className="mt-2 text-sm font-bold text-white">Journey Roso</p>
                <p className="mt-0.5 text-xs text-slate-400">Formulir &amp; Kartu Anggota</p>
              </Link>
              <Link
                href="/Artikel"
                className="rounded-xl border border-white/10 bg-white/5 p-4 transition-colors hover:bg-white/10"
              >
                <BookOpen className="h-5 w-5 text-sky-400" aria-hidden="true" />
                <p className="mt-2 text-sm font-bold text-white">Kabar &amp; Blog</p>
                <p className="mt-0.5 text-xs text-slate-400">Tulisan &amp; Arsip GDocs</p>
              </Link>
            </div>
          </div>

          <VisitorStatsWidget route="/" />
        </div>
      </section>

      {/* Artikel & Blog Section ala Portal Berita Dispora */}
      <section className="mt-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">Artikel &amp; Kabar Serawung</h2>
            <p className="mt-1 text-sm text-slate-400">
              Catatan perjalanan, pengumuman kegiatan, dan refleksi dari para penulis Toporoso.
            </p>
          </div>
          <Link
            href="/Artikel"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-300 hover:text-emerald-200"
          >
            <span>Lihat Semua Artikel</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {articles.slice(0, 3).map((article) => {
            const tags = (article.tags_csv || '')
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean);

            return (
              <article
                key={article.id}
                className="glass-panel-hover flex flex-col justify-between rounded-2xl overflow-hidden"
              >
                <div>
                  {/* Thumbnail / Livery Placeholder */}
                  <div className="relative h-44 w-full bg-gradient-to-br from-emerald-900/50 via-slate-900 to-sky-900/50">
                    {article.livery_url || article.foto_1_url ? (
                      <img
                        src={article.livery_url || article.foto_1_url}
                        alt={article.judul}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-500">
                        <BookOpen className="h-10 w-10 opacity-40" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    {/* Tags # */}
                    <div className="mb-3 flex flex-wrap gap-1.5">
                      {tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-emerald-400/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300"
                        >
                          {tag.startsWith('#') ? tag : `#${tag}`}
                        </span>
                      ))}
                    </div>

                    <h3 className="text-lg font-bold leading-snug text-white">
                      <Link href={`/Artikel/${article.slug}`} className="hover:text-emerald-300">
                        {article.judul}
                      </Link>
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm text-slate-300">{article.ringkasan}</p>
                  </div>
                </div>

                {/* Author & Date */}
                <div className="flex items-center justify-between border-t border-white/10 px-5 py-3 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    {article.penulis || 'Admin Toporoso'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                    {new Date(article.published_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
