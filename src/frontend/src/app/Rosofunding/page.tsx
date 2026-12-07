import Link from 'next/link';
import {
  ArrowUpRight,
  Coins,
  HandHeart,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { fetchRosofundingKpi } from '@/lib/api';

export const runtime = 'edge';

const ROSOFUNDING_URL =
  process.env.NEXT_PUBLIC_ROSOFUNDING_URL ||
  'https://rosofunding.toporoso-jabodetabek-hq.workers.dev/';

function formatRupiah(num: number | undefined): string {
  return `Rp ${Number(num || 0).toLocaleString('id-ID')}`;
}

export default async function RosofundingPage() {
  const kpi = await fetchRosofundingKpi();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8 animate-fade-up">
      {/* Live KPI Cards: Transparansi Kas & Donasi */}
      <section className="ksi-card p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-4 dark:border-white/10">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ksi-softGold px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-ksi-navy dark:bg-ksi-gold/20 dark:text-ksi-gold">
              Live dari Google Sheets Rosofunding
            </span>
            <h2 className="mt-2 font-heading text-xl font-extrabold text-ksi-navy dark:text-white sm:text-2xl">
              Transparansi Kas &amp; Donasi
            </h2>
          </div>
          <a
            href={ROSOFUNDING_URL}
            target="_blank"
            rel="noreferrer"
            className="ksi-btn-gold inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs"
          >
            <span>Buka Portal Rosofunding</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {/* KPI 1: Jumlah Donasi */}
          <div className="ksi-card-hover border-ksi-royal/20 bg-ksi-softBlue/60 p-5 dark:bg-white/5">
            <div className="flex items-center gap-2 text-xs font-semibold text-ksi-navy dark:text-ksi-softBlue">
              <HeartHandshake className="h-4 w-4 text-ksi-royal dark:text-ksi-gold" aria-hidden="true" />
              <span>Jumlah Donasi</span>
            </div>
            <p className="mt-2 font-heading text-2xl font-extrabold text-ksi-navy dark:text-white sm:text-3xl">
              {kpi ? formatRupiah(kpi.totalDonasi) : 'Rp 3.233.432'}
            </p>
            <p className="mt-1 text-xs text-ksi-slate dark:text-slate-300">
              Total seluruh donasi masuk tercatat
            </p>
          </div>

          {/* KPI 2: Saldo Kas Saat Ini */}
          <div className="ksi-card-hover border-ksi-gold/40 bg-ksi-ivory p-5 dark:bg-ksi-gold/10">
            <div className="flex items-center gap-2 text-xs font-semibold text-ksi-goldDeep dark:text-ksi-gold">
              <Wallet className="h-4 w-4" aria-hidden="true" />
              <span>Saldo Kas Saat Ini</span>
            </div>
            <p className="mt-2 font-heading text-2xl font-extrabold text-ksi-navy dark:text-white sm:text-3xl">
              {kpi ? formatRupiah(kpi.saldoKas) : 'Rp 819.691'}
            </p>
            <p className="mt-1 text-xs text-ksi-slate dark:text-slate-300">
              Saldo kas aktif amanah komunitas
            </p>
          </div>

          {/* KPI 3: Jumlah Donatur */}
          <div className="ksi-card-hover border-ksi-teal/25 bg-white p-5 dark:bg-white/5">
            <div className="flex items-center gap-2 text-xs font-semibold text-ksi-teal dark:text-emerald-300">
              <Users className="h-4 w-4" aria-hidden="true" />
              <span>Jumlah Donatur</span>
            </div>
            <p className="mt-2 font-heading text-2xl font-extrabold text-ksi-navy dark:text-white sm:text-3xl">
              {kpi ? `${kpi.jumlahDonatur ?? 0} Orang` : '49 Orang'}
            </p>
            <p className="mt-1 text-xs text-ksi-slate dark:text-slate-300">
              Total partisipasi sesama warga pejalan
            </p>
          </div>
        </div>
      </section>

      {/* CTA Card Rosofunding */}
      <div className="ksi-card overflow-hidden p-8 sm:p-10">
        <div className="flex flex-col items-center text-center space-y-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-ksi-gold-grad text-ksi-deep shadow-md">
            <HeartHandshake className="h-8 w-8" aria-hidden="true" />
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-ksi-softGold px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-ksi-navy dark:bg-ksi-gold/20 dark:text-ksi-gold">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Gerakan Gotong Royong KSI
          </span>

          <h1 className="font-heading text-3xl font-extrabold text-ksi-navy dark:text-white sm:text-4xl">
            Rosofunding Toporoso
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-ksi-slate dark:text-slate-300">
            Wadah donasi dan dukungan bersama untuk menjaga nyala kegiatan sosial, literasi,
            pertemuan lintas daerah, serta ruang berkarya para Sahabat Roso di seluruh Nusantara.
          </p>

          <div className="grid w-full gap-4 pt-2 text-left sm:grid-cols-3">
            <div className="ksi-soft-section p-4">
              <Coins className="h-5 w-5 text-ksi-navy dark:text-ksi-gold" aria-hidden="true" />
              <h3 className="mt-2 font-heading text-sm font-bold text-ksi-navy dark:text-white">
                Transparan
              </h3>
              <p className="mt-1 text-xs text-ksi-slate dark:text-slate-300">
                Tercatat rapi untuk mendukung program nyata Komunitas Serawung Indonesia.
              </p>
            </div>
            <div className="ksi-soft-section p-4">
              <HandHeart className="h-5 w-5 text-ksi-teal dark:text-emerald-400" aria-hidden="true" />
              <h3 className="mt-2 font-heading text-sm font-bold text-ksi-navy dark:text-white">
                Berbasis Rasa
              </h3>
              <p className="mt-1 text-xs text-ksi-slate dark:text-slate-300">
                Setiap kontribusi membantu perjalanan dan karya sesama pejalan.
              </p>
            </div>
            <div className="ksi-soft-section p-4">
              <ShieldCheck className="h-5 w-5 text-ksi-navy dark:text-ksi-gold" aria-hidden="true" />
              <h3 className="mt-2 font-heading text-sm font-bold text-ksi-navy dark:text-white">
                Akses Langsung
              </h3>
              <p className="mt-1 text-xs text-ksi-slate dark:text-slate-300">
                Terhubung langsung dengan aplikasi resmi Rosofunding Toporoso.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <a
              href={ROSOFUNDING_URL}
              target="_blank"
              rel="noreferrer"
              className="ksi-btn-gold inline-flex items-center gap-2.5 rounded-xl px-8 py-4 text-base"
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
