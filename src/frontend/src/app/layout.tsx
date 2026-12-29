import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { LenisProvider } from '@/components/layout/LenisProvider';
import { UiControlsProvider } from '@/components/layout/UiControlsProvider';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AnimatedFavicon } from '@/components/layout/AnimatedFavicon';
import { HubungiAdminButton } from '@/components/ui/HubungiAdminButton';
import { PullToRefresh } from '@/components/layout/PullToRefresh';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jakarta',
});

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Komunitas Serawung Indonesia (KSI) | Connect. Grow. Belong.',
  description:
    'A Community That Grows Together. Ruang unifikasi digital untuk para pejalan Komunitas Serawung Indonesia / Toporoso.',
  icons: {
    icon: [{ url: '/favicon-emblem.webp', type: 'image/webp' }],
    shortcut: ['/favicon-emblem.webp'],
    apple: [{ url: '/favicon-emblem.webp', type: 'image/webp' }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${jakarta.variable} ${inter.variable}`}>
      <body className="min-h-screen font-sans">
        <AnimatedFavicon />
        <LenisProvider>
          <UiControlsProvider>
            <div className="flex min-h-screen flex-col">
              <Navbar />
              <main className="flex-1">
                <PullToRefresh>{children}</PullToRefresh>
              </main>
              <Footer />
              <HubungiAdminButton variant="floating" />
            </div>
          </UiControlsProvider>
        </LenisProvider>
      </body>
    </html>
  );
}
