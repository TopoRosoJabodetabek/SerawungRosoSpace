import Link from 'next/link';
import { Compass, Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-ksi-navy/15 bg-ksi-deep text-slate-200">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-ksi-navy text-ksi-gold">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="font-heading text-base font-bold text-white">
              Komunitas Serawung Indonesia
            </span>
          </div>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-ksi-gold">
            Connect. Grow. Belong.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            A Community That Grows Together. Ruang unifikasi digital bagi para pejalan Komunitas
            Serawung Indonesia / Toporoso.
          </p>
        </div>

        <div>
          <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
            Navigasi Modul
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            <li>
              <Link href="/JoinSerawung" className="hover:text-ksi-gold">
                Journey Roso — Daftar Sahabat Roso
              </Link>
            </li>
            <li>
              <Link href="/Artikel" className="hover:text-ksi-gold">
                Artikel &amp; Blog Komunitas
              </Link>
            </li>
            <li>
              <Link href="/Rosofunding" className="hover:text-ksi-gold">
                Donasi Rosofunding
              </Link>
            </li>
            <li>
              <Link href="/Admin/login" className="hover:text-ksi-gold">
                Portal Admin &amp; CMS
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
            Sekretariat Toporoso
          </h4>
          <p className="mt-3 flex items-center gap-2 text-sm text-slate-300">
            <Mail className="h-4 w-4 text-ksi-gold" aria-hidden="true" />
            <span>Terhubung dengan Google Workspace Toporoso</span>
          </p>
          <p className="mt-4 text-xs text-slate-400">
            &copy; {new Date().getFullYear()} Komunitas Serawung Indonesia (KSI) • Toporoso.
          </p>
        </div>
      </div>
    </footer>
  );
}
