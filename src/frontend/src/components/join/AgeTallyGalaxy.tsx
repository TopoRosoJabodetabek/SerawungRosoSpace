'use client';

import { motion } from 'framer-motion';
import { Minus, Plus, Sparkles } from 'lucide-react';

interface AgeTallyGalaxyProps {
  value: string;
  onChange: (nextAge: string) => void;
}

const MIN_AGE = 10;
const MAX_AGE = 110;

function getTimeSeriesCopy(age: number): {
  headline: string;
  dekade: string;
  windu: string;
  lustrum: string;
  hari: string;
} {
  const dekade = (age / 10).toFixed(age % 10 === 0 ? 0 : 1);
  const windu = (age / 8).toFixed(1);
  const lustrum = (age / 5).toFixed(1);
  const hari = Math.round(age * 365.25).toLocaleString('id-ID');

  let headline = `Wow, usiamu ${dekade} Dekade (${age} tahun)!`;
  if (age === 25) {
    headline = 'Wah, tepat Seperempat Abad (2,5 Dekade)! Momen spesial perjalanan hidup!';
  } else if (age === 50) {
    headline = 'Wah, usiamu tepat Setengah Abad (5 Dekade)! Penuh hikmah dan makna!';
  } else if (age === 100) {
    headline = 'Luar biasa, tepat 1 Abad (10 Dekade)! Inspirasi lintas generasi!';
  } else if (age < 17) {
    headline = `Wah, baru ${dekade} Dekade (${age} tahun) — energi muda yang siap bersinar!`;
  } else if (age < 25) {
    headline = `Wow, usiamu sudah ${dekade} Dekade! Fase emas mencari jati diri & berkarya.`;
  } else if (age < 35) {
    headline = `Wow, usiamu ${dekade} Dekade (${lustrum} Lustrum) — matang melangkah menuju puncak karya.`;
  } else if (age < 50) {
    headline = `Luar biasa, sudah ${dekade} Dekade (${windu} Windu)! Kebijaksanaan & roso makin terasa.`;
  } else if (age < 75) {
    headline = `MasyaAllah, sudah lebih dari Setengah Abad (${dekade} Dekade)! Penjaga kearifan & keteduhan.`;
  } else {
    headline = `Hebat! ${dekade} Dekade menuju 1 Abad — perjalanan luar biasa di bumi!`;
  }

  return { headline, dekade, windu, lustrum, hari };
}

/**
 * Counter Tally terpusat untuk input usia, lengkap dengan penjelas time-series
 * (Dekade, Windu, Lustrum, Hari) dan ilustrasi doodle Galaksi Bima Sakti.
 */
