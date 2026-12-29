'use client';

import { motion } from 'framer-motion';

export function GmailLogo({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <motion.img
      animate={{ y: [0, -3, 0] }}
      transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
      src="https://cdn.simpleicons.org/gmail/EA4335"
      alt="Gmail"
      className={`${className} object-contain`}
    />
  );
}

export function InstagramLogo({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <motion.img
      animate={{ y: [0, -3, 0] }}
      transition={{ repeat: Infinity, duration: 3.1, ease: 'easeInOut' }}
      src="https://cdn.simpleicons.org/instagram/E4405F"
      alt="Instagram"
      className={`${className} object-contain`}
    />
  );
}

export function XLogo({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <motion.img
      animate={{ y: [0, -3, 0] }}
      transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut', delay: 0.2 }}
      src="https://cdn.simpleicons.org/x/0F172A"
      alt="X"
      className={`${className} object-contain dark:invert`}
    />
  );
}

export function FacebookLogo({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <motion.img
      animate={{ y: [0, -3, 0] }}
      transition={{ repeat: Infinity, duration: 3.3, ease: 'easeInOut', delay: 0.4 }}
      src="https://cdn.simpleicons.org/facebook/1877F2"
      alt="Facebook"
      className={`${className} object-contain`}
    />
  );
}

export function ThreadsLogo({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <motion.img
      animate={{ y: [0, -3, 0] }}
      transition={{ repeat: Infinity, duration: 3.4, ease: 'easeInOut', delay: 0.6 }}
      src="https://cdn.simpleicons.org/threads/0F172A"
      alt="Threads"
      className={`${className} object-contain dark:invert`}
    />
  );
}

export function WebsiteFloatingIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <motion.img
      animate={{ y: [0, -3, 0], rotate: [0, 8, -8, 0] }}
      transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
      src="https://cdn.simpleicons.org/googlechrome/4285F4"
      alt="Website"
      className={`${className} object-contain`}
    />
  );
}

export function TokopediaLogo({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <motion.img
      animate={{ y: [0, -3, 0] }}
      transition={{ repeat: Infinity, duration: 3.1, ease: 'easeInOut' }}
      src="https://cdn.simpleicons.org/tokopedia/03AC0E"
      alt="Tokopedia"
      className={`${className} object-contain`}
    />
  );
}

export function ShopeeLogo({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <motion.img
      animate={{ y: [0, -3, 0] }}
      transition={{ repeat: Infinity, duration: 3.3, ease: 'easeInOut', delay: 0.3 }}
      src="https://cdn.simpleicons.org/shopee/EE4D2D"
      alt="Shopee"
      className={`${className} object-contain`}
    />
  );
}

/**
 * Step 7: Gambar Callout SVG Besar Animatif
 */
