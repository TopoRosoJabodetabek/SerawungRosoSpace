'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, MotionConfig } from 'framer-motion';
import { Lock, LogIn, User } from 'lucide-react';
import { adminLogin } from '@/lib/api';
import { swalError, swalToast } from '@/lib/swal';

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
      const msg = res.error || 'Login gagal. Periksa kembali kredensial Anda.';
      setError(msg);
      await swalError('Login Gagal', msg);
      return;
    }

    localStorage.setItem(TOKEN_KEY, res.token);
    await swalToast('success', 'Berhasil masuk ke Dashboard Admin KSI');
    router.push('/Admin/dashboard');
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto flex min-h-[78vh] max-w-md items-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="ksi-card w-full overflow-hidden text-center"
        >
          {/* Header Gradasi Ocean + Floating Glow + Interactive Icon */}
          <div className="relative overflow-hidden bg-ksi-ocean px-8 py-8 text-center text-white">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-ksi-gold/25 blur-2xl"
            />
            <motion.div
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              className="relative mx-auto flex h-16 w-16 cursor-pointer items-center justify-center"
            >
              <img
                src="/favicon-emblem.webp"
                alt="Logo KSI"
                className="h-full w-full object-contain drop-shadow-[0_6px_16px_rgba(255,184,0,0.3)]"
              />
            </motion.div>
            <h1 className="relative mt-4 font-heading text-2xl font-extrabold tracking-tight">
              Portal Admin KSI
            </h1>
            <p className="relative mt-1 text-xs text-ksi-softBlue/90">
              Komunitas Serawung Indonesia • Connect. Grow. Belong.
            </p>
          </div>

          {/* Form Rata Tengah */}
          <div className="bg-ksi-ambient/70 p-8 dark:bg-transparent">
            {error && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-center text-sm text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-center">
              <div>
                <label
                  htmlFor="admin-username"
                  className="mb-1.5 block text-center text-xs font-bold uppercase tracking-wider text-ksi-navy dark:text-slate-300"
                >
                  Username Admin
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ksi-royal dark:text-ksi-gold"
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
                    className="ksi-input pl-10 pr-10 text-center font-medium"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-center text-xs font-bold uppercase tracking-wider text-ksi-navy dark:text-slate-300"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ksi-royal dark:text-ksi-gold"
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
                    className="ksi-input pl-10 pr-10 text-center font-medium"
                  />
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="ksi-btn-ocean mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold disabled:opacity-60 dark:bg-ksi-gold-grad dark:text-ksi-deep"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{loading ? 'Memverifikasi...' : 'Masuk Dashboard'}</span>
              </motion.button>
            </form>
          </div>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
