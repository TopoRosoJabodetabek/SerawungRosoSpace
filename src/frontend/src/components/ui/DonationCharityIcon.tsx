'use client';

import { motion, MotionConfig } from 'framer-motion';

export function DonationCharityIcon() {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
        className="relative flex h-24 w-24 cursor-pointer items-center justify-center rounded-3xl bg-ksi-ocean p-3 shadow-lg shadow-ksi-navy/25"
      >
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
          {/* Floating Golden Coin / Heart */}
          <motion.g
            animate={{ y: [0, -5, 0] }}
            transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}
          >
            <circle cx="50" cy="34" r="16" fill="#FFB61B" />
            <path
              d="M50 42 C50 42 40 35.5 40 29.5 C40 26.5 42.4 24.5 45 24.5 C47 24.5 48.8 25.7 50 27.5 C51.2 25.7 53 24.5 55 24.5 C57.6 24.5 60 26.5 60 29.5 C60 35.5 50 42 50 42 Z"
              fill="#0B2746"
            />
          </motion.g>

          {/* Sparkles */}
          <motion.circle
            cx="26"
            cy="24"
            r="2.5"
            fill="#FFE08A"
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.3, 0.8] }}
            transition={{ repeat: Infinity, duration: 2, delay: 0.2 }}
          />
          <motion.circle
            cx="74"
            cy="26"
            r="2.5"
            fill="#FFE08A"
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.3, 0.8] }}
            transition={{ repeat: Infinity, duration: 2, delay: 1 }}
          />

          {/* Caring Hands */}
          <motion.path
            d="M18 68 C18 60, 32 58, 44 66 L54 66 C66 58, 82 60, 82 68 C82 76, 68 84, 50 84 C32 84, 18 76, 18 68 Z"
            fill="#EAF1F8"
            animate={{ y: [0, 1.5, 0] }}
            transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}
          />
          <path
            d="M34 72 Q50 78 66 72"
            fill="none"
            stroke="#103C6F"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>
    </MotionConfig>
  );
}
