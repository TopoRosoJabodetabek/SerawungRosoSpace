'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Shield, Sparkles } from 'lucide-react';
import {
  computeFortuneProfile,
  EvolutionStage,
  FortuneProfile,
} from '@/lib/fortuneAvatars';

const MONTH_LABELS = [
  '01 • Jan',
  '02 • Feb',
  '03 • Mar',
  '04 • Apr',
  '05 • Mei',
  '06 • Jun',
  '07 • Jul',
  '08 • Agu',
  '09 • Sep',
  '10 • Okt',
  '11 • Nov',
  '12 • Des',
];

function daysInMonth(month: number, year: number): number {
  return new Date(year, month, 0).getDate();
}

export function calculateAgeFromDob(day: number, month: number, year: number): number {
  const now = new Date();
  let age = now.getFullYear() - year;
  const mDiff = now.getMonth() + 1 - month;
  if (mDiff < 0 || (mDiff === 0 && now.getDate() < day)) {
    age--;
  }
  return Math.max(10, Math.min(110, age));
}

export function parseDobParts(dob?: string): { day: number; month: number; year: number } {
  const parts = (dob || '').split('-').map((x) => parseInt(x, 10));
  return {
    day: parts.length === 3 && !Number.isNaN(parts[0]) ? parts[0] : 17,
    month: parts.length === 3 && !Number.isNaN(parts[1]) ? parts[1] : 8,
    year: parts.length === 3 && !Number.isNaN(parts[2]) ? parts[2] : 1998,
  };
}

interface SlotWheelProps {
  label: string;
  items: Array<{ value: number; display: string }>;
  selectedValue: number;
  onSelect: (val: number) => void;
}

