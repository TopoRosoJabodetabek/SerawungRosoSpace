'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  Binoculars,
  BookOpen,
  CalendarClock,
  Frame,
  Globe,
  Heart,
  MessageSquareHeart,
  Package,
  Palette,
  PenTool,
  Route,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  Zap,
} from 'lucide-react';

export function FloatingChip({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      animate={{ y: [0, -6, 0] }}
      transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut', delay }}
      className={`inline-flex items-center gap-1.5 rounded-2xl border border-white/70 bg-white/90 px-3 py-1.5 text-xs font-bold shadow-md backdrop-blur-sm dark:border-white/15 dark:bg-ksi-deep/85 ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function GmailLogo({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#4285F4" d="M2 6v12c0 1.1.9 2 2 2h2V10.5L12 15l6-4.5V20h2c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-.5L12 9.5 4.5 4H4c-1.1 0-2 .9-2 2z" />
      <path fill="#EA4335" d="M6 10.5V20H4c-1.1 0-2-.9-2-2V6c0-.5.2-.9.5-1.3L6 7.5v3z" opacity="0.2" />
      <path fill="#34A853" d="M18 10.5V20h2c1.1 0 2-.9 2-2V6c0-.5-.2-.9-.5-1.3L18 7.5v3z" />
      <path fill="#FBBC05" d="M18 4h1.5c1.1 0 2 .9 2 2v1.5L18 10.5V4z" />
      <path fill="#EA4335" d="M12 15L2 7.5V6c0-1.1.9-2 2-2h.5L12 9.5 19.5 4H20c1.1 0 2 .9 2 2v1.5L12 15z" />
    </svg>
  );
}

export function InstagramLogo({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ig-grad" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#F58529" />
          <stop offset="50%" stopColor="#DD2A7B" />
          <stop offset="100%" stopColor="#8134AF" />
        </linearGradient>
      </defs>
      <rect width="20" height="20" x="2" y="2" rx="5" fill="url(#ig-grad)" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="#FFF" strokeWidth="1.8" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="#FFF" />
    </svg>
  );
}

export function XLogo({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function FacebookLogo({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#1877F2" />
      <path
        fill="#FFF"
        d="M13.5 19v-6.2h2.1l.3-2.4h-2.4V8.9c0-.7.2-1.2 1.2-1.2h1.3V5.5c-.2 0-1-.1-1.9-.1-1.9 0-3.2 1.1-3.2 3.3v1.7H8.8v2.4h2.1V19h2.6z"
      />
    </svg>
  );
}

export function ThreadsLogo({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M16.5 10.5c-.4-2.5-2-4-4.5-4-2.8 0-4.8 2-4.8 5.2 0 3.3 2.1 5.3 5 5.3 2.3 0 4-.9 4.9-2.4" strokeLinecap="round" />
      <path d="M16.5 11.8c0 1.8-.9 3.1-2.5 3.1-1.3 0-2.1-.8-2.1-2s.9-2 2.2-2c1.2 0 2.4.7 2.4 2.4v.8c0 1 .4 1.6 1.2 1.6 1.1 0 2.3-1.4 2.3-4.2 0-4.7-3.4-8-8-8s-8 3.6-8 8.3c0 4.8 3.5 8.2 8.2 8.2 2.2 0 4-.6 5.3-1.6" strokeLinecap="round" />
    </svg>
  );
}

export function CalloutFloatingBanner() {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <FloatingChip delay={0} className="text-ksi-navy dark:text-ksi-gold">
        <MessageSquareHeart className="h-4 w-4 text-rose-500" aria-hidden="true" />
        <span>Suara &amp; Kesanmu Berharga</span>
      </FloatingChip>
      <FloatingChip delay={0.5} className="text-ksi-teal dark:text-emerald-300">
        <Sparkles className="h-4 w-4 text-ksi-gold" aria-hidden="true" />
        <span>Bagikan Roso</span>
      </FloatingChip>
    </div>
  );
}

export function SpiritualRoadFloatingBanner() {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <FloatingChip delay={0} className="text-ksi-navy dark:text-white">
        <Route className="h-4 w-4 text-ksi-royal dark:text-sky-300" aria-hidden="true" />
        <span>Jalan Perjalanan</span>
      </FloatingChip>
      <FloatingChip delay={0.45} className="text-amber-700 dark:text-ksi-gold">
        <Sparkles className="h-4 w-4 text-ksi-gold" aria-hidden="true" />
        <span>Spark Batin</span>
      </FloatingChip>
    </div>
  );
}

export function MagnifierFloatingBanner() {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <motion.div
        animate={{ x: [0, 8, -4, 0], y: [0, -5, 2, 0], rotate: [0, 8, -6, 0] }}
        transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
        className="inline-flex items-center gap-2 rounded-2xl border border-ksi-gold/40 bg-ksi-ivory px-3.5 py-2 text-xs font-bold text-ksi-navy shadow-md dark:bg-ksi-deep dark:text-ksi-gold"
      >
        <Search className="h-4 w-4 text-ksi-royal dark:text-ksi-gold" aria-hidden="true" />
        <span>Menemukan Makna di TopoRoso</span>
      </motion.div>
    </div>
  );
}

export function InterestFloatingCluster() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <FloatingChip delay={0}><Palette className="h-3.5 w-3.5 text-purple-600" aria-hidden="true" /><span>Hobby</span></FloatingChip>
      <FloatingChip delay={0.25}><Heart className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" /><span>Love</span></FloatingChip>
      <FloatingChip delay={0.5}><BookOpen className="h-3.5 w-3.5 text-ksi-royal" aria-hidden="true" /><span>Buku</span></FloatingChip>
      <FloatingChip delay={0.75}><Search className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /><span>Riset</span></FloatingChip>
      <FloatingChip delay={1.0}><Binoculars className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" /><span>Teropong Visi</span></FloatingChip>
    </div>
  );
}

export function ProductivityFloatingCluster() {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <FloatingChip delay={0} className="text-ksi-navy dark:text-ksi-gold">
        <Zap className="h-4 w-4 text-amber-500" aria-hidden="true" />
        <span>Action Nyata</span>
      </FloatingChip>
      <FloatingChip delay={0.45} className="text-ksi-teal dark:text-emerald-300">
        <CalendarClock className="h-4 w-4 text-ksi-royal dark:text-sky-300" aria-hidden="true" />
        <span>Schedule &amp; Ritme</span>
      </FloatingChip>
    </div>
  );
}

export function UsahaFloatingCluster() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <FloatingChip delay={0}><ShoppingBag className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /><span>Marketplace</span></FloatingChip>
      <FloatingChip delay={0.25}><PenTool className="h-3.5 w-3.5 text-purple-600" aria-hidden="true" /><span>Desain</span></FloatingChip>
      <FloatingChip delay={0.5}><Store className="h-3.5 w-3.5 text-ksi-royal" aria-hidden="true" /><span>Toko</span></FloatingChip>
      <FloatingChip delay={0.75}><Package className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" /><span>Item &amp; Produk</span></FloatingChip>
      <FloatingChip delay={1.0}><Frame className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" /><span>Canvas</span></FloatingChip>
    </div>
  );
}

export function WebsiteFloatingIcon() {
  return <Globe className="h-4 w-4 text-ksi-royal dark:text-sky-300" aria-hidden="true" />;
}
