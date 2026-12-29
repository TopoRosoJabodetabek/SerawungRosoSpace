'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  Palette,
  Shield,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { swalToast } from '@/lib/swal';
import {
  CharacterAttributes,
  computeFortuneProfile,
  EvolutionStage,
  FortuneProfile,
  HeroArchetypeId,
  TIBO_HEROES,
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
 * dan profil Numerology Universe secara real-time.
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
        Weton: <strong className="text-ksi-navy dark:text-ksi-gold">{fortune.hero.wetonLabel}</strong> (Neptu {fortune.hero.neptu}) • Core{' '}
        <strong>{String(fortune.relic.coreNumber).padStart(2, '0')}</strong> • Surface{' '}
        <strong>{String(fortune.relic.surfaceNumber).padStart(2, '0')}</strong> — Usia otomatis terisi!
      </p>
    </div>
  );
}

/**
 * Diagram Pentagon / Radar 5 Sumbu untuk Atribut Karakter Hero.
 */
function PentagonAttributeRadar({
  attributes,
  accentHex,
}: {
  attributes: CharacterAttributes;
  accentHex: string;
}) {
  const axes: Array<{ key: keyof CharacterAttributes; label: string }> = [
    { key: 'leadership', label: 'Leadership' },
    { key: 'empathy', label: 'Empathy' },
    { key: 'creativity', label: 'Creativity' },
    { key: 'strategy', label: 'Strategy' },
    { key: 'resilience', label: 'Resilience' },
  ];

  const cx = 140;
  const cy = 128;
  const maxR = 78;

  const pointAt = (idx: number, pct: number) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / 5;
    const r = (pct / 100) * maxR;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  const rings = [25, 50, 75, 100];
  const dataPoints = axes.map((ax, i) => pointAt(i, attributes[ax.key]));
  const polygonPoints = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <svg viewBox="0 0 280 256" className="mx-auto w-full max-w-[270px]" role="img" aria-label="Diagram Pentagon Atribut Karakter">
      {/* Grid Rings */}
      {rings.map((pct) => {
        const pts = axes.map((_, i) => pointAt(i, pct));
        return (
          <polygon
            key={pct}
            points={pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
            fill="none"
            stroke="rgba(148, 163, 184, 0.28)"
            strokeWidth="1"
          />
        );
      })}

      {/* Axis Spokes */}
      {axes.map((ax, i) => {
        const outer = pointAt(i, 100);
        const labelPos = pointAt(i, 124);
        return (
          <g key={ax.key}>
            <line
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="rgba(148, 163, 184, 0.35)"
              strokeWidth="1"
            />
            <text
              x={labelPos.x}
              y={labelPos.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-current text-[9.5px] font-bold uppercase tracking-wider text-ksi-navy dark:text-slate-200"
            >
              {ax.label} ({attributes[ax.key]})
            </text>
          </g>
        );
      })}

      {/* Connected Attribute Shape */}
      <polygon
        points={polygonPoints}
        fill={accentHex}
        fillOpacity="0.28"
        stroke={accentHex}
        strokeWidth="2.4"
      />
      {dataPoints.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="4" fill="#FFB61B" stroke="#0B2746" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

function PersonaEmblemSvg({
  coreNumber,
  surfaceNumber,
  primaryHex,
  accentHex,
}: {
  coreNumber: number;
  surfaceNumber: number;
  primaryHex: string;
  accentHex: string;
}) {
  const outerVertices = Math.max(4, (coreNumber % 5) + 4);
  const innerPoints = Array.from({ length: outerVertices }, (_, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / outerVertices;
    const r = i % 2 === 0 ? 34 : 20;
    return `${(48 + r * Math.cos(angle)).toFixed(1)},${(48 + r * Math.sin(angle)).toFixed(1)}`;
  }).join(' ');

  return (
    <svg viewBox="0 0 96 96" className="h-16 w-16 shrink-0" role="img" aria-label="Simbol Persona">
      <circle cx="48" cy="48" r="44" fill={primaryHex} fillOpacity="0.16" stroke={accentHex} strokeWidth="2" />
      <circle cx="48" cy="48" r="37" fill="none" stroke="#FFB61B" strokeWidth="1" strokeDasharray="3 3" />
      <polygon points={innerPoints} fill={accentHex} fillOpacity="0.32" stroke="#FFB61B" strokeWidth="1.8" />
      <circle cx="48" cy="48" r="11" fill="#0B2746" stroke="#FFB61B" strokeWidth="1.5" />
      <text
        x="48"
        y="50"
        textAnchor="middle"
        dominantBaseline="middle"
        className="fill-amber-300 font-mono text-[10px] font-bold"
      >
        {coreNumber}•{surfaceNumber}
      </text>
    </svg>
  );
}

interface FortuneAvatarRevealProps {
  dob: string; // HH-BB-TTTT
  namaLengkap?: string;
  jenisKelamin: 'Laki-laki' | 'Perempuan' | '';
  onProfileChange?: (fortune: FortuneProfile) => void;
}

/**
 * NUMEROLOGY UNIVERSE — Dynamic Hero & Soul Relic Generator + Custom Hero Picker.
 * Tampil lengkap dalam 1 halaman sebelum Submit & Buat Kartu.
 */
export function FortuneAvatarReveal({
  dob,
  namaLengkap,
  jenisKelamin,
  onProfileChange,
}: FortuneAvatarRevealProps) {
  const parsed = parseDobParts(dob);
  const [heroView, setHeroView] = useState<'avatar' | 'poster'>('avatar');
  const [evolution, setEvolution] = useState<EvolutionStage>('AWAKENED');
  const [heroOverride, setHeroOverride] = useState<HeroArchetypeId | 'AUTO'>('AUTO');

  const fortune = useMemo(
    () =>
      computeFortuneProfile(
        parsed.day,
        parsed.month,
        parsed.year,
        jenisKelamin,
        evolution,
        heroOverride
      ),
    [parsed.day, parsed.month, parsed.year, jenisKelamin, evolution, heroOverride]
  );

  useEffect(() => {
    onProfileChange?.(fortune);
  }, [fortune, onProfileChange]);

  const corePad = String(fortune.relic.coreNumber).padStart(2, '0');
  const surfPad = String(fortune.relic.surfaceNumber).padStart(2, '0');
  const accentHex = fortune.universe.palette[2]?.hex || '#FFB61B';

  return (
    <div className="space-y-5">
      {/* HEADER: NUMEROLOGY UNIVERSE */}
      <div className="rounded-3xl border border-ksi-gold/40 bg-gradient-to-br from-ksi-deep via-ksi-navy to-ksi-ocean p-5 text-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ksi-gold/20 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-ksi-gold">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              NUMEROLOGY UNIVERSE • PERSONAL HERO PROFILE
            </span>
            <h3 className="mt-1.5 font-heading text-xl font-extrabold text-white sm:text-2xl">
              {fortune.universe.heroPersonaName}
            </h3>
            <p className="text-xs font-semibold text-ksi-gold">
              {fortune.universe.heroPersonaTitle} • {namaLengkap || 'Sahabat Roso'} ({fortune.dobFormatted})
            </p>
          </div>
          <div className="text-right text-xs text-ksi-softBlue">
            <p>Weton: <strong className="text-white">{fortune.hero.wetonLabel}</strong></p>
            <p>Neptu {fortune.hero.neptu} • Tibo {fortune.hero.tibo}</p>
          </div>
        </div>

        {/* Customizer Bar: Pilih Hero (Dynamic / Custom) + View Mode + Evolution */}
        <div className="mt-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ksi-softBlue">
              Kustomisasi Hero (Auto Weton / Pilih Sendiri):
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg bg-white/10 p-0.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => setHeroView('avatar')}
                  className={`rounded-md px-2.5 py-1 font-semibold ${
                    heroView === 'avatar' ? 'bg-ksi-gold text-ksi-deep' : 'text-white/80'
                  }`}
                >
                  Clean Avatar
                </button>
                <button
                  type="button"
                  onClick={() => setHeroView('poster')}
                  className={`rounded-md px-2.5 py-1 font-semibold ${
                    heroView === 'poster' ? 'bg-ksi-gold text-ksi-deep' : 'text-white/80'
                  }`}
                >
                  Poster
                </button>
              </div>
              <div className="inline-flex rounded-lg bg-white/10 p-0.5 text-[10px]">
                {(['DORMANT', 'AWAKENED', 'ASCENDED'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setEvolution(st)}
                    className={`rounded-md px-2 py-1 font-semibold ${
                      evolution === st ? 'bg-emerald-400 text-ksi-deep' : 'text-white/80'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setHeroOverride('AUTO')}
              className={`rounded-xl px-3 py-1.5 text-[11px] font-bold transition-all ${
                heroOverride === 'AUTO'
                  ? 'bg-ksi-gold text-ksi-deep shadow'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              Auto (Weton)
            </button>
            {TIBO_HEROES.map((h) => (
              <button
                key={h.archetype}
                type="button"
                onClick={() => setHeroOverride(h.archetype)}
                className={`rounded-xl px-3 py-1.5 text-[11px] font-bold transition-all ${
                  (heroOverride === 'AUTO'
                    ? fortune.hero.archetype === h.archetype
                    : heroOverride === h.archetype)
                    ? 'border border-ksi-gold bg-white/25 text-ksi-gold'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                {h.archetype} ({h.tibo})
              </button>
            ))}
          </div>
        </div>

        {/* HERO ILLUSTRATION (BESAR) + SOUL RELIC SIDE-BY-SIDE */}
        <div className="mt-6 grid items-center gap-6 lg:grid-cols-12">
          <div className="relative flex flex-col items-center justify-center rounded-3xl border border-white/15 bg-black/20 p-5 lg:col-span-7">
            <div
              aria-hidden="true"
              className="absolute h-64 w-64 rounded-full blur-3xl opacity-40"
              style={{ backgroundColor: accentHex }}
            />
            <div className="relative flex flex-wrap items-end justify-center gap-2 sm:gap-4">
              <motion.img
                key={`${fortune.hero.archetype}-${fortune.genderKey}-${heroView}`}
                initial={{ opacity: 0.6, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                src={heroView === 'avatar' ? fortune.hero.avatarWebp : fortune.hero.posterWebp}
                alt={`${fortune.hero.archetype} (${fortune.genderKey})`}
                className="relative z-10 h-64 w-64 object-contain drop-shadow-[0_18px_32px_rgba(0,0,0,0.5)] sm:h-80 sm:w-80"
              />
              <div className="relative z-20 flex flex-col items-center rounded-2xl border border-ksi-gold/35 bg-ksi-deep/80 p-3 backdrop-blur-md">
                <motion.img
                  key={`${fortune.relic.relicId}-${evolution}`}
                  initial={{ opacity: 0.6, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  src={fortune.relic.relicWebp}
                  alt={fortune.relic.relicName}
                  className="h-28 w-28 object-contain drop-shadow-[0_10px_22px_rgba(255,182,27,0.45)] sm:h-36 sm:w-36"
                />
                <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-ksi-gold">
                  RELIC {corePad} • {fortune.relic.relicName}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-5">
            <div className="rounded-2xl border border-ksi-gold/30 bg-white/10 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-ksi-gold">
                CORE {corePad} : {fortune.relic.archetype} — RELICS {corePad}
              </p>
              <p className="mt-0.5 font-heading text-base font-extrabold text-white">
                {fortune.relic.relicName} ({fortune.relic.formName})
              </p>
              <p className="text-xs text-ksi-softBlue">{fortune.relic.relicTitle} • Energi: {fortune.relic.energyType}</p>
            </div>

            <div className="rounded-2xl border border-emerald-400/30 bg-white/10 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                SURFACE / KARAKTER {surfPad} : {fortune.relic.surfaceCharacter} — RELICS {surfPad}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">
                {fortune.relic.surfaceModifier}
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-ksi-softBlue">
                PERSONA UTAMA
              </p>
              <p className="font-heading text-sm font-extrabold text-ksi-gold">
                {fortune.universe.heroPersonaName} ({fortune.universe.heroPersonaTitle})
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">
                {fortune.universe.personaDescription}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* PENTAGON ATTRIBUTES + SIGNATURE PALETTE + EMBLEM + ROLES */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="ksi-card p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ksi-navy dark:text-ksi-gold">
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Peta Karakter (5 Sumbu)</span>
          </div>
          <PentagonAttributeRadar attributes={fortune.universe.attributes} accentHex={accentHex} />
        </div>

        <div className="space-y-4">
          {/* Signature 5-Color Palette */}
          <div className="ksi-card p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ksi-navy dark:text-ksi-gold">
              <Palette className="h-4 w-4" aria-hidden="true" />
              <span>Signature Color Palette</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {fortune.universe.palette.map((sw) => (
                <div key={sw.role} className="text-center">
                  <div
                    className="mx-auto h-9 w-9 rounded-full border border-black/15 shadow-sm"
                    style={{ backgroundColor: sw.hex }}
                    title={`${sw.name} (${sw.hex}) — ${sw.meaning}`}
                  />
                  <p className="mt-1 truncate text-[10px] font-bold text-ksi-charcoal dark:text-white">
                    {sw.role}
                  </p>
                  <p className="font-mono text-[9px] text-ksi-slate dark:text-slate-400">{sw.hex}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Persona Symbol & Emblem + Recommended Roles */}
          <div className="ksi-card p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ksi-navy dark:text-ksi-gold">
              <Shield className="h-4 w-4" aria-hidden="true" />
              <span>Simbol Persona • {fortune.universe.symbol.name}</span>
            </div>
            <div className="flex items-center gap-3">
              <PersonaEmblemSvg
                coreNumber={fortune.relic.coreNumber}
                surfaceNumber={fortune.relic.surfaceNumber}
                primaryHex={fortune.universe.palette[0]?.hex || '#0F4C81'}
                accentHex={accentHex}
              />
              <p className="text-xs text-ksi-slate dark:text-slate-300">
                {fortune.universe.symbol.description} ({fortune.universe.symbol.structure})
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <Briefcase className="h-3.5 w-3.5 text-ksi-royal dark:text-ksi-gold" aria-hidden="true" />
              {fortune.universe.recommendedRoles.map((role) => (
                <span
                  key={role}
                  className="rounded-full bg-ksi-softBlue px-2.5 py-0.5 text-[10px] font-semibold text-ksi-navy dark:bg-white/10 dark:text-slate-200"
                >
                  {role}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* STRENGTHS & SHADOW POTENTIAL */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="ksi-card p-5 space-y-3">
          <h4 className="font-heading text-xs font-extrabold uppercase tracking-wider text-ksi-teal dark:text-emerald-300">
            Kekuatan Utama (Strengths &amp; Potential)
          </h4>
          <ul className="space-y-2.5 text-xs">
            {fortune.universe.strengths.map((s) => (
              <li key={s.name} className="rounded-xl bg-ksi-softBlue/45 p-3 dark:bg-white/5">
                <p className="font-bold text-ksi-navy dark:text-white">{s.name}</p>
                <p className="mt-0.5 text-ksi-slate dark:text-slate-300">{s.description}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="ksi-card p-5 space-y-3">
          <div className="flex items-center gap-1.5 text-amber-700 dark:text-ksi-gold">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <h4 className="font-heading text-xs font-extrabold uppercase tracking-wider">
              Shadow Potential • Tantangan Pertumbuhan
            </h4>
          </div>
          <ul className="space-y-2.5 text-xs">
            {fortune.universe.shadows.map((sh) => (
              <li key={sh.name} className="rounded-xl bg-amber-50/80 p-3 dark:bg-amber-500/10">
                <p className="font-bold text-ksi-navy dark:text-ksi-gold">{sh.name}</p>
                <p className="mt-0.5 text-ksi-slate dark:text-slate-300">
                  {sh.context} <strong>Kelola:</strong> {sh.management}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* YOUR PATH OF DEVELOPMENT */}
      <div className="ksi-soft-section border border-ksi-navy/15 p-5 space-y-2.5 dark:border-ksi-gold/25">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-ksi-navy dark:text-ksi-gold">
          <TrendingUp className="h-4 w-4" aria-hidden="true" />
          <span>Your Path of Development</span>
        </div>
        <p className="text-xs text-ksi-charcoal dark:text-slate-200">
          <strong>Arah Utama:</strong> {fortune.universe.development.primary}
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          {fortune.universe.development.actions.map((act, idx) => (
            <span
              key={idx}
              className="rounded-xl bg-white px-3 py-1.5 text-[11px] font-medium text-ksi-navy shadow-sm dark:bg-ksi-deep dark:text-slate-200"
            >
              {idx + 1}. {act}
            </span>
          ))}
        </div>
        <p className="pt-1 text-[11px] italic text-ksi-slate dark:text-ksi-gold/90">
          &ldquo;{fortune.universe.development.reminder}&rdquo;
        </p>
      </div>

      {/* AUTO-GENERATED DYNAMIC HERO PROMPT */}
      <div className="ksi-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-ksi-navy dark:text-ksi-gold">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Dynamic Hero &amp; Relic Prompt (Otomatis dari Tanggal Lahir)</span>
          </div>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(fortune.universe.dynamicPrompt);
                await swalToast('success', 'Prompt Dynamic Hero berhasil disalin!');
              } catch {
                await swalToast('info', 'Silakan salin prompt secara manual.');
              }
            }}
            className="ksi-btn-gold inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Salin Prompt</span>
          </button>
        </div>
        <pre className="whitespace-pre-wrap rounded-2xl border border-slate-200 bg-ksi-softBlue/45 p-4 font-mono text-[11px] leading-relaxed text-ksi-charcoal dark:border-white/10 dark:bg-black/30 dark:text-slate-200">
          {fortune.universe.dynamicPrompt}
        </pre>
      </div>
    </div>
  );
}
