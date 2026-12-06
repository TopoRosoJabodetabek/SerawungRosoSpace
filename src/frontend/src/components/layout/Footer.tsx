import Link from 'next/link';
import { Compass, Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-black/30 backdrop-blur-md">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <Compass className="h-5 w-5 text-emerald-400" aria-hidden="true" />
            <span className="text-base font-bold text-white">Serawung Roso Space</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Ruang unifikasi digital bagi para pejalan Komunitas Serawung Indonesia / Toporoso.
            Berbagi cerita, karya, dan rasa kebersamaan.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
            Navigasi Modul
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-400">
            <li>
              <Link href="/JoinSerawung" className="hover:text-emerald-300">
                Journey Roso — Daftar Sahabat Roso
              </Link>
            </li>
            <li>
              <Link href="/Artikel" className="hover:text-emerald-300">
                Artikel &amp; Blog Komunitas
              </Link>
            </li>
            <li>
              <Link href="/Rosofunding" className="hover:text-emerald-300">
                Donasi Rosofunding
              </Link>
            </li>
            <li>
              <Link href="/Admin/login" className="hover:text-emerald-300">
                Portal Admin &amp; CMS
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
            Sekretariat Toporoso
          </h4>
          <p className="mt-3 flex items-center gap-2 text-sm text-slate-400">
            <Mail className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>Terhubung dengan Google Workspace Toporoso</span>
          </p>
          <p className="mt-4 text-xs text-slate-500">
            &copy; {new Date().getFullYear()} Serawung Roso Space • Toporoso Indonesia.
          </p>
        </div>
      </div>
    </footer>
  );
}
