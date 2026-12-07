import Link from 'next/link';
import { Mail } from 'lucide-react';
import { HubungiAdminButton } from '@/components/ui/HubungiAdminButton';

export function Footer() {
  return (
    <footer className="relative mt-20 overflow-hidden border-t-2 border-ksi-gold/50 bg-ksi-ocean text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -bottom-16 h-64 w-64 rounded-full bg-ksi-gold/15 blur-3xl"
      />
      <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <img
              src="/favicon-emblem.webp"
              alt="Logo KSI"
              className="h-10 w-10 shrink-0 object-contain drop-shadow-md"
            />
            <span className="font-heading text-base font-bold text-white">
              Komunitas Serawung Indonesia
            </span>
          </div>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-ksi-goldLight">
            Connect. Grow. Belong.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ksi-softBlue/85">
            A Community That Grows Together. Ruang unifikasi digital bagi para pejalan Komunitas
            Serawung Indonesia / Toporoso.
          </p>
        </div>

        <div>
          <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
            Navigasi Modul
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-ksi-softBlue/85">
            <li>
              <Link href="/JoinSerawung" className="transition-colors hover:text-ksi-gold">
                Journey Roso — Daftar Sahabat Roso
              </Link>
            </li>
            <li>
              <Link href="/Artikel" className="transition-colors hover:text-ksi-gold">
                Artikel &amp; Blog Komunitas
              </Link>
            </li>
            <li>
              <Link href="/Rosofunding" className="transition-colors hover:text-ksi-gold">
                Donasi Rosofunding
              </Link>
            </li>
            <li>
              <Link href="/Admin/login" className="transition-colors hover:text-ksi-gold">
                Portal Admin &amp; CMS
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
            Sekretariat Toporoso
          </h4>
          <p className="mt-3 flex items-center gap-2 text-sm text-ksi-softBlue/85">
            <Mail className="h-4 w-4 text-ksi-gold" aria-hidden="true" />
            <span>Terhubung dengan Google Workspace Toporoso</span>
          </p>
          <div className="mt-4">
            <HubungiAdminButton variant="inline" className="w-full sm:w-auto text-xs px-4 py-2.5" />
          </div>
          <p className="mt-4 text-xs text-ksi-softBlue/70">
            &copy; {new Date().getFullYear()} Komunitas Serawung Indonesia (KSI) • Toporoso.
          </p>
        </div>
      </div>
    </footer>
  );
}
