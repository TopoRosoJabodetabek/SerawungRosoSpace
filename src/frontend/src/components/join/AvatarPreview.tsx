'use client';

import { useEffect, useMemo, useState } from 'react';
import { createAvatar } from '@dicebear/core';
import * as avataaars from '@dicebear/avataaars';
import { motion, MotionConfig } from 'framer-motion';
import { Check, Download, Shuffle } from 'lucide-react';

interface AvatarPreviewProps {
  nickname: string;
  gender?: 'Laki-laki' | 'Perempuan' | '';
  onAvatarWebp?: (webpBase64: string) => void;
}

const TOPS_MALE = ['shortFlat', 'shortCurly', 'shortRound', 'sides', 'theCaesar'];
const TOPS_FEMALE = ['hijab', 'straight01', 'bob', 'curvy', 'bun'];
const ACCESSORIES = ['none', 'prescription02', 'round', 'sunglasses'] as const;
const MOUTHS = ['smile', 'twinkle', 'default'] as const;
const EYES = ['happy', 'wink', 'default'] as const;
const CLOTHINGS = ['blazerAndShirt', 'hoodie', 'collarAndSweater'] as const;
const SKIN_TONES = [
  { label: 'Cerah', hex: 'ffdbb4' },
  { label: 'Kuning Langsat', hex: 'edb98a' },
  { label: 'Sawo Matang', hex: 'd08b5b' },
  { label: 'Cokelat Hangat', hex: 'ae5d29' },
  { label: 'Gelap', hex: '614335' },
] as const;