export function CalloutFloatingBanner() {
  return (
    <div className="flex justify-center py-1">
      <motion.svg
        viewBox="0 0 260 115"
        className="h-28 w-auto drop-shadow-md"
        animate={{ y: [0, -7, 0] }}
        transition={{ repeat: Infinity, duration: 3.4, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="callout-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0F4C81" />
            <stop offset="100%" stopColor="#1E73BE" />
          </linearGradient>
        </defs>
        <rect x="28" y="14" width="186" height="68" rx="22" fill="url(#callout-bg)" />
        <path d="M72 82 L58 102 L94 82 Z" fill="#0F4C81" />
        <circle cx="82" cy="48" r="7" fill="#FFB61B" />
        <circle cx="121" cy="48" r="7" fill="#FFF0CC" />
        <circle cx="160" cy="48" r="7" fill="#FFB61B" />
        <motion.g
          animate={{ scale: [1, 1.18, 1] }}
          transition={{ repeat: Infinity, duration: 2.2 }}
        >
          <path
            d="M214 26 C214 19, 224 19, 226 26 C228 19, 238 19, 238 26 C238 35, 226 42, 226 42 C226 42, 214 35, 214 26 Z"
            fill="#F43F5E"
          />
        </motion.g>
      </motion.svg>
    </div>
  );
}

/**
 * Step 8: Gambar Road & Floating Spark SVG Besar
 */
export function SpiritualRoadFloatingBanner() {
  return (
    <div className="flex justify-center py-1">
      <motion.svg
        viewBox="0 0 280 120"
        className="h-28 w-auto drop-shadow-md"
        animate={{ y: [0, -6, 0] }}
        transition={{ repeat: Infinity, duration: 3.8, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <path d="M30 108 Q110 85 135 55 T230 22" fill="none" stroke="#0B2746" strokeWidth="26" strokeLinecap="round" className="dark:stroke-sky-900" />
        <path d="M30 108 Q110 85 135 55 T230 22" fill="none" stroke="#FFB61B" strokeWidth="3" strokeDasharray="10 10" strokeLinecap="round" />
        <motion.g
          animate={{ y: [0, -8, 0], rotate: [0, 12, -12, 0] }}
          transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
        >
          <path d="M235 10 L240 24 L254 29 L240 34 L235 48 L230 34 L216 29 L230 24 Z" fill="#FFB61B" />
          <path d="M76 26 L79 34 L87 37 L79 40 L76 48 L73 40 L65 37 L73 34 Z" fill="#38BDF8" />
        </motion.g>
      </motion.svg>
    </div>
  );
}

/**
 * Step 9: Animasi Magnifier SVG Besar
 */
export function MagnifierFloatingBanner() {
  return (
    <div className="flex justify-center py-1">
      <motion.svg
        viewBox="0 0 220 120"
        className="h-28 w-auto drop-shadow-md"
        animate={{ x: [0, 10, -8, 0], y: [0, -7, 3, 0], rotate: [0, 6, -5, 0] }}
        transition={{ repeat: Infinity, duration: 4.2, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <circle cx="96" cy="54" r="34" fill="rgba(56, 189, 248, 0.18)" stroke="#0F4C81" strokeWidth="7" />
        <circle cx="85" cy="43" r="8" fill="rgba(255,255,255,0.65)" />
        <line x1="121" y1="79" x2="152" y2="108" stroke="#FFB61B" strokeWidth="11" strokeLinecap="round" />
        <path d="M168 24 L172 34 L182 38 L172 42 L168 52 L164 42 L154 38 L164 34 Z" fill="#FFB61B" />
      </motion.svg>
    </div>
  );
}

/**
 * Step 10: SVG Besar Floating — Hobby, Love, Buku, Magnifier, Teropong
 */
export function InterestFloatingCluster() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 py-1">
      {/* Hobby (Palette) */}
      <motion.svg viewBox="0 0 64 64" className="h-16 w-16 drop-shadow" animate={{ y: [0, -7, 0] }} transition={{ repeat: Infinity, duration: 3, delay: 0 }} aria-hidden="true">
        <circle cx="32" cy="32" r="24" fill="#F3E8FF" stroke="#7C3AED" strokeWidth="2.5" />
        <circle cx="24" cy="24" r="4" fill="#EF4444" />
        <circle cx="38" cy="22" r="4" fill="#F59E0B" />
        <circle cx="42" cy="36" r="4" fill="#10B981" />
        <circle cx="25" cy="40" r="4" fill="#3B82F6" />
      </motion.svg>
      {/* Love */}
      <motion.svg viewBox="0 0 64 64" className="h-16 w-16 drop-shadow" animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3.2, delay: 0.3 }} aria-hidden="true">
        <path d="M32 52 C14 40 10 26 17 18 C23 12 31 15 32 22 C33 15 41 12 47 18 C54 26 50 40 32 52 Z" fill="#F43F5E" />
      </motion.svg>
      {/* Buku */}
      <motion.svg viewBox="0 0 64 64" className="h-16 w-16 drop-shadow" animate={{ y: [0, -7, 0] }} transition={{ repeat: Infinity, duration: 3.4, delay: 0.6 }} aria-hidden="true">
        <path d="M10 16 Q22 12 32 20 Q42 12 54 16 V48 Q42 44 32 52 Q22 44 10 48 Z" fill="#0F4C81" stroke="#FFB61B" strokeWidth="2.5" />
        <line x1="32" y1="20" x2="32" y2="52" stroke="#FFB61B" strokeWidth="2" />
      </motion.svg>
      {/* Magnifier */}
      <motion.svg viewBox="0 0 64 64" className="h-16 w-16 drop-shadow" animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3.1, delay: 0.9 }} aria-hidden="true">
        <circle cx="28" cy="28" r="15" fill="#E0F2FE" stroke="#0284C7" strokeWidth="4" />
        <line x1="39" y1="39" x2="52" y2="52" stroke="#FFB61B" strokeWidth="6" strokeLinecap="round" />
      </motion.svg>
      {/* Teropong */}
      <motion.svg viewBox="0 0 64 64" className="h-16 w-16 drop-shadow" animate={{ y: [0, -7, 0] }} transition={{ repeat: Infinity, duration: 3.5, delay: 1.2 }} aria-hidden="true">
        <rect x="12" y="20" width="16" height="26" rx="6" fill="#1E293B" stroke="#FFB61B" strokeWidth="2" />
        <rect x="36" y="20" width="16" height="26" rx="6" fill="#1E293B" stroke="#FFB61B" strokeWidth="2" />
        <rect x="27" y="28" width="10" height="8" fill="#FFB61B" />
      </motion.svg>
    </div>
  );
}

