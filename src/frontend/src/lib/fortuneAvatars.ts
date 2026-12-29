export type HeroArchetypeId = 'ADIJATI' | 'STHIRA' | 'ADHIPATI' | 'RAKSHA' | 'MOKSHA';
export type EvolutionStage = 'DORMANT' | 'AWAKENED' | 'ASCENDED';

export interface HeroInterpretation {
  tibo: string;
  archetype: HeroArchetypeId;
  title: string;
  indonesianIdentity: string;
  personality: string;
  visualTheme: string;
  wetonLabel: string;
  neptu: number;
  avatarWebp: string;
  posterWebp: string;
}

export interface RelicInterpretation {
  coreNumber: number;
  surfaceNumber: number;
  archetype: string;
  relicId: string;
  relicName: string;
  relicTitle: string;
  formName: string;
  energyType: string;
  primaryColors: string[];
  surfaceCharacter: string;
  surfaceModifier: string;
  evolution: EvolutionStage;
  relicWebp: string;
}

export interface CharacterAttributes {
  leadership: number;
  empathy: number;
  creativity: number;
  strategy: number;
  resilience: number;
}

export interface PaletteSwatch {
  name: string;
  hex: string;
  role: 'Primary' | 'Secondary' | 'Energy Accent' | 'Neutral' | 'Highlight';
  meaning: string;
}

export interface StrengthItem {
  name: string;
  description: string;
  dailyLife: string;
  developTip: string;
}

export interface ShadowItem {
  name: string;
  context: string;
  management: string;
}

export interface SwotQuadrant {
  code: 'S' | 'W' | 'O' | 'T';
  label: string;
  score: number;
  points: string[];
}

export interface NumerologyProfileDetails {
  heroPersonaName: string;
  heroPersonaTitle: string;
  personaDescription: string;
  signatureAbility: string;
  recommendedRoles: string[];
  attributes: CharacterAttributes;
  swot: SwotQuadrant[];
  strengths: StrengthItem[];
  shadows: ShadowItem[];
  development: {
    primary: string;
    secondary: string;
    actions: string[];
    reminder: string;
  };
  palette: PaletteSwatch[];
  symbol: {
    name: string;
    description: string;
    structure: string;
    meaning: string;
  };
  dynamicPrompt: string;
}

export interface FortuneProfile {
  dobFormatted: string; // HH-BB-TTTT (input asli)
  effectiveDobFormatted: string; // HH-BB-TTTT (bergeser +1 hari jika lewat 16:00)
  birthTime: string; // HH:MM (24 jam)
  shiftedToNextDay: boolean;
  genderKey: 'male' | 'female';
  hero: HeroInterpretation;
  relic: RelicInterpretation;
  universe: NumerologyProfileDetails;
}

export function isBirthTimeAfter4Pm(birthTime?: string): boolean {
  if (!birthTime || !birthTime.includes(':')) return false;
  const [hStr, mStr] = birthTime.split(':');
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return false;
  return h > 16 || (h === 16 && m > 0);
}

const HARI_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const;
const HARI_NEPTU = [5, 4, 3, 7, 8, 6, 9] as const;

const PASARAN_NAMES = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'] as const;
const PASARAN_NEPTU = [5, 9, 7, 4, 8] as const;

export const TIBO_HEROES: Array<{
  tibo: string;
  archetype: HeroArchetypeId;
  title: string;
  indonesianIdentity: string;
  personality: string;
  visualTheme: string;
}> = [
  {
    tibo: 'Lahir',
    archetype: 'ADIJATI',
    title: 'The Originator',
    indonesianIdentity: 'Sang Pencipta',
    personality: 'Imaginatif, kreatif, visioner, penuh rasa ingin tahu',
    visualTheme: 'Celestial Creation',
  },
  {
    tibo: 'Lungguh',
    archetype: 'STHIRA',
    title: 'The Architect',
    indonesianIdentity: 'Sang Peneguh',
    personality: 'Disiplin, strategis, terstruktur, dapat diandalkan',
    visualTheme: 'Sacred Geometry & Architecture',
  },
  {
    tibo: 'Rojo',
    archetype: 'ADHIPATI',
    title: 'The Sovereign',
    indonesianIdentity: 'Sang Pemimpin',
    personality: 'Karismatik, percaya diri, tegas, menginspirasi',
    visualTheme: 'Royal Leadership',
  },
  {
    tibo: 'Loro',
    archetype: 'RAKSHA',
    title: 'The Sentinel',
    indonesianIdentity: 'Sang Pelindung',
    personality: 'Setia, empatik, berani, menjaga sesama',
    visualTheme: 'Guardian & Protection',
  },
  {
    tibo: 'Pati',
    archetype: 'MOKSHA',
    title: 'The Transcendent',
    indonesianIdentity: 'Sang Pembebas',
    personality: 'Reflektif, bijaksana, damai, membebaskan',
    visualTheme: 'Celestial Transcendence',
  },
];

