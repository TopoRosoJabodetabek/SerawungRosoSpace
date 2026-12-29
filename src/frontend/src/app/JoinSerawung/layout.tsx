import type { Metadata } from 'next';

const JOIN_TITLE = 'Join Serawung Roso — Journey & Fortune Avatars';
const JOIN_DESCRIPTION =
  'Gabung Komunitas Serawung Indonesia (KSI) / Toporoso. Lengkapi Journey Roso, temukan Hero Weton & Soul Relic Numerologimu, serta dapatkan Kartu Anggota Digital.';

export const metadata: Metadata = {
  title: JOIN_TITLE,
  description: JOIN_DESCRIPTION,
  alternates: {
    canonical: '/JoinSerawung',
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: '/JoinSerawung',
    siteName: 'Komunitas Serawung Indonesia (KSI)',
    title: `${JOIN_TITLE} | KSI`,
    description: JOIN_DESCRIPTION,
    images: [
      {
        url: '/og-share.png',
        width: 1200,
        height: 630,
        alt: 'Join Serawung Roso — Komunitas Serawung Indonesia (KSI)',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${JOIN_TITLE} | KSI`,
    description: JOIN_DESCRIPTION,
    images: ['/og-share.png'],
  },
};

export default function JoinSerawungLayout({ children }: { children: React.ReactNode }) {
  return children;
}
