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
    <motion.svg
      animate={{ y: [0, -3, 0] }}
      transition={{ repeat: Infinity, duration: 3.1, ease: 'easeInOut' }}
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="Tokopedia"
    >
      <path
        d="M22 18c0-5.5 4.5-10 10-10s10 4.5 10 10h9c2.2 0 4 1.8 4 4v30c0 2.2-1.8 4-4 4H13c-2.2 0-4-1.8-4-4V22c0-2.2 1.8-4 4-4h9zm5 0h10c0-2.8-2.2-5-5-5s-5 2.2-5 5z"
        fill="#03AC0E"
      />
      <circle cx="23.5" cy="36" r="7.5" fill="#FFFFFF" />
      <circle cx="40.5" cy="36" r="7.5" fill="#FFFFFF" />
      <circle cx="23.5" cy="36" r="3.6" fill="#1E293B" />
      <circle cx="40.5" cy="36" r="3.6" fill="#1E293B" />
      <path d="M29 44l3 4 3-4h-6z" fill="#FFB61B" />
    </motion.svg>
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
 * Step 7: Semi-Hero Floating Callout SVG Besar
 */
export function CalloutFloatingBanner() {
  return (
    <div className="flex justify-center py-2">
      <motion.svg
        viewBox="0 0 360 150"
        className="h-36 w-full max-w-md drop-shadow-lg sm:h-40"
        animate={{ y: [0, -8, 0] }}
        transition={{ repeat: Infinity, duration: 3.4, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="callout-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0B2746" />
            <stop offset="60%" stopColor="#0F4C81" />
            <stop offset="100%" stopColor="#1E73BE" />
          </linearGradient>
        </defs>
        <ellipse cx="180" cy="136" rx="110" ry="8" fill="rgba(15, 76, 129, 0.14)" />
        <rect x="44" y="16" width="246" height="92" rx="28" fill="url(#callout-bg)" />
        <path d="M98 108 L78 134 L128 108 Z" fill="#0F4C81" />
        <circle cx="116" cy="62" r="10" fill="#FFB61B" />
        <circle cx="167" cy="62" r="10" fill="#FFF0CC" />
        <circle cx="218" cy="62" r="10" fill="#FFB61B" />
        <motion.g
          animate={{ scale: [1, 1.18, 1], y: [0, -4, 0] }}
          transition={{ repeat: Infinity, duration: 2.2 }}
        >
          <circle cx="298" cy="34" r="22" fill="#FFF1F2" stroke="#F43F5E" strokeWidth="3" />
          <path
            d="M286 31 C286 24, 296 24, 298 31 C300 24, 310 24, 310 31 C310 40, 298 47, 298 47 C298 47, 286 40, 286 31 Z"
            fill="#F43F5E"
          />
        </motion.g>
      </motion.svg>
    </div>
  );
}

/**
 * Step 8: Semi-Hero Floating Road & Spark SVG Besar
 */
export function SpiritualRoadFloatingBanner() {
  return (
    <div className="flex justify-center py-2">
      <motion.svg
        viewBox="0 0 380 155"
        className="h-36 w-full max-w-md drop-shadow-lg sm:h-40"
        animate={{ y: [0, -8, 0] }}
        transition={{ repeat: Infinity, duration: 3.8, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <ellipse cx="190" cy="142" rx="135" ry="9" fill="rgba(15, 76, 129, 0.14)" />
        <path d="M36 132 Q140 105 178 66 T322 28" fill="none" stroke="#0B2746" strokeWidth="34" strokeLinecap="round" className="dark:stroke-sky-900" />
        <path d="M36 132 Q140 105 178 66 T322 28" fill="none" stroke="#FFB61B" strokeWidth="4" strokeDasharray="12 12" strokeLinecap="round" />
        <motion.g
          animate={{ y: [0, -10, 0], rotate: [0, 12, -12, 0] }}
          transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
        >
          <path d="M326 10 L333 28 L351 35 L333 42 L326 60 L319 42 L301 35 L319 28 Z" fill="#FFB61B" />
          <path d="M96 32 L101 44 L113 49 L101 54 L96 66 L91 54 L79 49 L91 44 Z" fill="#38BDF8" />
        </motion.g>
      </motion.svg>
    </div>
  );
}

/**
 * Step 9: Semi-Hero Floating Magnifier SVG Besar
 */
export function MagnifierFloatingBanner() {
  return (
    <div className="flex justify-center py-2">
      <motion.svg
        viewBox="0 0 320 155"
        className="h-36 w-full max-w-md drop-shadow-lg sm:h-40"
        animate={{ x: [0, 12, -10, 0], y: [0, -8, 4, 0], rotate: [0, 5, -4, 0] }}
        transition={{ repeat: Infinity, duration: 4.2, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <ellipse cx="160" cy="142" rx="95" ry="8" fill="rgba(15, 76, 129, 0.14)" />
        <circle cx="136" cy="68" r="46" fill="rgba(56, 189, 248, 0.22)" stroke="#0F4C81" strokeWidth="9" />
        <circle cx="120" cy="52" r="11" fill="rgba(255,255,255,0.72)" />
        <line x1="170" y1="102" x2="214" y2="140" stroke="#FFB61B" strokeWidth="14" strokeLinecap="round" />
        <path d="M236 26 L242 40 L256 46 L242 52 L236 66 L230 52 L216 46 L230 40 Z" fill="#FFB61B" />
      </motion.svg>
    </div>
  );
}

/**
 * Step 10: Semi-Hero Floating Scene — Hobby, Love, Buku, Magnifier, Teropong
 */
export function InterestFloatingCluster() {
  return (
    <div className="flex justify-center py-2">
      <motion.svg
        viewBox="0 0 460 150"
        className="h-36 w-full max-w-lg drop-shadow-lg sm:h-40"
        animate={{ y: [0, -7, 0] }}
        transition={{ repeat: Infinity, duration: 3.6, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <ellipse cx="230" cy="138" rx="190" ry="8" fill="rgba(15, 76, 129, 0.12)" />
        {/* Hobby */}
        <g transform="translate(22, 24)">
          <circle cx="40" cy="40" r="34" fill="#F3E8FF" stroke="#7C3AED" strokeWidth="3.5" />
          <circle cx="28" cy="30" r="6" fill="#EF4444" />
          <circle cx="48" cy="26" r="6" fill="#F59E0B" />
          <circle cx="54" cy="46" r="6" fill="#10B981" />
          <circle cx="30" cy="52" r="6" fill="#3B82F6" />
        </g>
        {/* Love */}
        <g transform="translate(108, 16)">
          <path d="M44 76 C16 58 10 36 22 23 C31 13 42 18 44 29 C46 18 57 13 66 23 C78 36 72 58 44 76 Z" fill="#F43F5E" />
        </g>
        {/* Buku */}
        <g transform="translate(194, 22)">
          <path d="M8 18 Q26 10 42 22 Q58 10 76 18 V70 Q58 62 42 74 Q26 62 8 70 Z" fill="#0F4C81" stroke="#FFB61B" strokeWidth="3.5" />
          <line x1="42" y1="22" x2="42" y2="74" stroke="#FFB61B" strokeWidth="3" />
        </g>
        {/* Magnifier */}
        <g transform="translate(286, 20)">
          <circle cx="34" cy="34" r="24" fill="#E0F2FE" stroke="#0284C7" strokeWidth="6" />
          <line x1="52" y1="52" x2="72" y2="72" stroke="#FFB61B" strokeWidth="9" strokeLinecap="round" />
        </g>
        {/* Teropong */}
        <g transform="translate(366, 24)">
          <rect x="10" y="16" width="24" height="44" rx="8" fill="#1E293B" stroke="#FFB61B" strokeWidth="3" />
          <rect x="46" y="16" width="24" height="44" rx="8" fill="#1E293B" stroke="#FFB61B" strokeWidth="3" />
          <rect x="33" y="30" width="14" height="12" fill="#FFB61B" />
        </g>
      </motion.svg>
    </div>
  );
}

/**
 * Step 11: Semi-Hero Floating Scene — Action & Schedule
 */
export function ProductivityFloatingCluster() {
  return (
    <div className="flex justify-center py-2">
      <motion.svg
        viewBox="0 0 340 150"
        className="h-36 w-full max-w-md drop-shadow-lg sm:h-40"
        animate={{ y: [0, -8, 0] }}
        transition={{ repeat: Infinity, duration: 3.4, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <ellipse cx="170" cy="138" rx="130" ry="8" fill="rgba(15, 76, 129, 0.14)" />
        {/* Action Bolt */}
        <g transform="translate(46, 18)">
          <circle cx="52" cy="52" r="46" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="3" />
          <path d="M58 18 L30 58 H50 L45 86 L74 46 H54 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
        {/* Schedule Calendar */}
        <g transform="translate(182, 18)">
          <rect x="8" y="12" width="96" height="84" rx="16" fill="#FFFFFF" stroke="#0F4C81" strokeWidth="4" />
          <rect x="8" y="12" width="96" height="24" rx="10" fill="#0F4C81" />
          <circle cx="32" cy="56" r="6" fill="#10B981" />
          <circle cx="56" cy="56" r="6" fill="#FFB61B" />
          <circle cx="80" cy="56" r="6" fill="#0F4C81" />
          <circle cx="32" cy="76" r="6" fill="#0F4C81" />
          <circle cx="56" cy="76" r="6" fill="#10B981" />
        </g>
      </motion.svg>
    </div>
  );
}

/**
 * Step 12: Semi-Hero Floating Scene — Marketplace, Desain, Toko, Item & Produk, Canvas
 */
export function UsahaFloatingCluster() {
  return (
    <div className="flex justify-center py-2">
      <motion.svg
        viewBox="0 0 460 150"
        className="h-36 w-full max-w-lg drop-shadow-lg sm:h-40"
        animate={{ y: [0, -7, 0] }}
        transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <ellipse cx="230" cy="138" rx="190" ry="8" fill="rgba(15, 76, 129, 0.12)" />
        {/* Marketplace */}
        <g transform="translate(18, 20)">
          <path d="M14 26 H68 L62 76 H20 Z" fill="#10B981" stroke="#065F46" strokeWidth="3" />
          <path d="M28 26 C28 12 54 12 54 26" fill="none" stroke="#065F46" strokeWidth="4" />
        </g>
        {/* Desain */}
        <g transform="translate(106, 20)">
          <path d="M40 8 L64 46 L48 76 H32 L16 46 Z" fill="#8B5CF6" stroke="#4C1D95" strokeWidth="3" />
          <circle cx="40" cy="40" r="6" fill="#FFF" />
        </g>
        {/* Toko */}
        <g transform="translate(192, 20)">
          <rect x="12" y="34" width="56" height="40" rx="6" fill="#E0F2FE" stroke="#0F4C81" strokeWidth="3" />
          <path d="M6 34 L16 14 H64 L74 34 Z" fill="#FFB61B" stroke="#0F4C81" strokeWidth="3" />
        </g>
        {/* Produk */}
        <g transform="translate(282, 20)">
          <polygon points="40,10 70,26 70,60 40,76 10,60 10,26" fill="#F59E0B" stroke="#92400E" strokeWidth="3" />
          <polyline points="10,26 40,42 70,26" fill="none" stroke="#92400E" strokeWidth="3" />
          <line x1="40" y1="42" x2="40" y2="76" stroke="#92400E" strokeWidth="3" />
        </g>
        {/* Canvas */}
        <g transform="translate(368, 22)">
          <rect x="8" y="12" width="64" height="52" rx="8" fill="#FFF9ED" stroke="#0F4C81" strokeWidth="3.5" />
          <circle cx="26" cy="28" r="7" fill="#FFB61B" />
          <path d="M14 56 L32 38 L46 50 L58 40 L66 56 Z" fill="#14B8A6" />
        </g>
      </motion.svg>
    </div>
  );
}