const RELIC_CORES = [
  {
    core: 1,
    folder: '01-GUARDIAN',
    archetype: 'The Guardian',
    idTitle: 'Sang Penopang',
    relicId: 'aegis_dominion',
    relic: 'Aegis Dominion',
    title: 'The Sovereign Protector',
    maleForm: 'Dominion Gauntlet',
    femaleForm: 'Aegis Halo',
    primaryColors: ['Royal Gold', 'Deep Cobalt'],
    hexPrimary: '#D97706',
    hexSecondary: '#1E3A8A',
    energyType: 'Protective Radiance',
    baseAttr: { leadership: 86, empathy: 62, creativity: 64, strategy: 78, resilience: 88 },
    baseStrength: {
      name: 'Mandiri & Berani Mengambil Peran',
      desc: 'Inisiator alami yang siap berdiri di barisan depan saat situasi membutuhkan arah.',
      daily: 'Cepat mengambil keputusan dan melindungi rekan satu tim.',
      dev: 'Latih mendengarkan masukan sebelum menetapkan langkah akhir.',
    },
    baseShadow: {
      name: 'Beban Tanggung Jawab Berlebih',
      ctx: 'Muncul saat merasa semua urusan harus dipikul sendiri.',
      mgmt: 'Delegasikan peran dan percayai kapasitas sahabat sejalan.',
    },
    devPrimary: 'Menyeimbangkan ketegasan memimpin dengan ruang kolaborasi.',
    roles: ['Pemimpin / Koordinator Tim', 'Manajer Proyek', 'Pelindung Komunitas'],
  },
  {
    core: 2,
    folder: '02-NURTURER',
    archetype: 'The Nurturer',
    idTitle: 'Sang Pengayom',
    relicId: 'celestial_lotus',
    relic: 'Celestial Lotus',
    title: 'The Heart of Compassion',
    maleForm: 'Lotus Scepter',
    femaleForm: 'Seraphic Lotus Fan',
    primaryColors: ['Rose Pink', 'Pearl White'],
    hexPrimary: '#DB2777',
    hexSecondary: '#F8FAFC',
    energyType: 'Healing Light',
    baseAttr: { leadership: 62, empathy: 92, creativity: 74, strategy: 68, resilience: 76 },
    baseStrength: {
      name: 'Kepekaan Hati & Empati Mendalam',
      desc: 'Mampu membaca suasana batin dan menjadi peneduh di tengah dinamika.',
      daily: 'Menjadi pendengar yang tulus dan jembatan rekonsiliasi.',
      dev: 'Tetapkan batas sehat agar energi pribadi tetap terjaga.',
    },
    baseShadow: {
      name: 'Ketergantungan Emosional',
      ctx: 'Muncul ketika terlalu memprioritaskan penerimaan orang lain.',
      mgmt: 'Berani berkata tidak secara lembut demi menjaga keutuhan diri.',
    },
    devPrimary: 'Mengubah empati menjadi keteguhan prinsip yang menenangkan.',
    roles: ['Konselor / Pendamping', 'Mediator Komunitas', 'Penggerak Sosial'],
  },
  {
    core: 3,
    folder: '03-DEVOTEE',
    archetype: 'The Devotee',
    idTitle: 'Sang Penyelaras',
    relicId: 'harmonic_twin',
    relic: 'Harmonic Twin',
    title: 'The Resonance of Unity',
    maleForm: 'Resonance Bracers',
    femaleForm: 'Harmony Rings',
    primaryColors: ['Amethyst', 'Luminous Aqua'],
    hexPrimary: '#7C3AED',
    hexSecondary: '#06B6D4',
    energyType: 'Harmonic Resonance',
    baseAttr: { leadership: 68, empathy: 80, creativity: 88, strategy: 66, resilience: 70 },
    baseStrength: {
      name: 'Ekspresi & Resonansi Harmoni',
      desc: 'Menghidupkan suasana lewat komunikasi hangat, seni, dan gagasan segar.',
      daily: 'Menyatukan individu berbeda melalui cerita dan karya bersama.',
      dev: 'Fokuskan energi kreatif pada satu proyek sampai tuntas.',
    },
    baseShadow: {
      name: 'Mudah Teralihkan',
      ctx: 'Muncul saat banyak ide menarik hadir bersamaan tanpa prioritas.',
      mgmt: 'Gunakan daftar fokus harian untuk menuntaskan komitmen utama.',
    },
    devPrimary: 'Menjaga konsistensi karya dari awal hingga selesai.',
    roles: ['Kreator Konten & Seni', 'Komunikator Publik', 'Fasilitator Acara'],
  },
  {
    core: 4,
    folder: '04-ARCHITECT',
    archetype: 'The Architect',
    idTitle: 'Sang Perancang',
    relicId: 'titan_forge',
    relic: 'Titan Forge',
    title: 'The Master of Structure',
    maleForm: 'Titan Energy Hammer',
    femaleForm: 'Architect Matrix',
    primaryColors: ['Forged Bronze', 'Ember Orange'],
    hexPrimary: '#B45309',
    hexSecondary: '#EA580C',
    energyType: 'Forge Energy',
    baseAttr: { leadership: 76, empathy: 64, creativity: 68, strategy: 90, resilience: 88 },
    baseStrength: {
      name: 'Fondasi Kokoh & Presisi Eksekusi',
      desc: 'Mengubah visi abstrak menjadi sistem nyata yang tertib dan tahan uji.',
      daily: 'Menyusun alur kerja, dokumentasi, dan eksekusi tepat waktu.',
      dev: 'Beri ruang untuk spontanitas saat kondisi lapangan berubah.',
    },
    baseShadow: {
      name: 'Perfeksionisme & Kaku',
      ctx: 'Muncul ketika realitas berjalan di luar rencana terstruktur.',
      mgmt: 'Latih keluwesan dengan menerima progres bertahap.',
    },
    devPrimary: 'Memadukan struktur yang rapi dengan keluwesan adaptif.',
    roles: ['Arsitek Sistem / Ops', 'Analis Strategis', 'Builder Produk'],
  },
  {
    core: 5,
    folder: '05-MAVERICK',
    archetype: 'The Maverick',
    idTitle: 'Sang Katalis',
    relicId: 'chaos_drive',
    relic: 'Chaos Drive',
    title: 'The Unbound Catalyst',
    maleForm: 'Chaos Disc',
    femaleForm: 'Velocity Ribbons',
    primaryColors: ['Electric Teal', 'Vivid Magenta'],
    hexPrimary: '#0D9488',
    hexSecondary: '#DB2777',
    energyType: 'Kinetic Flux',
    baseAttr: { leadership: 74, empathy: 68, creativity: 90, strategy: 70, resilience: 82 },
    baseStrength: {
      name: 'Adaptabilitas & Katalis Perubahan',
      desc: 'Cepat membaca peluang baru dan membawa energi segar ke ruang stagnan.',
      daily: 'Lincah beradaptasi di lingkungan baru dan memecah kebuntuan.',
      dev: 'Bangun ritme rutin sederhana agar kebebasan tetap berbuah hasil.',
    },
    baseShadow: {
      name: 'Ketidaksabaran & Sulit Terikat',
      ctx: 'Muncul saat berhadapan dengan rutinitas yang terasa repetitif.',
      mgmt: 'Cari makna jangka panjang di balik proses yang sedang dijalani.',
    },
    devPrimary: 'Mengarahkan energi eksploratif menuju komitmen bermakna.',
    roles: ['Inovator / Eksplorator', 'Entrepreneur', 'Penggerak Perubahan'],
  },
  {
    core: 6,
    folder: '06-VISIONARY',
    archetype: 'The Visionary',
    idTitle: 'Sang Visioner',
    relicId: 'infinity_prism',
    relic: 'Infinity Prism',
    title: 'The Mind Beyond Reality',
    maleForm: 'Quantum Lens',
    femaleForm: 'Astral Diadem',
    primaryColors: ['Iridescent Violet', 'Cosmic Blue'],
    hexPrimary: '#6D28D9',
    hexSecondary: '#2563EB',
    energyType: 'Refracted Astral Light',
    baseAttr: { leadership: 72, empathy: 84, creativity: 92, strategy: 76, resilience: 74 },
    baseStrength: {
      name: 'Visi Estetika & Pengabdian Harmonis',
      desc: 'Memandang kemungkinan melampaui batas biasa dengan rasa tanggung jawab sosial.',
      daily: 'Merancang solusi indah yang langsung bermanfaat bagi banyak orang.',
      dev: 'Pastikan ide besar diterjemahkan menjadi langkah kecil yang terukur.',
    },
    baseShadow: {
      name: 'Terlalu Idealistis',
      ctx: 'Muncul saat standar ideal tidak langsung tercapai di dunia nyata.',
      mgmt: 'Rayakan kemajuan kecil sambil tetap merawat visi besar.',
    },
    devPrimary: 'Menjembatani imajinasi tinggi dengan aksi membumi.',
    roles: ['Desainer / Visioner', 'Pendidik & Mentor', 'Pengarah Kreatif'],
  },
  {
    core: 7,
    folder: '07-PHILOSOPHER',
    archetype: 'The Philosopher',
    idTitle: 'Sang Penjaga Hikmah',
    relicId: 'akasha_codex',
    relic: 'Akasha Codex',
    title: 'The Keeper of Ancient Wisdom',
    maleForm: 'Akasha Staff',
    femaleForm: 'Oracle Codex',
    primaryColors: ['Antique Gold', 'Midnight Indigo'],
    hexPrimary: '#B45309',
    hexSecondary: '#1E1B4B',
    energyType: 'Ancient Arcana',
    baseAttr: { leadership: 66, empathy: 74, creativity: 80, strategy: 90, resilience: 82 },
    baseStrength: {
      name: 'Kedalaman Refleksi & Kebijaksanaan',
      desc: 'Melihat pola tersembunyi dan mencari makna sejati di balik setiap peristiwa.',
      daily: 'Memberi perspektif jernih saat orang lain terjebak kebingungan.',
      dev: 'Bagikan hasil perenungan secara sederhana agar mudah dipahami.',
    },
    baseShadow: {
      name: 'Menarik Diri / Overthinking',
      ctx: 'Muncul ketika terlalu lama menganalisis sebelum bergerak.',
      mgmt: 'Terapkan batas waktu berpikir lalu uji gagasan lewat aksi nyata.',
    },
    devPrimary: 'Menghadirkan kebijaksanaan batin ke tengah interaksi sosial.',
    roles: ['Peneliti / Pemikir', 'Penulis & Kurator Makna', 'Penasihat Strategis'],
  },
  {
    core: 8,
    folder: '08-SEEKER',
    archetype: 'The Seeker',
    idTitle: 'Sang Penyingkap Kebenaran',
    relicId: 'truth_engine',
    relic: 'Truth Engine',
    title: 'The Eternal Seeker',
    maleForm: 'Chronos Compass',
    femaleForm: 'Oracle Pendulum',
    primaryColors: ['Silver', 'Sapphire Blue'],
    hexPrimary: '#0369A1',
    hexSecondary: '#94A3B8',
    energyType: 'Revealing Precision',
    baseAttr: { leadership: 84, empathy: 64, creativity: 70, strategy: 88, resilience: 86 },
    baseStrength: {
      name: 'Ketajaman Analisis & Daya Wujud Nyata',
      desc: 'Tangguh mengejar kebenaran objektif dan mengubah sumber daya menjadi dampak.',
      daily: 'Mengukur progres secara nyata dan memimpin eksekusi berintegritas.',
      dev: 'Sisihkan ruang jeda untuk mengapresiasi sisi emosional rekan.',
    },
    baseShadow: {
      name: 'Kontrol Berlebih',
      ctx: 'Muncul saat berambisi menjaga hasil agar selalu presisi.',
      mgmt: 'Berbagi kendali dan izinkan proses belajar terjadi di tim.',
    },
    devPrimary: 'Menggabungkan ketajaman logika dengan kepekaan rasa.',
    roles: ['Strategis & Eksekutor', 'Pemimpin Organisasi', 'Auditor / Peneliti'],
  },
  {
    core: 9,
    folder: '09-FULFILLED',
    archetype: 'The Fulfilled',
    idTitle: 'Sang Yang Penuh',
    relicId: 'nirvana_core',
    relic: 'Nirvana Core',
    title: 'The Essence of Completion',
    maleForm: 'Solar Singularity',
    femaleForm: 'Nirvana Halo',
    primaryColors: ['Sun Gold', 'Soft White'],
    hexPrimary: '#7C3AED',
    hexSecondary: '#F59E0B',
    energyType: 'Balanced Cosmic Radiance',
    baseAttr: { leadership: 82, empathy: 86, creativity: 82, strategy: 78, resilience: 84 },
    baseStrength: {
      name: 'Pandangan Luas & Kebijaksanaan Utuh',
      desc: 'Melihat kehidupan dengan perspektif utuh, tenang, dan membawa dampak luas.',
      daily: 'Menjadi teladan ketenangan sekaligus penggerak kebaikan bersama.',
      dev: 'Jaga keseimbangan antara memberi untuk sesama dan merawat diri.',
    },
    baseShadow: {
      name: 'Terlalu Menahan Diri',
      ctx: 'Muncul saat enggan merepotkan orang lain meski sedang butuh dukungan.',
      mgmt: 'Buka ruang untuk menerima bantuan sebagai bagian dari serawung.',
    },
    devPrimary: 'Menyeimbangkan keluasan visi dengan tindakan nyata sehari-hari.',
    roles: ['Pemimpin / Koordinator Tim', 'Mentor & Pendidik', 'Penggerak Komunitas'],
  },
] as const;

