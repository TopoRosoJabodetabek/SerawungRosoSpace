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

const SITE_URL = 'https://s-roso-space.pages.dev';
const SITE_TITLE = 'Komunitas Serawung Indonesia (KSI) | Connect. Grow. Belong.';
const SITE_DESCRIPTION =
  'A Community That Grows Together. Ruang unifikasi digital untuk para pejalan Komunitas Serawung Indonesia / Toporoso — Journey Roso, Fortune Avatars, & Ekosistem Karya.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: '%s | Komunitas Serawung Indonesia',
  },
  description: SITE_DESCRIPTION,
  keywords: [
    'Komunitas Serawung Indonesia',
    'KSI',
    'Serawung Roso',
    'Toporoso',
    'Join Serawung',
    'Fortune Avatars',
    'Numerologi Nusantara',
    'Komunitas Spiritualitas & Karya',
  ],
  authors: [{ name: 'Komunitas Serawung Indonesia (KSI)' }],
  creator: 'Komunitas Serawung Indonesia (KSI)',
  publisher: 'Serawung Roso Space',
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: SITE_URL,
    siteName: 'Komunitas Serawung Indonesia (KSI)',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: '/og-share.png',
        width: 1200,
        height: 630,
        alt: 'Logo Komunitas Serawung Indonesia (KSI) — Serawung Roso Space',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ['/og-share.png'],
  },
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