export function AgeTallyGalaxy({ value, onChange }: AgeTallyGalaxyProps) {
  const parsed = parseInt(value, 10);
  const hasValidAge = !Number.isNaN(parsed) && parsed > 0;
  const currentAge = hasValidAge ? parsed : 27;

  const adjustAge = (delta: number) => {
    const base = hasValidAge ? parsed : 27;
    const next = Math.min(MAX_AGE, Math.max(MIN_AGE, base + delta));
    onChange(String(next));
  };

  const info = getTimeSeriesCopy(currentAge);
  const galaxyKmBillions = (currentAge * 7.2).toFixed(1).replace('.', ',');

  return (
    <div className="flex flex-col items-center text-center space-y-6">
      {/* Tally Counter Centerpiece */}
      <div className="inline-flex items-center gap-3 rounded-3xl border border-slate-200/80 bg-white/90 p-2.5 shadow-lg shadow-ksi-navy/10 backdrop-blur-md dark:border-white/15 dark:bg-ksi-deep/80">
        <button
          type="button"
          onClick={() => adjustAge(-1)}
          disabled={hasValidAge && parsed <= MIN_AGE}
          aria-label="Kurangi usia 1 tahun"
          className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-ksi-navy to-ksi-ocean text-white shadow-md transition-all hover:scale-105 hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Minus className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="flex flex-col items-center px-3 min-w-[118px]">
          <input
            type="number"
            min={MIN_AGE}
            max={MAX_AGE}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="27"
            aria-label="Usia dalam tahun"
            className="w-24 bg-transparent text-center font-heading text-4xl font-extrabold text-ksi-navy placeholder:text-ksi-slate/45 focus:outline-none dark:text-white [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <span className="text-[11px] font-bold uppercase tracking-widest text-ksi-slate dark:text-ksi-gold">
            Tahun
          </span>
        </div>

        <button
          type="button"
          onClick={() => adjustAge(1)}
          disabled={hasValidAge && parsed >= MAX_AGE}
          aria-label="Tambah usia 1 tahun"
          className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-ksi-gold via-amber-400 to-amber-500 text-ksi-deep shadow-md shadow-ksi-gold/30 transition-all hover:scale-105 hover:brightness-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
        </button>
      </div>

      {/* Penjelas Time-Series + Doodle Galaksi Bima Sakti */}
      <motion.div
        key={currentAge}
        initial={{ opacity: 0.75, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-xl rounded-3xl border border-ksi-navy/10 bg-gradient-to-br from-ksi-softBlue/70 via-white to-ksi-ivory/80 p-5 shadow-sm dark:border-white/10 dark:from-ksi-deep/90 dark:via-ksi-navy/40 dark:to-ksi-deep/90"
      >
        {/* Headline Time-Series */}
        <p className="font-heading text-base font-extrabold text-ksi-navy dark:text-ksi-gold sm:text-lg">
          {hasValidAge
            ? info.headline
            : `Geser atau ketik usiamu — contoh: 27 tahun (${info.dekade} Dekade)`}
        </p>

        {/* Mini Time-Series Badges */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="rounded-full bg-white/90 px-3 py-1 font-semibold text-ksi-navy ring-1 ring-ksi-navy/10 dark:bg-white/10 dark:text-white dark:ring-white/15">
            {info.dekade} Dekade
          </span>
          <span className="rounded-full bg-white/90 px-3 py-1 font-semibold text-ksi-navy ring-1 ring-ksi-navy/10 dark:bg-white/10 dark:text-white dark:ring-white/15">
            {info.windu} Windu
          </span>
          <span className="rounded-full bg-white/90 px-3 py-1 font-semibold text-ksi-navy ring-1 ring-ksi-navy/10 dark:bg-white/10 dark:text-white dark:ring-white/15">
            {info.lustrum} Lustrum
          </span>
          <span className="rounded-full bg-white/90 px-3 py-1 font-semibold text-ksi-teal ring-1 ring-ksi-teal/20 dark:bg-white/10 dark:text-emerald-300 dark:ring-white/15">
            ~{info.hari} Hari
          </span>
        </div>

        {/* Doodle Galaksi Bima Sakti + Notifikasi Putaran Galaxy */}
        <div className="mt-4 flex flex-col items-center gap-4 rounded-2xl border border-dashed border-ksi-navy/20 bg-ksi-navy/[0.04] p-4 sm:flex-row sm:text-left dark:border-ksi-gold/30 dark:bg-black/25">
          {/* Hand-drawn Style Bima Sakti SVG Doodle */}
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
            <motion.svg
              viewBox="0 0 120 120"
              className="h-24 w-24"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 48, ease: 'linear' }}
              aria-hidden="true"
            >
              {/* Spiral arms doodle */}
              <path
                d="M60 60 C66 44, 88 42, 92 60 C96 80, 68 98, 44 88 C20 78, 16 42, 38 24 C60 8, 96 16, 106 46"
                fill="none"
                stroke="#0F4C81"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeDasharray="4 4"
                className="dark:stroke-sky-300"
              />
              <path
                d="M60 60 C54 76, 32 78, 28 60 C24 40, 52 22, 76 32 C100 42, 104 78, 82 96 C60 112, 24 104, 14 74"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeDasharray="3 5"
              />
              {/* Inti Galaksi / Matahari */}
              <circle cx="60" cy="60" r="8" fill="#FBBF24" stroke="#0F4C81" strokeWidth="2" />
              {/* Titik Bumi di Lengan Spiral */}
              <circle cx="92" cy="60" r="4.5" fill="#14B8A6" stroke="#FFFFFF" strokeWidth="1.5" />
              {/* Bintang-bintang kecil doodle */}
              <circle cx="24" cy="28" r="2" fill="#FBBF24" />
              <circle cx="98" cy="26" r="1.8" fill="#38BDF8" />
              <circle cx="96" cy="94" r="2.2" fill="#FBBF24" />
              <circle cx="26" cy="92" r="1.8" fill="#38BDF8" />
            </motion.svg>
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-ksi-gold/20 px-2.5 py-0.5 text-[11px] font-bold text-ksi-goldDeep dark:bg-ksi-gold/25 dark:text-ksi-gold">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Notifikasi Galaksi Bima Sakti</span>
            </div>
            <p className="text-sm font-bold text-ksi-navy dark:text-white">
              Kamu sudah muterin Matahari di Galaksi Bima Sakti sebanyak{' '}
              <span className="text-ksi-royal underline decoration-ksi-gold decoration-2 underline-offset-2 dark:text-ksi-gold">
                {currentAge}× putaran!
              </span>
            </p>
            <p className="text-xs leading-relaxed text-ksi-slate dark:text-slate-300">
              Bersama Tata Surya, kamu juga sudah menempuh perjalanan sekitar{' '}
              <strong className="text-ksi-navy dark:text-white">{galaxyKmBillions} miliar km</strong>{' '}
              mengitari pusat Galaksi Bima Sakti.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
