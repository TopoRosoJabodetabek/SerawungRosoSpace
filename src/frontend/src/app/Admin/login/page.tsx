'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, LogIn, ShieldCheck, User } from 'lucide-react';
import { adminLogin } from '@/lib/api';

const TOKEN_KEY = 'serawung_admin_token';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && localStorage.getItem(TOKEN_KEY)) {
      router.replace('/Admin/dashboard');
    }
  }, [router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await adminLogin(username, password);
    setLoading(false);

    if (!res.ok || !res.token) {
      setError(res.error || 'Login gagal. Periksa kembali kredensial Anda.');
      return;
    }

    localStorage.setItem(TOKEN_KEY, res.token);
    router.push('/Admin/dashboard');
  }

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <div className="ksi-card w-full overflow-hidden">
        <div className="bg-ksi-navy px-8 py-6 text-center text-white">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-ksi-gold text-ksi-deep">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-3 font-heading text-xl font-bold">Portal Admin KSI</h1>
          <p className="mt-1 text-xs text-slate-300">
            Komunitas Serawung Indonesia • Connect. Grow. Belong.
          </p>
        </div>

        <div className="p-8">
          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-username"
                className="mb-1.5 block text-xs font-semibold text-ksi-charcoal dark:text-slate-300"
              >
                Username Admin
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ksi-slate"
                  aria-hidden="true"
                />
                <input
                  id="admin-username"
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username"
                  className="ksi-input pl-10"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold text-ksi-charcoal dark:text-slate-300"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ksi-slate"
                  aria-hidden="true"
                />
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="ksi-input pl-10"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-ksi-navy py-3 text-sm font-bold text-white transition-opacity hover:opacity-95 disabled:opacity-60 dark:bg-ksi-gold dark:text-ksi-deep"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{loading ? 'Memverifikasi...' : 'Masuk Dashboard'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
