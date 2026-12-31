export type CardFieldKey =
  | 'memberId'
  | 'avatar'
  | 'namaLengkap'
  | 'namaPanggilan'
  | 'asalDaerah'
  | 'noWhatsapp'
  | 'inquiry'
  | 'lahirWeton'
  | 'heroBadge'
  | 'relicBadge'
  | 'tag1'
  | 'tag2'
  | 'tag3'
  | 'tag4'
  | 'qrCode'
  | 'tanggalDaftar';

export interface CardFieldConfig {
  label: string;
  x: number; // % dari lebar kartu (0..100)
  y: number; // % dari tinggi kartu (0..100)
  w: number; // % dari lebar kartu
  h: number; // % dari tinggi kartu (dipakai untuk avatar, qrCode, badge)
  fontSize: number; // px pada kanvas 1200x675
  color: string;
  align?: 'left' | 'center' | 'right';
}

export type CardTemplateLayout = Record<CardFieldKey, CardFieldConfig>;

export const DEFAULT_CARD_LAYOUT: CardTemplateLayout = {
  memberId: {
    label: 'ID Anggota',
    x: 76.5,
    y: 8.2,
    w: 19,
    h: 5,
    fontSize: 20,
    color: '#FFF4D9',
    align: 'left',
  },
  avatar: {
    label: 'Foto Avatar',
    x: 4.2,
    y: 32.0,
    w: 10.8,
    h: 19.2,
    fontSize: 16,
    color: '#FFF4D9',
  },
  namaLengkap: {
    label: 'Nama Lengkap',
    x: 17.2,
    y: 33.5,
    w: 45,
    h: 6.5,
    fontSize: 30,
    color: '#FFF4D9',
    align: 'left',
  },
  namaPanggilan: {
    label: 'Nama Panggilan',
    x: 17.2,
    y: 43.0,
    w: 35,
    h: 4.5,
    fontSize: 20,
    color: '#E7AD32',
    align: 'left',
  },
  asalDaerah: {
    label: 'Asal Daerah',
    x: 8.0,
    y: 55.2,
    w: 48,
    h: 3.8,
    fontSize: 15,
    color: '#FFF4D9',
  },
  noWhatsapp: {
    label: 'Nomor WhatsApp',
    x: 8.0,
    y: 59.8,
    w: 48,
    h: 3.8,
    fontSize: 17,
    color: '#A7F3D0',
  },
  inquiry: {
    label: 'Profesi / Inquiry',
    x: 8.0,
    y: 64.4,
    w: 48,
    h: 3.8,
    fontSize: 15,
    color: '#FFF4D9',
  },
  lahirWeton: {
    label: 'Lahir & Weton',
    x: 8.0,
    y: 69.0,
    w: 48,
    h: 3.8,
    fontSize: 15,
    color: '#FFF4D9',
  },
  heroBadge: {
    label: 'Hero Archetype',
    x: 5.2,
    y: 74.8,
    w: 28,
    h: 6.8,
    fontSize: 14,
    color: '#FFF4D9',
  },
  relicBadge: {
    label: 'Soul Relic',
    x: 35.4,
    y: 74.8,
    w: 29,
    h: 6.8,
    fontSize: 14,
    color: '#FDE68A',
  },
  tag1: {
    label: 'Hashtag #1',
    x: 7.8,
    y: 85.8,
    w: 11,
    h: 4.0,
    fontSize: 13,
    color: '#FFFFFF',
  },
  tag2: {
    label: 'Hashtag #2',
    x: 23.0,
    y: 85.8,
    w: 11,
    h: 4.0,
    fontSize: 13,
    color: '#FFFFFF',
  },
  tag3: {
    label: 'Hashtag #3',
    x: 38.2,
    y: 85.8,
    w: 11,
    h: 4.0,
    fontSize: 13,
    color: '#FFFFFF',
  },
  tag4: {
    label: 'Hashtag #4',
    x: 53.3,
    y: 85.8,
    w: 11,
    h: 4.0,
    fontSize: 13,
    color: '#FFFFFF',
  },
  qrCode: {
    label: 'QR Code KSI',
    x: 78.6,
    y: 35.5,
    w: 14.5,
    h: 25.8,
    fontSize: 12,
    color: '#062B48',
  },
  tanggalDaftar: {
    label: 'Tanggal Daftar',
    x: 82.5,
    y: 88.2,
    w: 13.5,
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