function SlotWheel({ label, items, selectedValue, onSelect }: SlotWheelProps) {
  const currentIdx = Math.max(
    0,
    items.findIndex((item) => item.value === selectedValue)
  );
  const prevIdx = (currentIdx - 1 + items.length) % items.length;
  const nextIdx = (currentIdx + 1) % items.length;

  const step = (delta: number) => {
    const next = (currentIdx + delta + items.length) % items.length;
    onSelect(items[next].value);
  };

  return (
    <div className="flex flex-col items-center">
      <span className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-ksi-slate dark:text-ksi-gold">
        {label}
      </span>
      <div
        onWheel={(e) => {
          e.preventDefault();
          step(e.deltaY > 0 ? 1 : -1);
        }}
        className="flex w-full flex-col items-center overflow-hidden rounded-2xl border border-ksi-navy/15 bg-white/95 shadow-md dark:border-white/15 dark:bg-ksi-deep/90"
      >
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label={`Kurangi ${label}`}
          className="flex w-full items-center justify-center border-b border-slate-100 py-1.5 text-ksi-navy hover:bg-ksi-softBlue/60 dark:border-white/10 dark:text-ksi-gold dark:hover:bg-white/10"
        >
          <ChevronUp className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => step(-1)}
          className="w-full py-1.5 text-center font-mono text-xs text-ksi-slate/60 transition-colors hover:text-ksi-navy dark:text-slate-400"
        >
          {items[prevIdx].display}
        </button>

        <motion.div
          key={selectedValue}
          initial={{ y: 6, opacity: 0.6 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.16 }}
          className="w-full bg-gradient-to-r from-ksi-navy via-ksi-ocean to-ksi-navy py-2.5 text-center font-heading text-lg font-extrabold text-white shadow-inner dark:from-ksi-gold dark:via-amber-400 dark:to-ksi-gold dark:text-ksi-deep"
        >
          {items[currentIdx].display}
        </motion.div>

        <button
          type="button"
          onClick={() => step(1)}
          className="w-full py-1.5 text-center font-mono text-xs text-ksi-slate/60 transition-colors hover:text-ksi-navy dark:text-slate-400"
        >
          {items[nextIdx].display}
        </button>

        <button
          type="button"
          onClick={() => step(1)}
          aria-label={`Tambah ${label}`}
          className="flex w-full items-center justify-center border-t border-slate-100 py-1.5 text-ksi-navy hover:bg-ksi-softBlue/60 dark:border-white/10 dark:text-ksi-gold dark:hover:bg-white/10"
        >
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

interface DobSlotDialProps {
  value: string; // HH-BB-TTTT
  jenisKelamin: 'Laki-laki' | 'Perempuan' | '';
  onChange: (payload: { dob: string; age: number; fortune: FortuneProfile }) => void;
}

/**
 * Slot Dial Tanggal Lahir (HH-BB-TTTT) yang langsung menghitung Usia
 * dan profil Fortune Avatars secara real-time.
 */
export function DobSlotDial({ value, jenisKelamin, onChange }: DobSlotDialProps) {
  const parsed = parseDobParts(value);
  const [day, setDay] = useState(parsed.day);
  const [month, setMonth] = useState(parsed.month);
  const [year, setYear] = useState(parsed.year);

  const maxDay = daysInMonth(month, year);
  const clampedDay = Math.min(day, maxDay);

  const dayItems = useMemo(
    () =>
      Array.from({ length: maxDay }, (_, idx) => {
        const val = idx + 1;
        return { value: val, display: String(val).padStart(2, '0') };
      }),
    [maxDay]
  );

  const monthItems = useMemo(
    () => MONTH_LABELS.map((lbl, idx) => ({ value: idx + 1, display: lbl })),
    []
  );

  const yearItems = useMemo(
    () =>
      Array.from({ length: 77 }, (_, idx) => {
        const val = 1940 + idx;
        return { value: val, display: String(val) };
      }),
    []
  );

  const age = useMemo(
    () => calculateAgeFromDob(clampedDay, month, year),
    [clampedDay, month, year]
  );

  const fortune = useMemo(
    () => computeFortuneProfile(clampedDay, month, year, jenisKelamin, 'AWAKENED'),
    [clampedDay, month, year, jenisKelamin]
  );

  useEffect(() => {
    onChange({ dob: fortune.dobFormatted, age, fortune });
  }, [fortune, age, onChange]);

  return (
    <div className="rounded-3xl border border-ksi-navy/10 bg-ksi-softBlue/45 p-4 sm:p-5 space-y-4 dark:border-white/10 dark:bg-white/5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-ksi-navy dark:text-ksi-gold">
          Slot Dial Tanggal Lahir (HH-BB-TTTT)
        </span>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-white px-3 py-1 font-mono text-xs font-bold text-ksi-navy shadow-sm dark:bg-ksi-deep dark:text-ksi-gold">
            {fortune.dobFormatted}
          </span>
          <span className="rounded-full bg-ksi-gold/25 px-3 py-1 text-xs font-bold text-ksi-navy dark:text-ksi-gold">
            Usia: {age} Tahun
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <SlotWheel
          label="Hari (HH)"
          items={dayItems}
          selectedValue={clampedDay}
          onSelect={(v) => setDay(v)}
        />
        <SlotWheel
          label="Bulan (BB)"
          items={monthItems}
          selectedValue={month}
          onSelect={(v) => setMonth(v)}
        />
        <SlotWheel
          label="Tahun (TTTT)"
          items={yearItems}
          selectedValue={year}
          onSelect={(v) => setYear(v)}
        />
      </div>

      <p className="text-center text-xs text-ksi-slate dark:text-slate-300">
        Weton terdeteksi: <strong className="text-ksi-navy dark:text-ksi-gold">{fortune.hero.wetonLabel}</strong> (Neptu {fortune.hero.neptu}) • Usia otomatis terisi ke langkah berikutnya.
      </p>
    </div>
  );
}

interface FortuneAvatarRevealProps {
  dob: string; // HH-BB-TTTT
  jenisKelamin: 'Laki-laki' | 'Perempuan' | '';
  onEvolutionChange?: (fortune: FortuneProfile) => void;
}

/**
 * Menampilkan kartu Fortune Avatars (Hero Weton + Soul Relic Numerologi)
 * di akhir formulir tepat sebelum Submit & Buat Kartu.
 */
export function FortuneAvatarReveal({
  dob,
  jenisKelamin,
  onEvolutionChange,
}: FortuneAvatarRevealProps) {
  const parsed = parseDobParts(dob);
  const [heroView, setHeroView] = useState<'avatar' | 'poster'>('avatar');
  const [evolution, setEvolution] = useState<EvolutionStage>('AWAKENED');

  const fortune = useMemo(
    () => computeFortuneProfile(parsed.day, parsed.month, parsed.year, jenisKelamin, evolution),
    [parsed.day, parsed.month, parsed.year, jenisKelamin, evolution]
  );

  useEffect(() => {
    onEvolutionChange?.(fortune);
  }, [fortune, onEvolutionChange]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-ksi-navy dark:text-ksi-gold">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span className="text-xs font-bold uppercase tracking-widest">
            Fortune Avatars Terbuka! ({fortune.dobFormatted})
          </span>
        </div>
        <span className="text-xs font-medium text-ksi-slate dark:text-slate-300">
          Weton: <strong>{fortune.hero.wetonLabel}</strong> (Neptu {fortune.hero.neptu})
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Card 1: HERO (Weton -> Tibo Panca Jiwa) */}
        <motion.div
          key={`${fortune.hero.archetype}-${fortune.genderKey}-${heroView}`}
          initial={{ opacity: 0.7, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col justify-between rounded-3xl border border-ksi-gold/40 bg-gradient-to-br from-ksi-deep via-ksi-navy to-ksi-ocean p-5 text-white shadow-lg"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-ksi-gold/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ksi-gold">
                HERO • TIBO {fortune.hero.tibo.toUpperCase()}
              </span>
              <div className="inline-flex rounded-lg bg-white/10 p-0.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => setHeroView('avatar')}
                  className={`rounded-md px-2 py-0.5 font-semibold ${
                    heroView === 'avatar' ? 'bg-ksi-gold text-ksi-deep' : 'text-white/80'
                  }`}
                >
                  Avatar
                </button>
                <button
                  type="button"
                  onClick={() => setHeroView('poster')}
                  className={`rounded-md px-2 py-0.5 font-semibold ${
                    heroView === 'poster' ? 'bg-ksi-gold text-ksi-deep' : 'text-white/80'
                  }`}
                >
                  Poster
                </button>
              </div>
            </div>

            <div className="my-4 flex justify-center">
              <img
                src={heroView === 'avatar' ? fortune.hero.avatarWebp : fortune.hero.posterWebp}
                alt={`${fortune.hero.archetype} (${fortune.genderKey})`}
                className="h-44 w-44 object-contain drop-shadow-[0_10px_22px_rgba(255,182,27,0.35)]"
              />
            </div>

            <h3 className="font-heading text-lg font-extrabold text-ksi-gold">
              {fortune.hero.archetype} — {fortune.hero.title}
            </h3>
            <p className="text-xs font-semibold text-ksi-softBlue">
              {fortune.hero.indonesianIdentity} • {fortune.hero.visualTheme}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-200">
              {fortune.hero.personality}
            </p>
          </div>
        </motion.div>

        {/* Card 2: SOUL RELIC (Numerologi Core + Surface) */}
        <motion.div
          key={`${fortune.relic.relicId}-${fortune.genderKey}-${evolution}`}
          initial={{ opacity: 0.7, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col justify-between rounded-3xl border border-ksi-navy/15 bg-gradient-to-br from-ksi-ivory via-white to-ksi-softBlue/70 p-5 text-ksi-charcoal shadow-lg dark:border-white/15 dark:from-ksi-deep/95 dark:via-ksi-navy/60 dark:to-ksi-deep dark:text-white"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-ksi-navy px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ksi-gold">
                <Shield className="h-3 w-3" aria-hidden="true" />
                RELIC • CORE {fortune.relic.coreNumber}
              </span>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-[10px] dark:border-white/15 dark:bg-white/10">
                {(['DORMANT', 'AWAKENED', 'ASCENDED'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setEvolution(st)}
                    className={`rounded-md px-1.5 py-0.5 font-semibold ${
                      evolution === st
                        ? 'bg-ksi-ocean text-white dark:bg-ksi-gold dark:text-ksi-deep'
                        : 'text-ksi-slate dark:text-slate-300'
                    }`}
                  >
                    {st.slice(0, 4)}
                  </button>
                ))}
              </div>
            </div>

            <div className="my-4 flex justify-center">
              <img
                src={fortune.relic.relicWebp}
                alt={fortune.relic.relicName}
                className="h-44 w-44 object-contain drop-shadow-[0_10px_22px_rgba(16,60,111,0.28)]"
              />
            </div>

            <h3 className="font-heading text-lg font-extrabold text-ksi-navy dark:text-ksi-gold">
              {fortune.relic.relicName} ({fortune.relic.formName})
            </h3>
            <p className="text-xs font-semibold text-ksi-royal dark:text-sky-300">
              {fortune.relic.archetype} • {fortune.relic.relicTitle}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-ksi-slate dark:text-slate-300">
              Surface {fortune.relic.surfaceNumber} (<strong>{fortune.relic.surfaceCharacter}</strong>):{' '}
              {fortune.relic.surfaceModifier}. Energi: {fortune.relic.energyType}.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