export function AvatarPreview({ nickname, gender = '', onAvatarWebp }: AvatarPreviewProps) {
  const clean = nickname.trim();
  const [topIdx, setTopIdx] = useState(0);
  const [accIdx, setAccIdx] = useState(0);
  const [mouthIdx, setMouthIdx] = useState(0);
  const [clothIdx, setClothIdx] = useState(0);
  const [skinIdx, setSkinIdx] = useState(1);
  const [seedSuffix, setSeedSuffix] = useState(0);
  const [webpUrl, setWebpUrl] = useState('');

  const topList = gender === 'Perempuan' ? TOPS_FEMALE : TOPS_MALE;
  const activeTop = topList[topIdx % topList.length];
  const activeAcc = ACCESSORIES[accIdx % ACCESSORIES.length];
  const activeMouth = MOUTHS[mouthIdx % MOUTHS.length];
  const activeEye = EYES[mouthIdx % EYES.length];
  const activeCloth = CLOTHINGS[clothIdx % CLOTHINGS.length];
  const activeSkin = SKIN_TONES[skinIdx % SKIN_TONES.length];

  const svgString = useMemo(() => {
    const avatar = createAvatar(avataaars, {
      seed: `${gender || 'Netral'}-${clean || 'SahabatRoso'}-${seedSuffix}`,
      size: 256,
      backgroundColor: ['eaf1f8'],
      top: [activeTop as never],
      accessories: activeAcc === 'none' ? [] : [activeAcc as never],
      accessoriesProbability: activeAcc === 'none' ? 0 : 100,
      eyes: [activeEye as never],
      mouth: [activeMouth as never],
      clothing: [activeCloth as never],
      clothesColor: ['103c6f', '2866a6', '3f7d68'],
      skinColor: [activeSkin.hex],
    });
    return avatar.toString();
  }, [clean, gender, seedSuffix, activeTop, activeAcc, activeEye, activeMouth, activeCloth, activeSkin.hex]);

  const svgDataUri = useMemo(
    () => `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`,
    [svgString]
  );

  // Konversi SVG Avataaars ke WebP Base64 secara lokal untuk foto profil
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, 256, 256);
      const webp = canvas.toDataURL('image/webp', 0.88);
      setWebpUrl(webp);
      if (onAvatarWebp) onAvatarWebp(webp);
    };
    img.src = svgDataUri;
  }, [svgDataUri, onAvatarWebp]);

  function handleRandomize() {
    setTopIdx(Math.floor(Math.random() * topList.length));
    setAccIdx(Math.floor(Math.random() * ACCESSORIES.length));
    setMouthIdx(Math.floor(Math.random() * MOUTHS.length));
    setClothIdx(Math.floor(Math.random() * CLOTHINGS.length));
    setSeedSuffix((s) => s + 1);
  }

  function handleDownloadWebp() {
    if (!webpUrl) return;
    const link = document.createElement('a');
    link.download = `Avatar_${clean || 'SahabatRoso'}.webp`;
    link.href = webpUrl;
    link.click();
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="ksi-soft-section p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <motion.div
            key={`${activeTop}-${activeAcc}-${activeMouth}-${activeSkin.hex}-${seedSuffix}`}
            initial={{ scale: 0.88, rotate: -4 }}
            animate={{ scale: 1, rotate: 0 }}
            whileHover={{ scale: 1.06 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-2 border-ksi-gold/70 bg-ksi-softBlue shadow-md"
          >
            <img
              src={webpUrl || svgDataUri}
              alt={`Avatar ${clean || 'Sahabat Roso'}`}
              className="h-full w-full object-cover"
            />
          </motion.div>

          <div className="flex-1 min-w-[200px]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-ksi-navy dark:text-ksi-gold">
                Avatar Profil (.WebP) {gender ? `• ${gender}` : ''}
              </p>
              {webpUrl && (
                <span className="inline-flex items-center gap-1 rounded-full bg-ksi-teal/15 px-2 py-0.5 text-[10px] font-bold text-ksi-teal dark:text-emerald-300">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  Siap Disimpan
                </span>
              )}
            </div>
            <p className="mt-1 font-heading text-lg font-bold text-ksi-charcoal dark:text-white">
              {clean ? `Halo, ${clean}!` : 'Kustomisasi Avatar Profilmu'}
            </p>
            <p className="text-xs text-ksi-slate dark:text-slate-300">
              Otomatis tersimpan ke Drive sebagai foto profil `.webp` saat submit.
            </p>
          </div>
        </div>

        {/* Skin Tone Picker */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-ksi-navy dark:text-slate-300">
            Skin Tone:
          </span>
          {SKIN_TONES.map((tone, idx) => (
            <button
              key={tone.hex}
              type="button"
              title={tone.label}
              aria-label={`Pilih warna kulit ${tone.label}`}
              onClick={() => setSkinIdx(idx)}
              className={`h-6 w-6 rounded-full border-2 transition-transform ${
                skinIdx === idx
                  ? 'scale-125 border-ksi-navy ring-2 ring-ksi-gold dark:border-white'
                  : 'border-white/80 hover:scale-110'
              }`}
              style={{ backgroundColor: `#${tone.hex}` }}
            />
          ))}
        </div>

        {/* Tombol Kustomisasi Avataaars */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTopIdx((i) => i + 1)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-ksi-navy hover:bg-ksi-softBlue dark:border-white/15 dark:bg-white/10 dark:text-white"
          >
            Gaya Rambut / Hijab
          </button>
          <button
            type="button"
            onClick={() => setAccIdx((i) => i + 1)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-ksi-navy hover:bg-ksi-softBlue dark:border-white/15 dark:bg-white/10 dark:text-white"
          >
            Kacamata
          </button>
          <button
            type="button"
            onClick={() => setMouthIdx((i) => i + 1)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-ksi-navy hover:bg-ksi-softBlue dark:border-white/15 dark:bg-white/10 dark:text-white"
          >
            Ekspresi
          </button>
          <button
            type="button"
            onClick={() => setClothIdx((i) => i + 1)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-ksi-navy hover:bg-ksi-softBlue dark:border-white/15 dark:bg-white/10 dark:text-white"
          >
            Pakaian
          </button>
          <button
            type="button"
            onClick={handleRandomize}
            className="inline-flex items-center gap-1 rounded-lg bg-ksi-gold-grad px-2.5 py-1.5 text-xs font-bold text-ksi-deep shadow-sm"
          >
            <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Acak</span>
          </button>
          {webpUrl && (
            <button
              type="button"
              onClick={handleDownloadWebp}
              className="inline-flex items-center gap-1 rounded-lg border border-ksi-navy/20 bg-white px-2.5 py-1.5 text-xs font-semibold text-ksi-navy hover:bg-ksi-softBlue dark:border-white/15 dark:bg-white/10 dark:text-ksi-gold"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>.WebP</span>
            </button>
          )}
        </div>
      </div>
    </MotionConfig>
  );
}
