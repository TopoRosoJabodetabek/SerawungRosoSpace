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
import { fetchArticles, resolveDriveMediaUrl } from '@/lib/api';
import { VisitorStatsWidget } from '@/components/layout/VisitorStatsWidget';

export const runtime = 'edge';

export default async function HomePage() {
  const articles = await fetchArticles();

  return (
    <div className="mx-auto max-w-7xl px-3.5 py-5 sm:px-6 sm:py-8 lg:px-8 animate-fade-up">
      {/* Top Announcement Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ksi-gold/40 bg-ksi-ivory/90 px-4 py-2.5 text-xs text-ksi-charcoal backdrop-blur-md shadow-sm dark:border-ksi-gold/30 dark:bg-ksi-deep/75 dark:text-slate-200">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-ksi-gold shrink-0 animate-pulse" aria-hidden="true" />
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

      {/* Hero Section: Primary Ocean Gradient + Frosted Glass Panels */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-[24px] bg-ksi-ocean p-4 sm:p-10 text-white shadow-xl shadow-ksi-navy/20 lg:grid lg:grid-cols-12 lg:items-center lg:gap-8">
        {/* Decorative ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-ksi-gold/20 blur-3xl"
        />

        <div className="relative lg:col-span-7 space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-ksi-gold/40 bg-white/10 px-3.5 py-1 text-xs font-bold text-ksi-goldLight backdrop-blur-sm">
            KOMUNITAS SERAWUNG INDONESIA • CONNECT. GROW. BELONG.
          </span>

          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-white sm:text-5xl lg:leading-[1.15]">
            Ruang Bertemu, Berbagi Rasa, dan{' '}
            <span className="bg-ksi-gold-grad bg-clip-text text-transparent">
              Bertumbuh Bersama
            </span>
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-ksi-softBlue/90 sm:text-lg">
            Serawung lebih dari sekadar komunitas. Ini adalah ruang untuk terhubung, bertukar
            gagasan, berkolaborasi dalam karya, dan bertumbuh bersama Toporoso Indonesia.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <Link
              href="/JoinSerawung"
              className="ksi-btn-gold inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 text-sm"
            >
              <UserPlus className="h-5 w-5" aria-hidden="true" />
              <span>Jadi Sahabat Roso</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/Rosofunding"
              className="inline-flex items-center gap-2.5 rounded-xl border border-white/30 bg-white/15 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white/25"
            >
              <HeartHandshake className="h-5 w-5 text-ksi-gold" aria-hidden="true" />
              <span>Donasi Rosofunding</span>
            </Link>
          </div>
        </div>

        {/* Right Column: Dark Glass Quick Access & Live Visitor Stats */}
        <div className="relative mt-8 lg:mt-0 lg:col-span-5 space-y-4">
          <div className="rounded-[20px] border border-white/25 bg-white/15 p-6 backdrop-blur-xl shadow-lg">
            <h2 className="font-heading text-xs font-bold uppercase tracking-wider text-ksi-goldLight">
              Akses Cepat Layanan
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Link
                href="/JoinSerawung"
                className="group rounded-xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20"
              >
                <UserPlus className="h-5 w-5 text-ksi-gold transition-transform group-hover:scale-110" aria-hidden="true" />
                <p className="mt-2 font-heading text-sm font-bold text-white">Journey Roso</p>
                <p className="mt-0.5 text-xs text-ksi-softBlue/80">Formulir &amp; Kartu Anggota</p>
              </Link>
              <Link
                href="/Artikel"
                className="group rounded-xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20"
              >
                <BookOpen className="h-5 w-5 text-emerald-300 transition-transform group-hover:scale-110" aria-hidden="true" />
                <p className="mt-2 font-heading text-sm font-bold text-white">Kabar &amp; Blog</p>
                <p className="mt-0.5 text-xs text-ksi-softBlue/80">Tulisan &amp; Berita Komunitas</p>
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
            <p className="mt-1 text-sm text-ksi-slate dark:text-slate-300">
              Catatan perjalanan, pengumuman kegiatan, dan refleksi dari para penulis Toporoso.
            </p>
          </div>
          <Link
            href="/Artikel"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-ksi-royal hover:text-ksi-navy dark:text-ksi-gold"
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
                  <div className="relative h-44 w-full bg-ksi-horizon/20 dark:bg-ksi-deep">
                    {article.livery_url || article.foto_1_url ? (
                      <img
                        src={resolveDriveMediaUrl(article.livery_url || article.foto_1_url)}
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
                        className="hover:text-ksi-royal dark:hover:text-ksi-gold"
                      >
                        {article.judul}
                      </Link>
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm text-ksi-slate dark:text-slate-300">
                      {article.ringkasan}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100/80 px-5 py-3 text-xs text-ksi-slate dark:border-white/10 dark:text-slate-400">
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