/**
 * Step 11: SVG Besar Floating — Action & Schedule
 */
export function ProductivityFloatingCluster() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6 py-1">
      {/* Action (Rocket/Bolt) */}
      <motion.svg viewBox="0 0 80 80" className="h-20 w-20 drop-shadow-md" animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3 }} aria-hidden="true">
        <circle cx="40" cy="40" r="34" fill="#FEF3C7" />
        <path d="M44 14 L24 44 H39 L35 66 L56 36 H41 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="2" strokeLinejoin="round" />
      </motion.svg>
      {/* Schedule (Calendar) */}
      <motion.svg viewBox="0 0 80 80" className="h-20 w-20 drop-shadow-md" animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3.4, delay: 0.4 }} aria-hidden="true">
        <rect x="12" y="18" width="56" height="48" rx="12" fill="#FFFFFF" stroke="#0F4C81" strokeWidth="3" />
        <rect x="12" y="18" width="56" height="16" rx="8" fill="#0F4C81" />
        <circle cx="28" cy="46" r="4" fill="#10B981" />
        <circle cx="42" cy="46" r="4" fill="#FFB61B" />
        <circle cx="56" cy="46" r="4" fill="#0F4C81" />
        <circle cx="28" cy="56" r="4" fill="#0F4C81" />
        <circle cx="42" cy="56" r="4" fill="#10B981" />
      </motion.svg>
    </div>
  );
}

/**
 * Step 12: SVG Besar Floating — Marketplace, Desain, Toko, Item & Produk, Canvas
 */
export function UsahaFloatingCluster() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 py-1">
      {/* Marketplace Bag */}
      <motion.svg viewBox="0 0 64 64" className="h-16 w-16 drop-shadow" animate={{ y: [0, -7, 0] }} transition={{ repeat: Infinity, duration: 3 }} aria-hidden="true">
        <path d="M14 22 H50 L46 54 H18 Z" fill="#10B981" stroke="#065F46" strokeWidth="2.5" />
        <path d="M24 22 C24 13 40 13 40 22" fill="none" stroke="#065F46" strokeWidth="3" />
      </motion.svg>
      {/* Desain Pen */}
      <motion.svg viewBox="0 0 64 64" className="h-16 w-16 drop-shadow" animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3.2, delay: 0.25 }} aria-hidden="true">
        <path d="M32 10 L48 34 L38 52 H26 L16 34 Z" fill="#8B5CF6" stroke="#4C1D95" strokeWidth="2.5" />
        <circle cx="32" cy="30" r="4" fill="#FFF" />
      </motion.svg>
      {/* Toko */}
      <motion.svg viewBox="0 0 64 64" className="h-16 w-16 drop-shadow" animate={{ y: [0, -7, 0] }} transition={{ repeat: Infinity, duration: 3.4, delay: 0.5 }} aria-hidden="true">
        <rect x="14" y="28" width="36" height="24" rx="4" fill="#E0F2FE" stroke="#0F4C81" strokeWidth="2.5" />
        <path d="M10 28 L16 14 H48 L54 28 Z" fill="#FFB61B" stroke="#0F4C81" strokeWidth="2.5" />
      </motion.svg>
      {/* Produk Box */}
      <motion.svg viewBox="0 0 64 64" className="h-16 w-16 drop-shadow" animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3.1, delay: 0.75 }} aria-hidden="true">
        <polygon points="32,12 52,22 52,44 32,54 12,44 12,22" fill="#F59E0B" stroke="#92400E" strokeWidth="2.5" />
        <polyline points="12,22 32,32 52,22" fill="none" stroke="#92400E" strokeWidth="2.5" />
        <line x1="32" y1="32" x2="32" y2="54" stroke="#92400E" strokeWidth="2.5" />
      </motion.svg>
      {/* Canvas */}
      <motion.svg viewBox="0 0 64 64" className="h-16 w-16 drop-shadow" animate={{ y: [0, -7, 0] }} transition={{ repeat: Infinity, duration: 3.5, delay: 1 }} aria-hidden="true">
        <rect x="12" y="14" width="40" height="32" rx="4" fill="#FFF9ED" stroke="#0F4C81" strokeWidth="3" />
        <circle cx="24" cy="26" r="5" fill="#FFB61B" />
        <path d="M16 42 L28 30 L38 38 L46 32 L50 42 Z" fill="#14B8A6" />
      </motion.svg>
    </div>
  );
}
