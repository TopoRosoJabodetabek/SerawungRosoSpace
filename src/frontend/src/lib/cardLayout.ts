export type CardFieldKey =
  | 'memberId'
  | 'avatar'
  | 'namaLengkap'
  | 'namaPanggilan'
  | 'asalDaerah'
  | 'noWhatsapp'
  | 'inquiry'
  | 'lahirWeton'
  | 'heroImage'
  | 'relicImage'
  | 'heroBadge'
  | 'relicBadge'
  | 'qrCode'
  | 'tanggalDaftar';

export const CARD_FONT_OPTIONS = [
  { id: 'Plus Jakarta Sans, sans-serif', label: 'Modern Sans (Jakarta)' },
  { id: 'Inter, sans-serif', label: 'Clean Sans (Inter)' },
  { id: 'monospace', label: 'Monospace (Tech ID)' },
  { id: 'Georgia, serif', label: 'Classic Serif (Nusantara)' },
  { id: 'Trebuchet MS, sans-serif', label: 'Display Geometric' },
  { id: "'Photograph', cursive", label: 'Photograph (Signature)' },
  { id: 'cursive', label: 'Script / Kaligrafi' },
] as const;

export interface CardFieldConfig {
  label: string;
  x: number; // % dari lebar kartu (0..100)
  y: number; // % dari tinggi kartu (0..100)
  w: number; // % dari lebar kartu
  h: number; // % dari tinggi kartu (dipakai untuk avatar, heroImage, relicImage, qrCode)
  fontSize: number; // px pada kanvas 1200x675
  fontFamily?: string;
  color: string;
  align?: 'left' | 'center' | 'right';
}

export type CardTemplateLayout = Record<CardFieldKey, CardFieldConfig>;

export const DEFAULT_CARD_LAYOUT: CardTemplateLayout = {
  memberId: {
    label: 'ID Anggota',
    x: 75.5,
    y: 12.2,
    w: 19,
    h: 5,
    fontSize: 20,
    color: '#FFF4D9',
    align: 'left',
  },
  avatar: {
    label: 'Foto Avatar',
    x: 4.5,
    y: 31.8,
    w: 11.2,
    h: 18.8,
    fontSize: 16,
    color: '#062B48',
  },
  namaLengkap: {
    label: 'Nama Lengkap',
    x: 18.8,
    y: 33.0,
    w: 46,
    h: 6.5,
    fontSize: 30,
    color: '#062B48',
    align: 'left',
  },
  namaPanggilan: {
    label: 'Nama Panggilan',
    x: 18.8,
    y: 40.5,
    w: 35,
    h: 4.5,
    fontSize: 20,
    color: '#124E78',
    align: 'left',
  },
  asalDaerah: {
    label: 'Asal Daerah',
    x: 12.2,
    y: 53.0,
    w: 48,
    h: 3.8,
    fontSize: 16,
    color: '#062B48',
  },
  noWhatsapp: {
    label: 'Nomor WhatsApp',
    x: 12.2,
    y: 60.5,
    w: 48,
    h: 3.8,
    fontSize: 17,
    color: '#062B48',
  },
  inquiry: {
    label: 'Profesi / Inquiry',
    x: 12.2,
    y: 68.0,
    w: 48,
    h: 3.8,
    fontSize: 16,
    color: '#062B48',
  },
  lahirWeton: {
    label: 'Lahir & Weton',
    x: 12.2,
    y: 75.5,
    w: 48,
    h: 3.8,
    fontSize: 15,
    color: '#062B48',
  },
  heroImage: {
    label: 'Gambar Hero',
    x: 68.5,
    y: 33.0,
    w: 12.5,
    h: 20.5,
    fontSize: 14,
    color: '#062B48',
  },
  relicImage: {
    label: 'Gambar Relic',
    x: 82.8,
    y: 33.0,
    w: 12.5,
    h: 20.5,
    fontSize: 14,
    color: '#062B48',
  },
  heroBadge: {
    label: 'Nama Hero',
    x: 11.5,
    y: 86.2,
    w: 23,
    h: 5.5,
    fontSize: 14,
    color: '#062B48',
  },
  relicBadge: {
    label: 'Nama Relic',
    x: 42.0,
    y: 86.2,
    w: 23,
    h: 5.5,
    fontSize: 14,
    color: '#062B48',
  },
  qrCode: {
    label: 'QR Code KSI',
    x: 68.2,
    y: 58.6,
    w: 6.2,
    h: 10.6,
    fontSize: 12,
    color: '#062B48',
  },
  tanggalDaftar: {
    label: 'Tanggal Daftar',
    x: 78.8,
    y: 88.0,
    w: 15.0,
    h: 4.2,
    fontSize: 15,
    color: '#062B48',
    align: 'center',
  },
};

export function mergeCardLayout(raw?: Partial<CardTemplateLayout> | null): CardTemplateLayout {
  if (!raw || typeof raw !== 'object') return DEFAULT_CARD_LAYOUT;
  const merged = { ...DEFAULT_CARD_LAYOUT };
  (Object.keys(DEFAULT_CARD_LAYOUT) as CardFieldKey[]).forEach((k) => {
    if (raw[k] && typeof raw[k] === 'object') {
      merged[k] = { ...DEFAULT_CARD_LAYOUT[k], ...raw[k] };
    }
  });
  return merged;
}
