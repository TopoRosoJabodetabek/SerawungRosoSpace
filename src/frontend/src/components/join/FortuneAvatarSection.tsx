'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Briefcase,
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Palette,
  Shield,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  CharacterAttributes,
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
          initial={{ y: 12, scale: 0.9, opacity: 0.45 }}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 380, damping: 20 }}
          className="w-full bg-gradient-to-r from-[#FFB61B] via-[#FFD447] to-[#FFB61B] py-3 text-center font-heading text-lg font-extrabold text-ksi-deep shadow-[0_0_20px_rgba(255,182,27,0.65)]"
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

function AstrologicalClock24h({
  hour,
  minute,
  shiftedToNextDay,
}: {
  hour: number;
  minute: number;
  shiftedToNextDay: boolean;
}) {
  const cx = 90;
  const cy = 90;
  const rOuter = 74;
  const rInner = 46;

  // 00:00 di bawah (90°), 06:00 di kiri (180°), 12:00 di atas (270°), 18:00 di kanan (0°)
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const angleForTime = (h: number, m = 0) => ((h + m / 60) / 24) * 360 + 90;

  const pt = (radius: number, deg: number) => ({
    x: cx + radius * Math.cos(toRad(deg)),
    y: cy + radius * Math.sin(toRad(deg)),
  });

  // Sektor 16:00 -> 24:00 (00:00) = 330° -> 90° (sweep 120°)
  const s1 = pt(rOuter, 330);
  const s2 = pt(rOuter, 90);
  const s3 = pt(rInner, 90);
  const s4 = pt(rInner, 330);
  const gantiHariPath = `M ${s1.x.toFixed(1)} ${s1.y.toFixed(1)} A ${rOuter} ${rOuter} 0 0 1 ${s2.x.toFixed(1)} ${s2.y.toFixed(1)} L ${s3.x.toFixed(1)} ${s3.y.toFixed(1)} A ${rInner} ${rInner} 0 0 0 ${s4.x.toFixed(1)} ${s4.y.toFixed(1)} Z`;

  // Sektor Siang 06:00 -> 16:00 = 180° -> 330° (sweep 150°)
  const d1 = pt(rOuter, 180);
  const d2 = pt(rOuter, 330);
  const d3 = pt(rInner, 330);
  const d4 = pt(rInner, 180);
  const siangPath = `M ${d1.x.toFixed(1)} ${d1.y.toFixed(1)} A ${rOuter} ${rOuter} 0 0 1 ${d2.x.toFixed(1)} ${d2.y.toFixed(1)} L ${d3.x.toFixed(1)} ${d3.y.toFixed(1)} A ${rInner} ${rInner} 0 0 0 ${d4.x.toFixed(1)} ${d4.y.toFixed(1)} Z`;

  const handDeg = angleForTime(hour, minute);
  const handTip = pt(63, handDeg);
  const ticks = [0, 4, 6, 8, 12, 16, 18, 20];

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 180 180"
        className="h-36 w-36 sm:h-40 sm:w-40 drop-shadow-md"
        role="img"
        aria-label={`Jam Analog Astrologi ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`}
      >
        {/* Outer Celestial Ring */}
        <circle cx={cx} cy={cy} r={rOuter + 6} fill="#0B2746" stroke="#FFB61B" strokeOpacity="0.45" strokeWidth="1.5" />
        <circle cx={cx} cy={cy} r={rOuter} fill="#0F2D52" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />

        {/* Sektor Siang (06:00 - 16:00) */}
        <path d={siangPath} fill="rgba(56, 189, 248, 0.16)" />

        {/* Block Sektor Ganti Hari (16:00 ke atas -> 00:00) */}
        <path
          d={gantiHariPath}
          fill={shiftedToNextDay ? 'rgba(245, 158, 11, 0.42)' : 'rgba(168, 85, 247, 0.30)'}
          stroke={shiftedToNextDay ? '#FFB61B' : '#C084FC'}
          strokeWidth="1.5"
        />

        {/* Inner Mandala */}
        <circle cx={cx} cy={cy} r={rInner} fill="#081C34" stroke="rgba(255,182,27,0.35)" strokeWidth="1" />
        <circle cx={cx} cy={cy} r={34} fill="none" stroke="rgba(255,255,255,0.12)" strokeDasharray="2 3" />

        {/* Horizon Line (06:00 - 18:00) */}
        <line x1={cx - rInner} y1={cy} x2={cx + rInner} y2={cy} stroke="rgba(255,182,27,0.28)" strokeWidth="1" strokeDasharray="3 3" />

        {/* Matahari (12:00 - Atas) */}
        <g transform={`translate(${cx}, ${cy - 23})`}>
          <circle cx="0" cy="0" r="7" fill="#FFB61B" />
          <circle cx="0" cy="0" r="10.5" fill="none" stroke="#FDE68A" strokeWidth="1.2" strokeDasharray="2 2" />
        </g>

        {/* Bulan Sabit (00:00 - Bawah) */}
        <g transform={`translate(${cx}, ${cy + 23})`}>
          <path d="M -3 -6 A 6.5 6.5 0 1 0 5 4 A 5 5 0 1 1 -3 -6 Z" fill="#E2E8F0" />
        </g>

        {/* Label Jam 24H */}
        {ticks.map((t) => {
          const p = pt(rOuter - 10, angleForTime(t));
          const isCutoff = t === 16;
          return (
            <text
              key={t}
              x={p.x}
              y={p.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className={`font-mono text-[8.5px] font-bold ${
                isCutoff ? 'fill-amber-300' : 'fill-slate-200'
              }`}
            >
              {String(t).padStart(2, '0')}
            </text>
          );
        })}

        {/* Garis Batas Tegas Jam 16:00 */}
        {(() => {
          const b1 = pt(rInner - 2, 330);
          const b2 = pt(rOuter + 2, 330);
          return <line x1={b1.x} y1={b1.y} x2={b2.x} y2={b2.y} stroke="#FFB61B" strokeWidth="2" />;
        })()}

        {/* Jarum Jam Astrologi */}
        <line
          x1={cx}
          y1={cy}
          x2={handTip.x}
          y2={handTip.y}
          stroke={shiftedToNextDay ? '#FFB61B' : '#38BDF8'}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle
          cx={handTip.x}
          cy={handTip.y}
          r="4"
          fill={shiftedToNextDay ? '#FFB61B' : '#38BDF8'}
          stroke="#081C34"
          strokeWidth="1.5"
        />
        <circle cx={cx} cy={cy} r="5" fill="#FFB61B" stroke="#081C34" strokeWidth="1.5" />

        {/* Digital Readout di Tengah */}
        <text
          x={cx}
          y={cy + 1.5}
          textAnchor="middle"
          dominantBaseline="middle"
          className="fill-white font-mono text-[8px] font-extrabold"
        >
          {String(hour).padStart(2, '0')}:{String(minute).padStart(2, '0')}
        </text>
      </svg>
      <div className="mt-1 flex items-center gap-2 text-[10px] font-semibold">
        <span className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-300">
          <span className="h-2 w-2 rounded-full bg-sky-400" />
          06–16 Siang
        </span>
        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          16:00+ Ganti Hari
        </span>
      </div>
    </div>
  );
}