const SURFACE_MODIFIERS = [
  {
    surface: 1,
    character: 'The Sovereign',
    idCharacter: 'Sang Penopang Mandiri',
    modifier: 'Aksen dominan, detail agung, titik fokus kuat',
    delta: { leadership: 12, empathy: -2, creativity: 0, strategy: 6, resilience: 8 },
    accentHex: '#F59E0B',
    accentName: 'Sovereign Gold',
    symbolMotif: 'Mahkota Surya',
  },
  {
    surface: 2,
    character: 'The Empathic',
    idCharacter: 'Sang Peneduh Hati',
    modifier: 'Pendar lembut, nuansa penyembuhan, lengkung halus',
    delta: { leadership: -2, empathy: 12, creativity: 4, strategy: 0, resilience: 4 },
    accentHex: '#EC4899',
    accentName: 'Lotus Rose',
    symbolMotif: 'Kelopak Teratai',
  },
  {
    surface: 3,
    character: 'The Harmonious',
    idCharacter: 'Sang Perangkai Nada',
    modifier: 'Geometri berpasangan, cincin terhubung, pola selaras',
    delta: { leadership: 2, empathy: 6, creativity: 12, strategy: -2, resilience: 2 },
    accentHex: '#06B6D4',
    accentName: 'Harmonic Cyan',
    symbolMotif: 'Cincin Selaras',
  },
  {
    surface: 4,
    character: 'The Structured',
    idCharacter: 'Sang Penata Presisi',
    modifier: 'Garis presisi, detail modular, geometri sistematis',
    delta: { leadership: 4, empathy: -2, creativity: -2, strategy: 12, resilience: 10 },
    accentHex: '#D97706',
    accentName: 'Forge Amber',
    symbolMotif: 'Mandala Geometris',
  },
  {
    surface: 5,
    character: 'The Adaptive',
    idCharacter: 'Sang Penggerak Lincah',
    modifier: 'Kurva dinamis, elemen fleksibel, jejak gerak',
    delta: { leadership: 4, empathy: 2, creativity: 10, strategy: 2, resilience: 6 },
    accentHex: '#14B8A6',
    accentName: 'Kinetic Teal',
    symbolMotif: 'Sayap Angin',
  },
  {
    surface: 6,
    character: 'The Imaginative',
    idCharacter: 'Sang Perangkai Cahaya',
    modifier: 'Formasi kristal kreatif, bias cahaya astral',
    delta: { leadership: 0, empathy: 8, creativity: 12, strategy: 2, resilience: 0 },
    accentHex: '#8B5CF6',
    accentName: 'Astral Violet',
    symbolMotif: 'Prisma Bintang',
  },
  {
    surface: 7,
    character: 'The Philosophical',
    idCharacter: 'Sang Penyelam Makna',
    modifier: 'Simbol kuno, ukiran mistis, pola kebijaksanaan',
    delta: { leadership: -2, empathy: 4, creativity: 6, strategy: 12, resilience: 4 },
    accentHex: '#6366F1',
    accentName: 'Arcana Indigo',
    symbolMotif: 'Kompas Cakra',
  },
  {
    surface: 8,
    character: 'The Truthbound',
    idCharacter: 'Sang Penyingkap Fakta',
    modifier: 'Indikator presisi, simbol penyingkap kebenaran',
    delta: { leadership: 8, empathy: 0, creativity: 0, strategy: 10, resilience: 8 },
    accentHex: '#0284C7',
    accentName: 'Sapphire Truth',
    symbolMotif: 'Lensa Cakrawala',
  },
  {
    surface: 9,
    character: 'The Transcendent',
    idCharacter: 'Sang Penyeimbang Kosmos',
    modifier: 'Orbit seimbang, pendar kosmik luas nan tenang',
    delta: { leadership: 6, empathy: 8, creativity: 6, strategy: 4, resilience: 6 },
    accentHex: '#EAB308',
    accentName: 'Celestial Halo',
    symbolMotif: 'Lingkar Purnama',
  },
] as const;

