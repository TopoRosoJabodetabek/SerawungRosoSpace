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

const TOPS_MALE = [
  'shortFlat',
  'shortCurly',
  'shortRound',
  'sides',
  'theCaesar',
  'longButNotTooLong', // Gondrong Rapi
  'shaggy', // Gondrong Shaggy
  'dreads', // Gondrong Gimbal
  'curly', // Gondrong Ikal
];
const TOPS_MALE_GONDRONG = ['longButNotTooLong', 'shaggy', 'dreads', 'curly'];
const TOPS_FEMALE = ['hijab', 'straight01', 'bob', 'curvy', 'bun'];
const HEADWEARS = [
  { id: 'none', label: 'Tanpa Headwear' },
  { id: 'topi', label: 'Topi' },
  { id: 'peci', label: 'Peci' },
  { id: 'udeng', label: 'Udeng' },
  { id: 'sorban', label: 'Sorban' },
  { id: 'budha', label: 'Model Budha' },
] as const;
type HeadwearId = (typeof HEADWEARS)[number]['id'];

function getHeadwearOverlaySvg(headwear: HeadwearId): string {
  // Avataaars memakai viewBox="0 0 280 280" dengan pusat kepala di x=140 dan garis dahi di y=66..70
  switch (headwear) {
    case 'topi':
      return `<g id="hw-topi"><path d="M80 70 C80 26, 200 26, 200 70 Z" fill="#0F4C81" stroke="#0B2746" stroke-width="3"/><path d="M74 68 Q140 58 218 74 Q190 84 140 76 Q92 72 74 68 Z" fill="#FFB61B" stroke="#0B2746" stroke-width="2.5"/><circle cx="140" cy="34" r="4.5" fill="#FFB61B"/></g>`;
    case 'peci':
      return `<g id="hw-peci"><path d="M82 70 L86 30 Q140 20 194 30 L198 70 Q140 62 82 70 Z" fill="#18181B" stroke="#09090B" stroke-width="2.5"/><path d="M84 63 Q140 55 196 63" fill="none" stroke="#FFB61B" stroke-width="2.2" stroke-dasharray="4 3"/></g>`;
    case 'udeng':
      return `<g id="hw-udeng"><path d="M78 72 Q140 56 202 72 L197 46 Q140 34 83 46 Z" fill="#B45309" stroke="#78350F" stroke-width="2.5"/><path d="M81 61 Q140 48 199 61" fill="none" stroke="#FDE68A" stroke-width="2.2" stroke-dasharray="5 3"/><path d="M124 42 L140 22 L156 42 L140 52 Z" fill="#D97706" stroke="#78350F" stroke-width="2"/></g>`;
    case 'sorban':
      return `<g id="hw-sorban"><ellipse cx="140" cy="46" rx="64" ry="28" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2.5"/><path d="M80 54 Q140 36 200 54" fill="none" stroke="#94A3B8" stroke-width="2.5"/><path d="M84 40 Q140 58 196 40" fill="none" stroke="#CBD5E1" stroke-width="2.5"/><circle cx="140" cy="42" r="7" fill="#FFB61B" stroke="#0B2746" stroke-width="1.8"/></g>`;
    case 'budha':
      return `<g id="hw-budha"><path d="M84 68 C84 32, 196 32, 196 68 Q140 60 84 68 Z" fill="#1E293B" stroke="#0F172A" stroke-width="2"/><ellipse cx="140" cy="28" rx="22" ry="15" fill="#1E293B" stroke="#0F172A" stroke-width="2"/><circle cx="122" cy="39" r="7.5" fill="#334155"/><circle cx="140" cy="37" r="7.5" fill="#334155"/><circle cx="158" cy="39" r="7.5" fill="#334155"/><circle cx="131" cy="26" r="6.5" fill="#334155"/><circle cx="149" cy="26" r="6.5" fill="#334155"/><circle cx="140" cy="76" r="3.2" fill="#FFB61B"/></g>`;
    default:
      return '';
  }
}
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
  const [headwearIdx, setHeadwearIdx] = useState(0);
  const [accIdx, setAccIdx] = useState(0);
  const [mouthIdx, setMouthIdx] = useState(0);
  const [clothIdx, setClothIdx] = useState(0);
  const [skinIdx, setSkinIdx] = useState(1);
  const [seedSuffix, setSeedSuffix] = useState(0);
  const [webpUrl, setWebpUrl] = useState('');

  const topList = gender === 'Perempuan' ? TOPS_FEMALE : TOPS_MALE;
  const activeTop = topList[topIdx % topList.length];
  const activeHeadwear = HEADWEARS[headwearIdx % HEADWEARS.length];
  const activeAcc = ACCESSORIES[accIdx % ACCESSORIES.length];
  const activeMouth = MOUTHS[mouthIdx % MOUTHS.length];
  const activeEye = EYES[mouthIdx % EYES.length];
  const activeCloth = CLOTHINGS[clothIdx % CLOTHINGS.length];
  const activeSkin = SKIN_TONES[skinIdx % SKIN_TONES.length];
  const isMaleGondrong = gender !== 'Perempuan' && TOPS_MALE_GONDRONG.includes(activeTop);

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
    const rawSvg = avatar.toString();
    const overlay = getHeadwearOverlaySvg(activeHeadwear.id);
    return overlay ? rawSvg.replace('</svg>', `${overlay}</svg>`) : rawSvg;
  }, [clean, gender, seedSuffix, activeTop, activeHeadwear.id, activeAcc, activeEye, activeMouth, activeCloth, activeSkin.hex]);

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
            key={`${activeTop}-${activeHeadwear.id}-${activeAcc}-${activeMouth}-${activeSkin.hex}-${seedSuffix}`}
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
          {gender !== 'Perempuan' && (
            <button
              type="button"
              onClick={() => {
                const firstGondrongIdx = TOPS_MALE.indexOf(TOPS_MALE_GONDRONG[0]);
                if (!isMaleGondrong) {
                  setTopIdx(firstGondrongIdx);
                } else {
                  const curPos = TOPS_MALE_GONDRONG.indexOf(activeTop);
                  const nextHair = TOPS_MALE_GONDRONG[(curPos + 1) % TOPS_MALE_GONDRONG.length];
                  setTopIdx(TOPS_MALE.indexOf(nextHair));
                }
              }}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                isMaleGondrong
                  ? 'border-ksi-gold bg-ksi-gold/20 text-ksi-navy dark:text-ksi-gold'
                  : 'border-slate-200 bg-white text-ksi-navy hover:bg-ksi-softBlue dark:border-white/15 dark:bg-white/10 dark:text-white'
              }`}
            >
              {isMaleGondrong ? 'Mode Gondrong ✓' : 'Mode Gondrong'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setHeadwearIdx((i) => i + 1)}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
              activeHeadwear.id !== 'none'
                ? 'border-ksi-gold bg-ksi-gold/20 text-ksi-navy dark:text-ksi-gold'
                : 'border-slate-200 bg-white text-ksi-navy hover:bg-ksi-softBlue dark:border-white/15 dark:bg-white/10 dark:text-white'
            }`}
          >
            Headwear: {activeHeadwear.label}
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
