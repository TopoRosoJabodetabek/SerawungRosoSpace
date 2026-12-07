'use client';

import { motion, MotionConfig } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface AvatarPreviewProps {
  nickname: string;
  gender?: 'Laki-laki' | 'Perempuan' | '';
}

export function AvatarPreview({ nickname, gender = '' }: AvatarPreviewProps) {
  const clean = nickname.trim();
  const baseSeed = clean || (gender === 'Perempuan' ? 'SerawungPutri' : 'SerawungPutra');
  const seed = `${gender || 'Netral'}-${baseSeed}`;

  // Menggunakan DiceBear Adventurer (gaya ilustrasi karakter ekspresif ala Framer)
  const avatarUrl = `https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(
    seed
  )}&backgroundColor=eaf1f8,fff0cc,ffe08a&radius=20`;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex items-center gap-4 rounded-2xl border border-white/70 bg-white/80 p-4 backdrop-blur-md shadow-sm dark:border-white/15 dark:bg-white/5">
        <motion.div
          key={seed}
          initial={{ scale: 0.85, rotate: -6, opacity: 0.6 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          whileHover={{ scale: 1.08, rotate: [0, -4, 4, 0] }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 320, damping: 16 }}
          className="relative h-24 w-24 shrink-0 cursor-pointer overflow-hidden rounded-2xl border-2 border-ksi-gold/70 bg-ksi-softBlue shadow-md shadow-ksi-navy/10"
        >
          <img
            src={avatarUrl}
            alt={`Avatar ${clean || 'Sahabat Roso'}`}
            className="h-full w-full object-cover"
          />
          <motion.span
            animate={{ scale: [1, 1.25, 1], opacity: [0.7, 1, 0.7] }}
            transition={{ repeat: Infinity, duration: 2.4 }}
            className="absolute bottom-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-ksi-ocean text-ksi-gold shadow"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          </motion.span>
        </motion.div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-ksi-navy dark:text-ksi-gold">
            Avatar Sahabat Roso {gender ? `• ${gender}` : ''}
          </p>
          <p className="mt-1 font-heading text-lg font-bold text-ksi-charcoal dark:text-white">
            {clean ? `Halo, ${clean}!` : 'Menunggu panggilanmu...'}
          </p>
          <p className="text-xs text-ksi-slate dark:text-slate-300">
            Karakter ilustratif otomatis berubah ekspresi &amp; gaya sesuai panggilanmu.
          </p>
        </div>
      </div>
    </MotionConfig>
  );
}
