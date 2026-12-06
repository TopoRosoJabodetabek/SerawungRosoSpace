import Link from 'next/link';
import { ArrowUpRight, Coins, HandHeart, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react';

const ROSOFUNDING_URL =
  process.env.NEXT_PUBLIC_ROSOFUNDING_URL || 'https://rosofunding.serawungrosospace.dev';

export default function RosofundingPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="glass-panel overflow-hidden rounded-3xl p-8 sm:p-12">
        <div className="flex flex-col items-center text-center space-y-5">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-amber-400/35 bg-gradient-to-br from-amber-400/25 to-emerald-400/20 text-amber-300 shadow-lg shadow-amber-500/15">
            <HeartHandshake className="h-10 w-10" aria-hidden="true" />
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-200">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Gerakan Gotong Royong Komunitas
          </span>

          <h1 className="text-3xl font-extrabold text-white sm:text-5xl">
            Rosofunding Toporoso
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-slate-300">
            Wadah donasi dan dukungan bersama untuk menjaga nyala kegiatan sosial, literasi,
            pertemuan lintas daerah, serta ruang berkarya para Sahabat Roso di seluruh Nusantara.
          </p>

          <div className="grid w-full gap-4 pt-4 text-left sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <Coins className="h-5 w-5 text-amber-300" aria-hidden="true" />
              <h2 className="mt-2 text-sm font-bold text-white">Transparan</h2>
              <p className="mt-1 text-xs text-slate-400">
                Tercatat rapi untuk mendukung program nyata komunitas Serawung.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <HandHeart className="h-5 w-5 text-emerald-300" aria-hidden="true" />
              <h2 className="mt-2 text-sm font-bold text-white">Berbasis Rasa</h2>
              <p className="mt-1 text-xs text-slate-400">
                Setiap kontribusi membantu perjalanan dan karya sesama pejalan.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <ShieldCheck className="h-5 w-5 text-sky-300" aria-hidden="true" />
              <h2 className="mt-2 text-sm font-bold text-white">Akses Langsung</h2>
              <p className="mt-1 text-xs text-slate-400">
                Terhubung langsung dengan aplikasi resmi Rosofunding Toporoso.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-6">
            <a
              href={ROSOFUNDING_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-300 to-emerald-400 px-8 py-4 text-base font-extrabold text-slate-950 shadow-xl shadow-amber-500/20 transition-transform hover:scale-[1.02]"
            >
              <HeartHandshake className="h-5 w-5" aria-hidden="true" />
              <span>Menuju App Rosofunding</span>
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </a>

            <Link
              href="/JoinSerawung"
              className="rounded-2xl border border-white/15 bg-white/5 px-6 py-4 text-sm font-semibold text-slate-200 hover:bg-white/10"
            >
              Atau Gabung Sahabat Roso
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
