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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Announcement Bar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ksi-gold/40 bg-ksi-ivory px-4 py-2.5 text-xs text-ksi-charcoal dark:border-ksi-gold/30 dark:bg-ksi-navy/80 dark:text-slate-200">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-ksi-gold shrink-0" aria-hidden="true" />
          <span>
            <strong>Selamat Datang di Ruang Serawung.</strong> A Community That Grows Together.
          </span>
        </div>
        <Link
          href="/JoinSerawung"
          className="font-bold text-ksi-navy hover:underline dark:text-ksi-gold"
        >
          Daftar Sahabat Roso &rarr;
        </Link>
      </div>

      {/* Hero Section: 45% White, 30% Navy, 15% Soft Blue, 10% Gold */}
      <section className="grid gap-8 rounded-3xl border border-ksi-navy/10 bg-ksi-softBlue/70 p-6 sm:p-10 lg:grid-cols-12 lg:items-center dark:border-white/10 dark:bg-ksi-navy/40">
        <div className="lg:col-span-7 space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-ksi-softGold px-3.5 py-1 text-xs font-bold text-ksi-navy dark:bg-ksi-gold/20 dark:text-ksi-gold">
            KOMUNITAS SERAWUNG INDONESIA • CONNECT. GROW. BELONG.
          </span>

          <h1 className="font-heading text-3xl font-extrabold tracking-tight text-ksi-navy dark:text-white sm:text-5xl lg:leading-[1.15]">
            Ruang Bertemu, Berbagi Rasa, dan{' '}
            <span className="underline decoration-ksi-gold decoration-4 underline-offset-4">
              Bertumbuh Bersama
            </span>
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-ksi-charcoal/85 dark:text-slate-300 sm:text-lg">
            Serawung lebih dari sekadar komunitas. Ini adalah ruang untuk terhubung, bertukar
            gagasan, berkolaborasi dalam karya, dan bertumbuh bersama Toporoso Indonesia.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <Link
              href="/JoinSerawung"
              className="inline-flex items-center gap-2.5 rounded-xl bg-ksi-navy px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-opacity hover:opacity-95 dark:bg-ksi-gold dark:text-ksi-deep"
            >
              <UserPlus className="h-5 w-5" aria-hidden="true" />
              <span>Jadi Sahabat Roso</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/Rosofunding"
              className="inline-flex items-center gap-2.5 rounded-xl bg-ksi-gold px-6 py-3.5 text-sm font-bold text-ksi-deep shadow-sm transition-opacity hover:opacity-95"
            >
              <HeartHandshake className="h-5 w-5" aria-hidden="true" />
              <span>Donasi Rosofunding</span>
            </Link>
          </div>
        </div>

        {/* Right Column: Quick Access & Live Visitor Stats */}
        <div className="lg:col-span-5 space-y-4">
          <div className="ksi-card p-6">
            <h2 className="font-heading text-xs font-bold uppercase tracking-wider text-ksi-slate dark:text-slate-300">
              Akses Cepat Layanan
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Link
                href="/JoinSerawung"
                className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-ksi-navy/30 hover:bg-ksi-softBlue/40 dark:border-white/10 dark:bg-ksi-deep/60 dark:hover:bg-white/10"
              >
                <UserPlus className="h-5 w-5 text-ksi-navy dark:text-ksi-gold" aria-hidden="true" />
                <p className="mt-2 font-heading text-sm font-bold text-ksi-navy dark:text-white">
                  Journey Roso
                </p>
                <p className="mt-0.5 text-xs text-ksi-slate dark:text-slate-400">
                  Formulir &amp; Kartu Anggota
                </p>
              </Link>
              <Link
                href="/Artikel"
                className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-ksi-navy/30 hover:bg-ksi-softBlue/40 dark:border-white/10 dark:bg-ksi-deep/60 dark:hover:bg-white/10"
              >
                <BookOpen className="h-5 w-5 text-ksi-teal dark:text-emerald-400" aria-hidden="true" />
                <p className="mt-2 font-heading text-sm font-bold text-ksi-navy dark:text-white">
                  Kabar &amp; Blog
                </p>
                <p className="mt-0.5 text-xs text-ksi-slate dark:text-slate-400">
                  Tulisan &amp; Arsip GDocs
                </p>
              </Link>
            </div>
          </div>

          <VisitorStatsWidget route="/" />
        </div>
      </section>

      {/* Artikel & Blog Section */}
      <section className="mt-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-bold text-ksi-navy dark:text-white">
              Artikel &amp; Kabar Serawung
            </h2>
            <p className="mt-1 text-sm text-ksi-slate dark:text-slate-400">
              Catatan perjalanan, pengumuman kegiatan, dan refleksi dari para penulis Toporoso.
            </p>
          </div>
          <Link
            href="/Artikel"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-ksi-navy hover:underline dark:text-ksi-gold"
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
                className="ksi-card-hover flex flex-col justify-between overflow-hidden"
              >
                <div>
                  <div className="relative h-44 w-full bg-ksi-softBlue dark:bg-ksi-deep">
                    {article.livery_url || article.foto_1_url ? (
                      <img
                        src={article.livery_url || article.foto_1_url}
                        alt={article.judul}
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
                      {tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-ksi-softGold px-2 py-0.5 text-[11px] font-semibold text-ksi-navy dark:bg-ksi-gold/20 dark:text-ksi-gold"
                        >
                          {tag.startsWith('#') ? tag : `#${tag}`}
                        </span>
                      ))}
                    </div>

                    <h3 className="font-heading text-lg font-bold leading-snug text-ksi-charcoal dark:text-white">
                      <Link
                        href={`/Artikel/${article.slug}`}
                        className="hover:text-ksi-navy dark:hover:text-ksi-gold"
                      >
                        {article.judul}
                      </Link>
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm text-ksi-slate dark:text-slate-300">
                      {article.ringkasan}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-ksi-slate dark:border-white/10 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-ksi-navy dark:text-ksi-gold" aria-hidden="true" />
                    {article.penulis || 'Admin Toporoso'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-ksi-teal dark:text-emerald-400" aria-hidden="true" />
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