interface DobSlotDialProps {
  value: string; // HH-BB-TTTT
  birthTime?: string; // HH:MM (24 jam)
  jenisKelamin: 'Laki-laki' | 'Perempuan' | '';
  onChange: (payload: { dob: string; birthTime: string; age: number; fortune: FortuneProfile }) => void;
}

/**
 * Slot Dial Tanggal Lahir (HH-BB-TTTT) + Jam Kelahiran 24 Jam
 * yang langsung menghitung Usia, pergeseran hari Jawa (>16:00),
 * dan profil Numerology Universe secara real-time.
 */
export function DobSlotDial({ value, birthTime = '08:00', jenisKelamin, onChange }: DobSlotDialProps) {
  const parsed = parseDobParts(value);
  const [day, setDay] = useState(parsed.day);
  const [month, setMonth] = useState(parsed.month);
  const [year, setYear] = useState(parsed.year);
  const [timeStr, setTimeStr] = useState(birthTime || '08:00');
  const dateInputRef = useRef<HTMLInputElement>(null);

  const [hourVal, minuteVal] = (timeStr || '08:00').split(':').map((n) => parseInt(n, 10));
  const safeHour = Number.isNaN(hourVal) ? 8 : Math.max(0, Math.min(23, hourVal));
  const safeMinute = Number.isNaN(minuteVal) ? 0 : Math.max(0, Math.min(59, minuteVal));

  const maxDay = daysInMonth(month, year);
  const clampedDay = Math.min(day, maxDay);
  const isoDateValue = `${year}-${String(month).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;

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
    () => computeFortuneProfile(clampedDay, month, year, jenisKelamin, 'AWAKENED', 'AUTO', timeStr),
    [clampedDay, month, year, jenisKelamin, timeStr]
  );

  useEffect(() => {
    onChange({ dob: fortune.dobFormatted, birthTime: timeStr, age, fortune });
  }, [fortune, timeStr, age, onChange]);

  return (
    <div className="rounded-3xl border border-ksi-navy/10 bg-ksi-softBlue/45 p-4 sm:p-5 space-y-4 dark:border-white/10 dark:bg-white/5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-ksi-navy dark:text-ksi-gold">
          Slot Dial Tanggal Lahir (HH-BB-TTTT)
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <input
              ref={dateInputRef}
              type="date"
              min="1940-01-01"
              max="2016-12-31"
              value={isoDateValue}
              onChange={(e) => {
                const parts = e.target.value.split('-').map(Number);
                if (parts.length === 3 && !parts.some(Number.isNaN)) {
                  setYear(parts[0]);
                  setMonth(parts[1]);
                  setDay(parts[2]);
                }
              }}
              aria-label="Pilih Tanggal Lahir dari Kalender"
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => {
                const el = dateInputRef.current;
                if (!el) return;
                if (typeof el.showPicker === 'function') {
                  el.showPicker();
                } else {
                  el.click();
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-ksi-navy/20 bg-white px-3 py-1 text-xs font-bold text-ksi-navy shadow-sm transition-transform hover:scale-105 dark:border-white/20 dark:bg-ksi-deep dark:text-ksi-gold"
            >
              <Calendar className="h-3.5 w-3.5 text-ksi-royal dark:text-ksi-gold" aria-hidden="true" />
              <span>Pilih Kalender</span>
            </button>
          </div>
          <span className="rounded-full bg-white px-3 py-1 font-mono text-xs font-bold text-ksi-navy shadow-sm dark:bg-ksi-deep dark:text-ksi-gold">
            {fortune.dobFormatted}
          </span>
          <motion.span
            key={age}
            initial={{ scale: 0.85 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 16 }}
            className="rounded-full bg-ksi-gold/25 px-3 py-1 text-xs font-bold text-ksi-navy dark:text-ksi-gold"
          >
            Usia: {age} Tahun
          </motion.span>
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

      {/* Jam Kelahiran (Format 24 Jam + Preview Jam Analog Astrologi) */}
      <div className="rounded-2xl border border-ksi-navy/15 bg-white/85 p-3.5 dark:border-white/15 dark:bg-ksi-deep/75">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex-1 space-y-2.5 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 text-xs font-bold text-ksi-navy dark:text-ksi-gold">
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>Jam Kelahiran (24 Jam)</span>
            </div>
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <select
                aria-label="Jam Lahir (00-23)"
                value={safeHour}
                onChange={(e) => {
                  const hh = String(Number(e.target.value)).padStart(2, '0');
                  const mm = String(safeMinute).padStart(2, '0');
                  setTimeStr(`${hh}:${mm}`);
                }}
                className="rounded-xl border border-ksi-navy/20 bg-white px-2.5 py-1.5 font-mono text-sm font-bold text-ksi-navy dark:border-white/20 dark:bg-ksi-deep dark:text-white"
              >
                {Array.from({ length: 24 }, (_, h) => (
                  <option key={h} value={h}>
                    {String(h).padStart(2, '0')}
                  </option>
                ))}
              </select>
              <span className="font-mono text-sm font-extrabold text-ksi-navy dark:text-ksi-gold">:</span>
              <select
                aria-label="Menit Lahir (00-59)"
                value={safeMinute}
                onChange={(e) => {
                  const hh = String(safeHour).padStart(2, '0');
                  const mm = String(Number(e.target.value)).padStart(2, '0');
                  setTimeStr(`${hh}:${mm}`);
                }}
                className="rounded-xl border border-ksi-navy/20 bg-white px-2.5 py-1.5 font-mono text-sm font-bold text-ksi-navy dark:border-white/20 dark:bg-ksi-deep dark:text-white"
              >
                {Array.from({ length: 60 }, (_, m) => (
                  <option key={m} value={m}>
                    {String(m).padStart(2, '0')}
                  </option>
                ))}
              </select>
              <span className="rounded-lg bg-ksi-softBlue px-2 py-1 font-mono text-[11px] font-bold text-ksi-navy dark:bg-white/10 dark:text-slate-200">
                WIB
              </span>
            </div>
            {fortune.shiftedToNextDay ? (
              <p className="rounded-xl bg-amber-100/90 px-3 py-1.5 text-[11px] font-semibold text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
                Lewat jam 16:00 (4 sore) → Hari lahir Jawa otomatis bergeser +1 hari ke{' '}
                <strong>{fortune.effectiveDobFormatted}</strong> ({fortune.hero.wetonLabel}).
              </p>
            ) : (
              <p className="text-[11px] text-ksi-slate dark:text-slate-400">
                Aturan Jawa: jika lahir di zona blok 16:00 ke atas, perhitungan hari/weton otomatis bergeser ke hari berikutnya.
              </p>
            )}
          </div>

          <AstrologicalClock24h
            hour={safeHour}
            minute={safeMinute}
            shiftedToNextDay={fortune.shiftedToNextDay}
          />
        </div>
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
  birthTime?: string; // HH:MM (24 jam)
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
  birthTime = '08:00',
  namaLengkap,
  jenisKelamin,
  onProfileChange,
}: FortuneAvatarRevealProps) {
  const parsed = parseDobParts(dob);
  const [heroView, setHeroView] = useState<'avatar' | 'poster'>('avatar');
  const [evolution, setEvolution] = useState<EvolutionStage>('AWAKENED');
  const [mobileDetailTab, setMobileDetailTab] = useState<'pentagon' | 'swot' | 'traits' | 'path'>('pentagon');

  const fortune = useMemo(
    () =>
      computeFortuneProfile(
        parsed.day,
        parsed.month,
        parsed.year,
        jenisKelamin,
        evolution,
        'AUTO',
        birthTime
      ),
    [parsed.day, parsed.month, parsed.year, jenisKelamin, evolution, birthTime]
  );

  useEffect(() => {
    onProfileChange?.(fortune);
  }, [fortune, onProfileChange]);

  const corePad = String(fortune.relic.coreNumber).padStart(2, '0');
  const surfPad = String(fortune.relic.surfaceNumber).padStart(2, '0');
  const accentHex = fortune.universe.palette[2]?.hex || '#FFB61B';
  const [btHour, btMinute] = (birthTime || '08:00').split(':').map((n) => parseInt(n, 10));
  const safeBtHour = Number.isNaN(btHour) ? 8 : Math.max(0, Math.min(23, btHour));
  const safeBtMinute = Number.isNaN(btMinute) ? 0 : Math.max(0, Math.min(59, btMinute));

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* HEADER: NUMEROLOGY UNIVERSE */}
      <div className="rounded-2xl sm:rounded-3xl border border-ksi-gold/40 bg-gradient-to-br from-ksi-deep via-ksi-navy to-ksi-ocean p-3.5 sm:p-5 text-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
          <div className="flex-1 min-w-[220px]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ksi-gold/20 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-ksi-gold">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              NUMEROLOGY UNIVERSE • PERSONAL HERO PROFILE
            </span>
            <h3 className="mt-1.5 font-heading text-xl font-extrabold text-white sm:text-2xl">
              {fortune.universe.heroPersonaName}
            </h3>
            <p className="text-xs font-semibold text-ksi-gold">
              {fortune.universe.heroPersonaTitle} • {namaLengkap || 'Sahabat Roso'} ({fortune.dobFormatted} • {birthTime} WIB)
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-ksi-softBlue">
              <span>Weton: <strong className="text-white">{fortune.hero.wetonLabel}</strong></span>
              <span>• Neptu {fortune.hero.neptu} • Tibo {fortune.hero.tibo}</span>
              {fortune.shiftedToNextDay && (
                <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-200">
                  16:00+ → Hari Efektif {fortune.effectiveDobFormatted}
                </span>
              )}
            </div>
          </div>
          <AstrologicalClock24h
            hour={safeBtHour}
            minute={safeBtMinute}
            shiftedToNextDay={fortune.shiftedToNextDay}
          />
        </div>

        {/* Info Hero Otomatis + Toggle View & Evolution */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-ksi-gold/30 bg-ksi-deep/75 px-3 py-1.5 text-[11px] font-bold text-ksi-gold">
            <span>HERO: {fortune.hero.archetype} — {fortune.hero.title} (Tibo {fortune.hero.tibo})</span>
            <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] text-white">
              {jenisKelamin || 'Laki-laki'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg bg-ksi-deep/75 p-0.5 text-[10px]">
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
            <div className="inline-flex rounded-lg bg-ksi-deep/75 p-0.5 text-[10px]">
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

        {/* HERO ILLUSTRATION (BESAR) + SOUL RELIC SIDE-BY-SIDE */}
        <div className="mt-4 sm:mt-6 grid items-center gap-4 sm:gap-6 lg:grid-cols-12">
          <div className="relative flex flex-col items-center justify-center rounded-2xl sm:rounded-3xl border border-white/15 bg-black/20 p-3.5 sm:p-5 lg:col-span-7">
            <div
              aria-hidden="true"
              className="absolute h-48 w-48 sm:h-64 sm:w-64 rounded-full blur-3xl opacity-40"
              style={{ backgroundColor: accentHex }}
            />
            <div className="relative flex flex-wrap items-end justify-center gap-2 sm:gap-4">
              <motion.img
                key={`${fortune.hero.archetype}-${fortune.genderKey}-${heroView}`}
                initial={{ opacity: 0.6, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                src={heroView === 'avatar' ? fortune.hero.avatarWebp : fortune.hero.posterWebp}
                alt={`${fortune.hero.archetype} (${fortune.genderKey})`}
                className="relative z-10 h-48 w-48 object-contain drop-shadow-[0_18px_32px_rgba(0,0,0,0.5)] sm:h-72 sm:w-72"
              />
              <div className="relative z-20 flex flex-col items-center rounded-2xl border border-ksi-gold/35 bg-ksi-deep/80 p-2.5 sm:p-3 backdrop-blur-md">
                <motion.img
                  key={`${fortune.relic.relicId}-${evolution}`}
                  initial={{ opacity: 0.6, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  src={fortune.relic.relicWebp}
                  alt={fortune.relic.relicName}
                  className="h-24 w-24 object-contain drop-shadow-[0_10px_22px_rgba(255,182,27,0.45)] sm:h-32 sm:w-32"
                />
                <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-ksi-gold">
                  RELIC {corePad} • {fortune.relic.relicName}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-5">
            <div className="rounded-2xl border border-ksi-gold/30 bg-ksi-deep/75 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-ksi-gold">
                CORE {corePad} : {fortune.relic.archetype} — RELICS {corePad}
              </p>
              <p className="mt-0.5 font-heading text-base font-extrabold text-white">
                {fortune.relic.relicName} ({fortune.relic.formName})
              </p>
              <p className="text-xs text-ksi-softBlue">{fortune.relic.relicTitle} • Energi: {fortune.relic.energyType}</p>
            </div>

            <div className="rounded-2xl border border-emerald-400/30 bg-ksi-deep/75 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                SURFACE / KARAKTER {surfPad} : {fortune.relic.surfaceCharacter} — RELICS {surfPad}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">
                {fortune.relic.surfaceModifier}
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-ksi-deep/75 p-4">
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

      {/* MOBILE ANTI-SCROLLISH TAB SWITCHER (< md) */}
      <div className="grid grid-cols-4 gap-1 rounded-2xl border border-ksi-navy/15 bg-ksi-softBlue/60 p-1 md:hidden dark:border-white/15 dark:bg-white/5">
        {[
          { id: 'pentagon' as const, label: 'Pentagon' },
          { id: 'swot' as const, label: 'SWOT' },
          { id: 'traits' as const, label: 'Kekuatan' },
          { id: 'path' as const, label: 'Arah' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMobileDetailTab(tab.id)}
            className={`min-h-[40px] rounded-xl px-1.5 py-1.5 text-[11px] font-bold transition ${
              mobileDetailTab === tab.id
                ? 'bg-gradient-to-r from-[#0B2746] to-[#114A82] text-white shadow-sm dark:from-[#FFB61B] dark:to-[#FFD447] dark:text-ksi-deep'
                : 'text-ksi-navy/80 hover:bg-white/60 dark:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* PENTAGON ATTRIBUTES + SIGNATURE PALETTE + EMBLEM + ROLES */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className={`ksi-card p-4 sm:p-5 space-y-2 ${mobileDetailTab === 'pentagon' ? 'block' : 'hidden md:block'}`}>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ksi-navy dark:text-ksi-gold">
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Peta Karakter (5 Sumbu)</span>
          </div>
          <PentagonAttributeRadar attributes={fortune.universe.attributes} accentHex={accentHex} />
        </div>

        <div className="space-y-4">
          {/* Signature 5-Color Palette */}
          <div className={`ksi-card p-4 space-y-3 ${mobileDetailTab === 'pentagon' ? 'block' : 'hidden md:block'}`}>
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
          <div className={`ksi-card p-4 space-y-2.5 ${mobileDetailTab === 'path' ? 'block' : 'hidden md:block'}`}>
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

      {/* GRAFIK SWOT (STRENGTHS, WEAKNESSES, OPPORTUNITIES, THREATS) */}
      <div className={`ksi-card p-4 sm:p-5 space-y-4 ${mobileDetailTab === 'swot' ? 'block' : 'hidden md:block'}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ksi-navy dark:text-ksi-gold">
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
            <span>Grafik &amp; Matriks SWOT Persona</span>
          </div>
          <span className="rounded-full bg-ksi-softBlue px-2.5 py-0.5 text-[10px] font-bold text-ksi-navy dark:bg-white/10 dark:text-slate-200">
            Core {corePad} × Surface {surfPad}
          </span>
        </div>

        {/* Visual Bar Chart SWOT */}
        <div className="space-y-2.5 rounded-2xl bg-slate-50/80 p-3.5 dark:bg-white/5">
          {fortune.universe.swot.map((q) => {
            const barGrad =
              q.code === 'S'
                ? 'from-emerald-500 to-teal-400'
                : q.code === 'W'
                  ? 'from-amber-500 to-yellow-400'
                  : q.code === 'O'
                    ? 'from-sky-600 to-cyan-400'
                    : 'from-rose-500 to-orange-400';
            return (
              <div key={q.code} className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-ksi-navy dark:text-slate-100">
                    [{q.code}] {q.label}
                  </span>
                  <span className="font-mono text-ksi-navy dark:text-ksi-gold">{q.score}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${q.score}%` }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className={`h-full rounded-full bg-gradient-to-r ${barGrad}`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* 2x2 Matrix Detail */}
        <div className="grid gap-3 sm:grid-cols-2">
          {fortune.universe.swot.map((q) => {
            const cardStyle =
              q.code === 'S'
                ? 'border-emerald-300/60 bg-emerald-50/60 dark:border-emerald-400/25 dark:bg-emerald-500/10'
                : q.code === 'W'
                  ? 'border-amber-300/60 bg-amber-50/70 dark:border-amber-400/25 dark:bg-amber-500/10'
                  : q.code === 'O'
                    ? 'border-sky-300/60 bg-sky-50/70 dark:border-sky-400/25 dark:bg-sky-500/10'
                    : 'border-rose-300/60 bg-rose-50/70 dark:border-rose-400/25 dark:bg-rose-500/10';
            return (
              <div key={q.code} className={`rounded-2xl border p-3 text-xs ${cardStyle}`}>
                <p className="font-heading font-extrabold text-ksi-navy dark:text-white">
                  {q.code} — {q.label}
                </p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] text-ksi-slate dark:text-slate-200">
                  {q.points.map((pt, idx) => (
                    <li key={idx}>{pt}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      {/* STRENGTHS & SHADOW POTENTIAL */}
      <div className={`grid gap-4 md:grid-cols-2 ${mobileDetailTab === 'traits' ? 'grid' : 'hidden md:grid'}`}>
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
      <div className={`ksi-soft-section border border-ksi-navy/15 p-4 sm:p-5 space-y-2.5 dark:border-ksi-gold/25 ${mobileDetailTab === 'path' ? 'block' : 'hidden md:block'}`}>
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
    </div>
  );
}
