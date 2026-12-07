import Link from 'next/link';
import { ArrowUpRight, Coins, HandHeart, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react';

const ROSOFUNDING_URL =
  process.env.NEXT_PUBLIC_ROSOFUNDING_URL ||
  'https://rosofunding.toporoso-jabodetabek-hq.workers.dev/';

export default function RosofundingPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="ksi-card overflow-hidden p-8 sm:p-12">
        <div className="flex flex-col items-center text-center space-y-5">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-ksi-softGold text-ksi-navy shadow-sm dark:bg-ksi-gold/20 dark:text-ksi-gold">
            <HeartHandshake className="h-10 w-10" aria-hidden="true" />
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-ksi-softGold px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-ksi-navy dark:bg-ksi-gold/20 dark:text-ksi-gold">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Gerakan Gotong Royong KSI
          </span>

          <h1 className="font-heading text-3xl font-extrabold text-ksi-navy dark:text-white sm:text-5xl">
            Rosofunding Toporoso
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-ksi-slate dark:text-slate-300">
            Wadah donasi dan dukungan bersama untuk menjaga nyala kegiatan sosial, literasi,
            pertemuan lintas daerah, serta ruang berkarya para Sahabat Roso di seluruh Nusantara.
          </p>

          <div className="grid w-full gap-4 pt-4 text-left sm:grid-cols-3">
            <div className="ksi-soft-section p-4">
              <Coins className="h-5 w-5 text-ksi-navy dark:text-ksi-gold" aria-hidden="true" />
              <h2 className="mt-2 font-heading text-sm font-bold text-ksi-navy dark:text-white">
                Transparan
              </h2>
              <p className="mt-1 text-xs text-ksi-slate dark:text-slate-300">
                Tercatat rapi untuk mendukung program nyata Komunitas Serawung Indonesia.
              </p>
            </div>
            <div className="ksi-soft-section p-4">
              <HandHeart className="h-5 w-5 text-ksi-teal dark:text-emerald-400" aria-hidden="true" />
              <h2 className="mt-2 font-heading text-sm font-bold text-ksi-navy dark:text-white">
                Berbasis Rasa
              </h2>
              <p className="mt-1 text-xs text-ksi-slate dark:text-slate-300">
                Setiap kontribusi membantu perjalanan dan karya sesama pejalan.
              </p>
            </div>
            <div className="ksi-soft-section p-4">
              <ShieldCheck className="h-5 w-5 text-ksi-navy dark:text-ksi-gold" aria-hidden="true" />
              <h2 className="mt-2 font-heading text-sm font-bold text-ksi-navy dark:text-white">
                Akses Langsung
              </h2>
              <p className="mt-1 text-xs text-ksi-slate dark:text-slate-300">
                Terhubung langsung dengan aplikasi resmi Rosofunding Toporoso.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-6">
            <a
              href={ROSOFUNDING_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2.5 rounded-xl bg-ksi-gold px-8 py-4 text-base font-extrabold text-ksi-deep shadow-sm transition-opacity hover:opacity-95"
            >
              <HeartHandshake className="h-5 w-5" aria-hidden="true" />
              <span>Menuju App Rosofunding</span>
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </a>

            <Link
              href="/JoinSerawung"
              className="rounded-xl border border-ksi-navy/20 bg-white px-6 py-4 text-sm font-semibold text-ksi-navy hover:bg-ksi-softBlue dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              Atau Gabung Sahabat Roso
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
