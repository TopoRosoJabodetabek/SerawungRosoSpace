'use client';

import { useMemo } from 'react';

interface AvatarPreviewProps {
  nickname: string;
}

const PALETTES = [
  { bg: 'bg-ksi-softBlue dark:bg-ksi-navy', skin: '#f6c8a8', hair: '#103C6F', ring: '#FFB61B' },
  { bg: 'bg-ksi-ivory dark:bg-ksi-navy', skin: '#e8b490', hair: '#0B2746', ring: '#3F7D68' },
  { bg: 'bg-ksi-softGold/60 dark:bg-ksi-navy', skin: '#f1c29b', hair: '#263548', ring: '#103C6F' },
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
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-ksi-softBlue/50 p-4 dark:border-white/15 dark:bg-white/5">
      <div
        className={`relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl ${palette.bg} border border-ksi-navy/15 transition-transform duration-300 dark:border-white/20 ${
          clean ? 'scale-105' : 'scale-100'
        }`}
      >
        <svg viewBox="0 0 100 100" className="h-16 w-16" aria-hidden="true">
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke={palette.ring}
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />
          <path d="M22 90 C22 70, 78 70, 78 90 Z" fill="#103C6F" />
          <circle cx="50" cy="46" r="21" fill={palette.skin} />
          <path d="M29 44 C29 24, 71 24, 71 44 C64 34, 36 34, 29 44 Z" fill={palette.hair} />
          <circle cx="42" cy="47" r={isSmiling ? 2.6 : 2} fill="#0B2746" />
          <circle cx="58" cy="47" r={isSmiling ? 2.6 : 2} fill="#0B2746" />
          {isSmiling ? (
            <path
              d="M41 55 Q50 63 59 55"
              fill="none"
              stroke="#0B2746"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          ) : (
            <line
              x1="44"
              y1="56"
              x2="56"
              y2="56"
              stroke="#0B2746"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}
        </svg>
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-ksi-navy dark:text-ksi-gold">
          Avatar Sahabat Roso
        </p>
        <p className="mt-1 font-heading text-lg font-bold text-ksi-charcoal dark:text-white">
          {clean ? `Halo, ${clean}!` : 'Menunggu panggilanmu...'}
        </p>
        <p className="text-xs text-ksi-slate dark:text-slate-300">
          Karakter &amp; aura otomatis menyesuaikan nama panggilanmu.
        </p>
      </div>
    </div>
  );
}