export function reduceToSingleDigit(digitsStr: string): number {
  let n = digitsStr
    .replace(/\D/g, '')
    .split('')
    .reduce((acc, ch) => acc + Number(ch), 0);
  while (n > 9) {
    n = String(n)
      .split('')
      .reduce((acc, ch) => acc + Number(ch), 0);
  }
  return n === 0 ? 9 : n;
}

function clampAttr(val: number): number {
  return Math.max(35, Math.min(99, val));
}

function getRelicAssetNumber(core: number, genderKey: 'male' | 'female', evo: EvolutionStage): number {
  const evoOffset = evo === 'DORMANT' ? 1 : evo === 'AWAKENED' ? 2 : 3;
  const genderOffset = genderKey === 'male' ? 0 : 3;
  return (core - 1) * 6 + genderOffset + evoOffset;
}

/**
 * Menghitung Hero (Weton -> Tibo Panca Jiwa) + Soul Relic (Numerologi 1-9)
 * + Profil Lengkap Numerology Universe secara deterministik.
 */
export function computeFortuneProfile(
  day: number,
  month: number,
  year: number,
  jenisKelamin: 'Laki-laki' | 'Perempuan' | '',
  evolution: EvolutionStage = 'AWAKENED',
  heroOverride?: HeroArchetypeId | 'AUTO',
  birthTime: string = '08:00'
): FortuneProfile {
  const safeDay = Math.max(1, Math.min(31, day || 1));
  const safeMonth = Math.max(1, Math.min(12, month || 1));
  const safeYear = Math.max(1930, Math.min(2020, year || 1998));

  const dd = String(safeDay).padStart(2, '0');
  const mm = String(safeMonth).padStart(2, '0');
  const yyyy = String(safeYear);
  const dobFormatted = `${dd}-${mm}-${yyyy}`;

  const shiftedToNextDay = isBirthTimeAfter4Pm(birthTime);
  const baseUtc = Date.UTC(safeYear, safeMonth - 1, safeDay);
  const effectiveUtc = shiftedToNextDay ? baseUtc + 86400000 : baseUtc;
  const effDate = new Date(effectiveUtc);
  const effDay = effDate.getUTCDate();
  const effMonth = effDate.getUTCMonth() + 1;
  const effYear = effDate.getUTCFullYear();
  const effDd = String(effDay).padStart(2, '0');
  const effMm = String(effMonth).padStart(2, '0');
  const effYyyy = String(effYear);
  const effectiveDobFormatted = `${effDd}-${effMm}-${effYyyy}`;

  const genderKey: 'male' | 'female' = jenisKelamin === 'Perempuan' ? 'female' : 'male';

  // 1. Weton Calculation (Anchor: 1970-01-01 = Kamis Wage) menggunakan tanggal efektif Jawa
  const anchorUtc = Date.UTC(1970, 0, 1);
  const diffDays = Math.round((effectiveUtc - anchorUtc) / 86400000);

  const dayOfWeek = effDate.getUTCDay();
  const pasaranIdx = (((3 + diffDays) % 5) + 5) % 5;

  const hariName = HARI_NAMES[dayOfWeek];
  const pasaranName = PASARAN_NAMES[pasaranIdx];
  const neptu = HARI_NEPTU[dayOfWeek] + PASARAN_NEPTU[pasaranIdx];
  const tiboIdx = (neptu - 1) % 5;
  const heroMeta =
    heroOverride && heroOverride !== 'AUTO'
      ? TIBO_HEROES.find((h) => h.archetype === heroOverride) || TIBO_HEROES[tiboIdx]
      : TIBO_HEROES[tiboIdx];
  const heroSlug = heroMeta.archetype.toLowerCase();

  // 2. Numerology Relic Calculation (RELIC-RULES.md) berdasarkan tanggal efektif
  const coreNumber = reduceToSingleDigit(`${effDd}${effMm}${effYyyy}`);
  const surfaceNumber = reduceToSingleDigit(effDd);
  const coreMeta = RELIC_CORES[coreNumber - 1];
  const surfaceMeta = SURFACE_MODIFIERS[surfaceNumber - 1];

  const assetNum = String(getRelicAssetNumber(coreNumber, genderKey, evolution)).padStart(3, '0');
  const genderUpper = genderKey.toUpperCase();
  const corePadded = String(coreNumber).padStart(2, '0');
  const relicUpper = coreMeta.relicId.toUpperCase();

  const relicWebp = `/assets/fortune/relics/01-ASSETS/${coreMeta.folder}/${genderUpper}/${assetNum}_SR_${corePadded}_${relicUpper}_${genderUpper}_${evolution}.webp`;

  // 3. Five-Axis Attributes (Deterministic Core + Surface)
  const attributes: CharacterAttributes = {
    leadership: clampAttr(coreMeta.baseAttr.leadership + surfaceMeta.delta.leadership),
    empathy: clampAttr(coreMeta.baseAttr.empathy + surfaceMeta.delta.empathy),
    creativity: clampAttr(coreMeta.baseAttr.creativity + surfaceMeta.delta.creativity),
    strategy: clampAttr(coreMeta.baseAttr.strategy + surfaceMeta.delta.strategy),
    resilience: clampAttr(coreMeta.baseAttr.resilience + surfaceMeta.delta.resilience),
  };

  // 4. Combined Persona, Strengths, Shadows, Palette, & Symbol
  const surfaceShort = surfaceMeta.character.replace(/^The\s+/i, '');
  const coreShort = coreMeta.archetype.replace(/^The\s+/i, '');
  const heroPersonaName = `The ${surfaceShort} ${coreShort}`;
  const heroPersonaTitle = `${coreMeta.idTitle} • ${surfaceMeta.idCharacter}`;
  const personaDescription = `Perpaduan inti Core ${corePadded} (${coreMeta.archetype}) dengan ekspresi Surface ${String(surfaceNumber).padStart(2, '0')} (${surfaceMeta.character}). Menghadirkan karakter ${heroMeta.archetype} yang memancarkan energi ${coreMeta.energyType.toLowerCase()} dengan sentuhan ${surfaceMeta.modifier.toLowerCase()}.`;

  const palette: PaletteSwatch[] = [
    { name: coreMeta.primaryColors[0], hex: coreMeta.hexPrimary, role: 'Primary', meaning: `Esensi inti ${coreMeta.archetype}` },
    { name: coreMeta.primaryColors[1], hex: coreMeta.hexSecondary, role: 'Secondary', meaning: 'Kedalaman karakter & kestabilan' },
    { name: surfaceMeta.accentName, hex: surfaceMeta.accentHex, role: 'Energy Accent', meaning: `Ekspresi ${surfaceMeta.character}` },
    { name: 'Deep Nusantara', hex: '#0B2746', role: 'Neutral', meaning: 'Ketenangan ruang batin' },
    { name: 'Serawung Gold', hex: '#FFB61B', role: 'Highlight', meaning: 'Cahaya kebersamaan KSI' },
  ];

  const dynamicPrompt = [
    `[NUMEROLOGY UNIVERSE — DYNAMIC HERO & SOUL RELIC PROMPT]`,
    `Subject: ${genderKey === 'female' ? 'Female' : 'Male'} Super-Chibi Collectible Fantasy Hero (${heroMeta.archetype} — ${heroMeta.title} / Tibo ${heroMeta.tibo}, Weton ${hariName} ${pasaranName}).`,
    `Core Identity: CORE ${corePadded} (${coreMeta.archetype}) | SOUL RELIC ${corePadded}: ${coreMeta.relic} (${genderKey === 'male' ? coreMeta.maleForm : coreMeta.femaleForm}) — ${evolution}.`,
    `Surface Expression: SURFACE ${String(surfaceNumber).padStart(2, '0')} (${surfaceMeta.character}) — ${surfaceMeta.modifier}.`,
    `Pose & Aura: Dynamic ${heroMeta.visualTheme.toLowerCase()} stance, ${coreMeta.energyType.toLowerCase()} aura swirling around the equipped ${coreMeta.relic}, Nusantara batik geometric armor trims, ${surfaceMeta.symbolMotif} insignia.`,
    `Color Palette: ${palette.map((c) => `${c.name} (${c.hex})`).join(', ')}.`,
    `Style: Polished 3D-inspired cartoon mascot, oversized expressive sparkling eyes, clean transparent background, cinematic rim lighting, no watermark.`,
  ].join('\n');

  const attrValues = Object.values(attributes).sort((a, b) => b - a);
  const topTwoAvg = Math.round((attrValues[0] + attrValues[1]) / 2);
  const lowTwoAvg = Math.round((attrValues[3] + attrValues[4]) / 2);
  const oppScore = clampAttr(Math.round((attributes.creativity + attributes.strategy + attributes.empathy) / 3));
  const weakScore = clampAttr(Math.round((100 - lowTwoAvg) * 0.85) + 18);
  const threatScore = clampAttr(Math.round((100 - attributes.resilience) * 0.75) + 22);

  const swot: SwotQuadrant[] = [
    {
      code: 'S',
      label: 'Strengths (Kekuatan)',
      score: topTwoAvg,
      points: [
        coreMeta.baseStrength.name,
        `Ekspresi ${surfaceMeta.character}`,
        `Daya Tibo ${heroMeta.tibo} (${heroMeta.archetype})`,
      ],
    },
    {
      code: 'W',
      label: 'Weaknesses (Area Tumbuh)',
      score: weakScore,
      points: [
        coreMeta.baseShadow.name,
        `Ketidakseimbangan saat ${surfaceShort.toLowerCase()} tertekan`,
      ],
    },
    {
      code: 'O',
      label: 'Opportunities (Peluang)',
      score: oppScore,
      points: [
        coreMeta.devPrimary,
        `Peran strategis: ${coreMeta.roles.slice(0, 2).join(' & ')}`,
      ],
    },
    {
      code: 'T',
      label: 'Threats (Tantangan Luar)',
      score: threatScore,
      points: [
        'Perfeksionisme target tanpa jeda pemulihan',
        `Ritme cepat yang menguji ketahanan ${heroMeta.tibo}`,
      ],
    },
  ];

  const universe: NumerologyProfileDetails = {
    heroPersonaName,
    heroPersonaTitle,
    personaDescription,
    signatureAbility: `${coreMeta.relic} — ${surfaceMeta.character} Resonance`,
    recommendedRoles: [...coreMeta.roles],
    attributes,
    swot,
    strengths: [
      {
        name: coreMeta.baseStrength.name,
        description: coreMeta.baseStrength.desc,
        dailyLife: coreMeta.baseStrength.daily,
        developTip: coreMeta.baseStrength.dev,
      },
      {
        name: `Ekspresi ${surfaceMeta.character}`,
        description: `Sentuhan Surface ${String(surfaceNumber).padStart(2, '0')} memperkuat cara tampil yang khas.`,
        dailyLife: `Tampak melalui ${surfaceMeta.modifier.toLowerCase()}.`,
        developTip: 'Gunakan keunikan ini untuk mendukung kolaborasi lintas karakter.',
      },
      {
        name: `Daya Tibo ${heroMeta.tibo} (${heroMeta.archetype})`,
        description: heroMeta.personality,
        dailyLife: `Menghadirkan nuansa ${heroMeta.visualTheme} dalam aktivitas harian.`,
        developTip: 'Selaraskan langkah harian dengan nilai kesadaran dan ketulusan.',
      },
    ],
    shadows: [
      {
        name: coreMeta.baseShadow.name,
        context: coreMeta.baseShadow.ctx,
        management: coreMeta.baseShadow.mgmt,
      },
      {
        name: 'Ketidakseimbangan Ekspresi',
        context: `Muncul saat tekanan membuat sifat ${surfaceShort} mendominasi inti ${coreShort}.`,
        management: 'Luangkan jeda hening untuk kembali menyelaraskan niat dan tindakan.',
      },
      {
        name: 'Perfeksionisme Proses',
        context: 'Muncul ketika target pribadi dikejar tanpa memberi ruang istirahat.',
        management: 'Apresiasi progres kecil dan buka ruang berbagi peran bersama komunitas.',
      },
    ],
    development: {
      primary: coreMeta.devPrimary,
      secondary: `Mengoptimalkan karakter ${surfaceMeta.character} agar selaras dengan energi ${coreMeta.energyType}.`,
      actions: [
        'Seimbangkan ketegasan tujuan dengan ketenangan batin setiap hari.',
        'Latih delegasi dan kolaborasi terbuka bersama Sahabat Roso.',
        'Catat refleksi perkembangan diri dan bagikan karya nyata secara berkala.',
      ],
      reminder: 'Core menentukan esensimu; Surface membentuk ekspresimu; perjalananmu adalah menyelaraskan keduanya.',
    },
    palette,
    symbol: {
      name: `Emblem ${surfaceMeta.symbolMotif} ${coreShort}`,
      description: `Perpaduan simbol ${coreMeta.relic} dengan motif ${surfaceMeta.symbolMotif} berornamen Nusantara.`,
      structure: 'Mandala pentagonal 5 sumbu dengan cincin orbit dan ukiran geometris Jawa.',
      meaning: `Melambangkan ${coreMeta.title} yang bermanifestasi secara ${surfaceMeta.character.toLowerCase()}.`,
    },
    dynamicPrompt,
  };

  return {
    dobFormatted,
    effectiveDobFormatted,
    birthTime,
    shiftedToNextDay,
    genderKey,
    hero: {
      ...heroMeta,
      wetonLabel: `${hariName} ${pasaranName}`,
      neptu,
      avatarWebp: `/assets/fortune/heroes/avatars/${genderKey}/tibo_${heroSlug}_${genderKey}.webp`,
      posterWebp: `/assets/fortune/heroes/posters/${genderKey}/poster_${heroSlug}_${genderKey}.webp`,
    },
    relic: {
      coreNumber,
      surfaceNumber,
      archetype: coreMeta.archetype,
      relicId: coreMeta.relicId,
      relicName: coreMeta.relic,
      relicTitle: coreMeta.title,
      formName: genderKey === 'male' ? coreMeta.maleForm : coreMeta.femaleForm,
      energyType: coreMeta.energyType,
      primaryColors: [...coreMeta.primaryColors],
      surfaceCharacter: surfaceMeta.character,
      surfaceModifier: surfaceMeta.modifier,
      evolution,
      relicWebp,
    },
    universe,
  };
}

