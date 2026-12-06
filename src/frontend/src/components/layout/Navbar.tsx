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
    <header className="sticky top-0 z-50 border-b border-slate-200/90 bg-white/95 backdrop-blur-md dark:border-white/10 dark:bg-ksi-deep/95">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Identity KSI */}
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ksi-navy text-ksi-gold shadow-sm">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <span className="block font-heading text-sm font-bold tracking-tight text-ksi-navy dark:text-white sm:text-base">
              Serawung Roso Space
            </span>
            <span className="block text-[11px] font-semibold tracking-wider text-ksi-slate dark:text-ksi-gold/90 uppercase">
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
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-ksi-softBlue font-semibold text-ksi-navy dark:bg-white/15 dark:text-white'
                      : 'text-ksi-charcoal hover:bg-slate-100 hover:text-ksi-navy dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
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
          {/* Tombol Desktop / Mobile-First Preview */}
          <div
            className="hidden items-center rounded-xl border border-slate-200 bg-ksi-softBlue/60 p-0.5 sm:flex dark:border-white/15 dark:bg-white/5"
            role="group"
            aria-label="Mode Tampilan"
          >
            <button
              type="button"
              onClick={() => setViewMode('desktop')}
              title="Tampilan Desktop"
              aria-pressed={viewMode === 'desktop'}
              className={`rounded-lg p-1.5 transition-colors ${
                viewMode === 'desktop'
                  ? 'bg-ksi-navy text-white shadow-sm dark:bg-ksi-gold dark:text-ksi-deep'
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
              className={`rounded-lg p-1.5 transition-colors ${
                viewMode === 'mobile'
                  ? 'bg-ksi-navy text-white shadow-sm dark:bg-ksi-gold dark:text-ksi-deep'
                  : 'text-ksi-slate hover:text-ksi-navy dark:text-slate-300'
              }`}
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Tombol Light / Dark Mode */}
          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'light' ? 'Aktifkan Dark Mode' : 'Aktifkan Light Mode'}
            aria-label="Toggle Dark/Light Mode"
            className="rounded-xl border border-slate-200 bg-white p-2 text-ksi-navy transition-colors hover:bg-ksi-softBlue dark:border-white/15 dark:bg-white/5 dark:text-ksi-gold dark:hover:bg-white/10"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {/* Desktop CTA Buttons */}
          {viewMode === 'desktop' && (
            <div className="hidden items-center gap-2 lg:flex">
              <Link
                href="/Rosofunding"
                className="inline-flex items-center gap-1.5 rounded-xl bg-ksi-gold px-3.5 py-2 text-xs font-bold text-ksi-deep shadow-sm transition-opacity hover:opacity-90"
              >
                <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                <span>Rosofunding</span>
              </Link>
              <Link
                href="/Admin/login"
                className="inline-flex items-center gap-1.5 rounded-xl border border-ksi-navy/20 bg-white px-3 py-2 text-xs font-semibold text-ksi-navy transition-colors hover:bg-ksi-softBlue dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                <ShieldCheck className="h-4 w-4 text-ksi-teal dark:text-ksi-gold" aria-hidden="true" />
                <span>Admin</span>
              </Link>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            className={`inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-ksi-navy dark:border-white/15 dark:bg-white/5 dark:text-white ${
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

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile Primary"
          className={`border-t border-slate-200 bg-white px-4 py-3 dark:border-white/10 dark:bg-ksi-deep ${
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
                    className={`block rounded-lg px-3 py-2 text-sm font-medium ${
                      active
                        ? 'bg-ksi-softBlue font-semibold text-ksi-navy dark:bg-white/15 dark:text-white'
                        : 'text-ksi-charcoal hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10'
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
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-ksi-softBlue/50 px-3 py-2 text-sm font-semibold text-ksi-navy dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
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
