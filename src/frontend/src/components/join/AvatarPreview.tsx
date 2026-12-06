'use client';

import { useMemo } from 'react';

interface AvatarPreviewProps {
  nickname: string;
}

const PALETTES = [
  { bg: 'from-emerald-400/30 to-sky-500/30', skin: '#f6c8a8', hair: '#1e293b', ring: '#34d399' },
  { bg: 'from-amber-400/30 to-rose-500/30', skin: '#e8b490', hair: '#334155', ring: '#fbbf24' },
  { bg: 'from-sky-400/30 to-indigo-500/30', skin: '#f1c29b', hair: '#0f172a', ring: '#38bdf8' },
  { bg: 'from-teal-400/30 to-emerald-500/30', skin: '#d89b72', hair: '#1e1b4b', ring: '#2dd4bf' },
];

export function AvatarPreview({ nickname }: AvatarPreviewProps) {
  const clean = nickname.trim();

  const palette = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < clean.length; i++) {
      hash = clean.charCodeAt(i) + ((hash << 5) - hash);
    }
    return PALETTES[Math.abs(hash) % PALETTES.length];
  }, [clean]);

  const isSmiling = clean.length >= 2;

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/5 p-4">
      <div
        className={`relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${palette.bg} border border-white/20 transition-transform duration-300 ${
          clean ? 'scale-105' : 'scale-100'
        }`}
      >
        <svg viewBox="0 0 100 100" className="h-16 w-16" aria-hidden="true">
          {/* Aura Ring */}
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke={palette.ring}
            strokeWidth="2"
            strokeDasharray="6 4"
            opacity="0.7"
          />
          {/* Shoulders */}
          <path d="M22 90 C22 70, 78 70, 78 90 Z" fill="#0f172a" opacity="0.85" />
          {/* Head */}
          <circle cx="50" cy="46" r="21" fill={palette.skin} />
          {/* Hair */}
          <path d="M29 44 C29 24, 71 24, 71 44 C64 34, 36 34, 29 44 Z" fill={palette.hair} />
          {/* Eyes */}
          <circle cx="42" cy="47" r={isSmiling ? 2.6 : 2} fill="#0f172a" />
          <circle cx="58" cy="47" r={isSmiling ? 2.6 : 2} fill="#0f172a" />
          {/* Mouth */}
          {isSmiling ? (
            <path
              d="M41 55 Q50 63 59 55"
              fill="none"
              stroke="#0f172a"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          ) : (
            <line
              x1="44"
              y1="56"
              x2="56"
              y2="56"
              stroke="#0f172a"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}
        </svg>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
          Avatar Sahabat Roso
        </p>
        <p className="mt-1 text-lg font-bold text-white">
          {clean ? `Halo, ${clean}!` : 'Menunggu panggilanmu...'}
        </p>
        <p className="text-xs text-slate-400">
          Karakter &amp; aura otomatis menyesuaikan nama panggilanmu.
        </p>
      </div>
    </div>
  );
}
