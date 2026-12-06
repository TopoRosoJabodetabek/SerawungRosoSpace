'use client';

import { useMemo } from 'react';
import { motion, MotionConfig } from 'framer-motion';

interface AvatarPreviewProps {
  nickname: string;
  gender?: 'Laki-laki' | 'Perempuan' | '';
}

const PALETTES = [
  { bg: 'bg-ksi-softBlue dark:bg-ksi-navy', skin: '#f6c8a8', hair: '#103C6F', ring: '#FFB61B' },
  { bg: 'bg-ksi-ivory dark:bg-ksi-navy', skin: '#e8b490', hair: '#0B2746', ring: '#3F7D68' },
  { bg: 'bg-ksi-softGold/60 dark:bg-ksi-navy', skin: '#f1c29b', hair: '#263548', ring: '#2866A6' },
];

export function AvatarPreview({ nickname, gender = '' }: AvatarPreviewProps) {
  const clean = nickname.trim();

  const palette = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < clean.length; i++) {
      hash = clean.charCodeAt(i) + ((hash << 5) - hash);
    }
    return PALETTES[Math.abs(hash) % PALETTES.length];
  }, [clean]);

  const isSmiling = clean.length >= 2 || Boolean(gender);
  const isFemale = gender === 'Perempuan';

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex items-center gap-4 rounded-2xl border border-white/70 bg-white/70 p-4 backdrop-blur-md shadow-sm dark:border-white/15 dark:bg-white/5">
        <motion.div
          key={`${gender}-${clean.length > 0}`}
          initial={{ scale: 0.9, rotate: -4 }}
          animate={{ scale: 1, rotate: 0 }}
          whileHover={{ scale: 1.08, rotate: [0, -4, 4, 0] }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 320, damping: 18 }}
          className={`relative flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center rounded-2xl ${palette.bg} border border-ksi-navy/15 shadow-md dark:border-white/20`}
        >
          <svg viewBox="0 0 100 100" className="h-16 w-16" aria-hidden="true">
            <motion.circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              stroke={palette.ring}
              strokeWidth="2.5"
              strokeDasharray="6 4"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 18, ease: 'linear' }}
              style={{ transformOrigin: '50px 50px' }}
            />
            {isFemale && (
              <path
                d="M24 44 C24 20, 76 20, 76 44 L78 76 C66 84, 34 84, 22 76 Z"
                fill={palette.hair}
              />
            )}
            <path d="M22 90 C22 70, 78 70, 78 90 Z" fill={isFemale ? '#2866A6' : '#103C6F'} />
            <circle cx="50" cy="46" r="21" fill={palette.skin} />
            <path d="M29 44 C29 24, 71 24, 71 44 C64 34, 36 34, 29 44 Z" fill={palette.hair} />

            {/* Blinking Eyes */}
            <motion.circle
              cx="42"
              cy="47"
              r={isSmiling ? 2.6 : 2}
              fill="#0B2746"
              animate={{ scaleY: [1, 1, 0.1, 1] }}
              transition={{ repeat: Infinity, duration: 3.6, times: [0, 0.9, 0.95, 1] }}
              style={{ transformOrigin: '42px 47px' }}
            />
            <motion.circle
              cx="58"
              cy="47"
              r={isSmiling ? 2.6 : 2}
              fill="#0B2746"
              animate={{ scaleY: [1, 1, 0.1, 1] }}
              transition={{ repeat: Infinity, duration: 3.6, times: [0, 0.9, 0.95, 1] }}
              style={{ transformOrigin: '58px 47px' }}
            />

            {isSmiling && (
              <>
                <circle cx="36" cy="53" r="3" fill="#FFB61B" opacity="0.4" />
                <circle cx="64" cy="53" r="3" fill="#FFB61B" opacity="0.4" />
              </>
            )}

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
        </motion.div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-ksi-navy dark:text-ksi-gold">
            Avatar Sahabat Roso {gender ? `• ${gender}` : ''}
          </p>
          <p className="mt-1 font-heading text-lg font-bold text-ksi-charcoal dark:text-white">
            {clean ? `Halo, ${clean}!` : 'Menunggu panggilanmu...'}
          </p>
          <p className="text-xs text-ksi-slate dark:text-slate-300">
            Pilih Laki-laki / Perempuan &amp; ketik panggilanmu untuk melihat animasi karakter.
          </p>
        </div>
      </div>
    </MotionConfig>
  );
}