/**
 * Memetakan objek FortuneProfile menjadi field flat siap simpan ke Google Sheets (tab Members).
 */
export function buildMemberFortuneFields(fortune: FortuneProfile, jenisKelamin?: 'Laki-laki' | 'Perempuan' | '') {
  const { hero, relic, universe } = fortune;
  const resolvedGender: 'Laki-laki' | 'Perempuan' =
    jenisKelamin === 'Perempuan' || (!jenisKelamin && fortune.genderKey === 'female')
      ? 'Perempuan'
      : 'Laki-laki';
  return {
    weton: `${hero.wetonLabel} (Neptu ${hero.neptu})`,
    hero_tibo: hero.tibo,
    hero_archetype: `${hero.archetype} — ${hero.title}`,
    numerologi_core: String(relic.coreNumber).padStart(2, '0'),
    numerologi_surface: String(relic.surfaceNumber).padStart(2, '0'),
    relic_name: `${relic.relicName} (${relic.formName})`,
    fortune_avatar_url: hero.avatarWebp,
    fortune_relic_url: relic.relicWebp,
    jenis_kelamin: resolvedGender,
    hero_nama: universe.heroPersonaName,
    hero_title: universe.heroPersonaTitle,
    hero_persona_deskripsi: universe.personaDescription,
    hero_kemampuan_utama: universe.signatureAbility,
    hero_peran_rekomendasi: universe.recommendedRoles.join(', '),
    core_archetype: `CORE ${String(relic.coreNumber).padStart(2, '0')} — ${relic.archetype}`,
    core_relic_title: relic.relicTitle,
    surface_character: `SURFACE ${String(relic.surfaceNumber).padStart(2, '0')} — ${relic.surfaceCharacter}`,
    surface_manifestation: relic.surfaceModifier,
    relic_form: relic.formName,
    relic_energy_type: relic.energyType,
    relic_evolution: relic.evolution,
    attr_leadership: universe.attributes.leadership,
    attr_empathy: universe.attributes.empathy,
    attr_creativity: universe.attributes.creativity,
    attr_strategy: universe.attributes.strategy,
    attr_resilience: universe.attributes.resilience,
    kekuatan_utama: universe.strengths.map((s) => `${s.name}: ${s.description}`).join(' | '),
    potensi_bayangan: universe.shadows.map((sh) => `${sh.name}: ${sh.context}`).join(' | '),
    arah_pengembangan: `Utama: ${universe.development.primary} | Sekunder: ${universe.development.secondary} | Aksi: ${universe.development.actions.join('; ')}`,
    warna_palet: universe.palette.map((c) => `${c.name} (${c.hex})`).join(', '),
    simbol_persona: `${universe.symbol.name} — ${universe.symbol.meaning}`,
    hero_prompt: universe.dynamicPrompt,
    jam_lahir: fortune.birthTime,
    hari_lahir_efektif: fortune.effectiveDobFormatted,
    swot_ringkasan: universe.swot
      .map((q) => `[${q.code}] ${q.label} (${q.score}%): ${q.points.join('; ')}`)
      .join(' | '),
  };
}
