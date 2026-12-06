'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Compass,
  HeartHandshake,
  Menu,
  Monitor,
  Moon,
  ShieldCheck,
  Smartphone,
  Sun,
  X,
} from 'lucide-react';
import { useUiControls } from './UiControlsProvider';

const NAV_LINKS = [
  { href: '/', label: 'Beranda' },
  { href: '/JoinSerawung', label: 'Join Serawung' },
  { href: '/Artikel', label: 'Artikel & Blog' },
  { href: '/Rosofunding', label: 'Rosofunding' },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme, viewMode, setViewMode } = useUiControls();

  return (
    <header className="sticky top-0 z-50 border-b border-white/60 bg-white/75 backdrop-blur-xl shadow-sm shadow-ksi-navy/5 dark:border-white/10 dark:bg-ksi-deep/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Identity KSI */}
        <Link href="/" className="group flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ksi-ocean text-ksi-gold shadow-md shadow-ksi-navy/20 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <span className="block font-heading text-sm font-bold tracking-tight text-ksi-navy dark:text-white sm:text-base">
              Serawung Roso Space
            </span>
            <span className="block text-[11px] font-semibold tracking-wider text-ksi-royal dark:text-ksi-gold uppercase">
              KSI • Connect. Grow. Belong.
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        {viewMode === 'desktop' && (
          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
                    active
                      ? 'bg-ksi-ocean text-white font-semibold shadow-sm dark:bg-ksi-gold-grad dark:text-ksi-deep'
                      : 'text-ksi-charcoal hover:bg-ksi-softBlue/80 hover:text-ksi-navy dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Controls: Desktop/Mobile Switch + Light/Dark Switch + Actions */}
        <div className="flex items-center gap-2">
          <div
            className="hidden items-center rounded-xl border border-white/70 bg-ksi-softBlue/80 p-0.5 backdrop-blur-sm sm:flex dark:border-white/15 dark:bg-white/10"
            role="group"
            aria-label="Mode Tampilan"
          >
            <button
              type="button"
              onClick={() => setViewMode('desktop')}
              title="Tampilan Desktop"
              aria-pressed={viewMode === 'desktop'}
              className={`rounded-lg p-1.5 transition-all ${
                viewMode === 'desktop'
                  ? 'bg-ksi-ocean text-white shadow-sm dark:bg-ksi-gold-grad dark:text-ksi-deep'
                  : 'text-ksi-slate hover:text-ksi-navy dark:text-slate-300'
              }`}
            >
              <Monitor className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('mobile')}
              title="Tampilan Mobile-First"
              aria-pressed={viewMode === 'mobile'}
              className={`rounded-lg p-1.5 transition-all ${
                viewMode === 'mobile'
                  ? 'bg-ksi-ocean text-white shadow-sm dark:bg-ksi-gold-grad dark:text-ksi-deep'
                  : 'text-ksi-slate hover:text-ksi-navy dark:text-slate-300'
              }`}
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'light' ? 'Aktifkan Dark Mode' : 'Aktifkan Light Mode'}
            aria-label="Toggle Dark/Light Mode"
            className="rounded-xl border border-white/70 bg-white/80 p-2 text-ksi-navy shadow-sm transition-transform hover:scale-105 dark:border-white/15 dark:bg-white/10 dark:text-ksi-gold"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {viewMode === 'desktop' && (
            <div className="hidden items-center gap-2 lg:flex">
              <Link
                href="/Rosofunding"
                className="ksi-btn-gold inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs"
              >
                <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                <span>Rosofunding</span>
              </Link>
              <Link
                href="/Admin/login"
                className="inline-flex items-center gap-1.5 rounded-xl border border-ksi-navy/20 bg-white/80 px-3 py-2 text-xs font-semibold text-ksi-navy backdrop-blur-sm transition-colors hover:bg-ksi-softBlue dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
              >
                <ShieldCheck className="h-4 w-4 text-ksi-teal dark:text-ksi-gold" aria-hidden="true" />
                <span>Admin</span>
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            className={`inline-flex items-center justify-center rounded-xl border border-white/70 bg-white/80 p-2 text-ksi-navy dark:border-white/15 dark:bg-white/10 dark:text-white ${
              viewMode === 'desktop' ? 'lg:hidden' : ''
            }`}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
            <span className="sr-only">Toggle menu</span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile Primary"
          className={`border-t border-white/40 bg-white/90 px-4 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-ksi-deep/95 ${
            viewMode === 'desktop' ? 'lg:hidden' : ''
          }`}
        >
          <ul className="space-y-1">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`block rounded-xl px-3 py-2 text-sm font-medium ${
                      active
                        ? 'bg-ksi-ocean font-semibold text-white dark:bg-ksi-gold-grad dark:text-ksi-deep'
                        : 'text-ksi-charcoal hover:bg-ksi-softBlue dark:text-slate-200 dark:hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className="pt-2">
              <Link
                href="/Admin/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-ksi-softBlue/70 px-3 py-2 text-sm font-semibold text-ksi-navy dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
              >
                <ShieldCheck className="h-4 w-4 text-ksi-teal dark:text-ksi-gold" aria-hidden="true" />
                <span>Login Admin</span>
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
