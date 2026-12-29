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

export interface FortuneProfile {
  dobFormatted: string; // HH-BB-TTTT
  genderKey: 'male' | 'female';
  hero: HeroInterpretation;
  relic: RelicInterpretation;
}

const HARI_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const;
const HARI_NEPTU = [5, 4, 3, 7, 8, 6, 9] as const;

const PASARAN_NAMES = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'] as const;
const PASARAN_NEPTU = [5, 9, 7, 4, 8] as const;

const TIBO_HEROES: Array<{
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
    relicId: 'aegis_dominion',
    relic: 'Aegis Dominion',
    title: 'The Sovereign Protector',
    maleForm: 'Dominion Gauntlet',
    femaleForm: 'Aegis Halo',
    primaryColors: ['royal gold', 'deep cobalt'],
    energyType: 'protective radiance',
  },
  {
    core: 2,
    folder: '02-NURTURER',
    archetype: 'The Nurturer',
    relicId: 'celestial_lotus',
    relic: 'Celestial Lotus',
    title: 'The Heart of Compassion',
    maleForm: 'Lotus Scepter',
    femaleForm: 'Seraphic Lotus Fan',
    primaryColors: ['rose pink', 'pearl white'],
    energyType: 'healing light',
  },
  {
    core: 3,
    folder: '03-DEVOTEE',
    archetype: 'The Devotee',
    relicId: 'harmonic_twin',
    relic: 'Harmonic Twin',
    title: 'The Resonance of Unity',
    maleForm: 'Resonance Bracers',
    femaleForm: 'Harmony Rings',
    primaryColors: ['amethyst', 'luminous aqua'],
    energyType: 'harmonic resonance',
  },
  {
    core: 4,
    folder: '04-ARCHITECT',
    archetype: 'The Architect',
    relicId: 'titan_forge',
    relic: 'Titan Forge',
    title: 'The Master of Structure',
    maleForm: 'Titan Energy Hammer',
    femaleForm: 'Architect Matrix',
    primaryColors: ['forged bronze', 'ember orange'],
    energyType: 'forge energy',
  },
  {
    core: 5,
    folder: '05-MAVERICK',
    archetype: 'The Maverick',
    relicId: 'chaos_drive',
    relic: 'Chaos Drive',
    title: 'The Unbound Catalyst',
    maleForm: 'Chaos Disc',
    femaleForm: 'Velocity Ribbons',
    primaryColors: ['electric teal', 'vivid magenta'],
    energyType: 'kinetic flux',
  },
  {
    core: 6,
    folder: '06-VISIONARY',
    archetype: 'The Visionary',
    relicId: 'infinity_prism',
    relic: 'Infinity Prism',
    title: 'The Mind Beyond Reality',
    maleForm: 'Quantum Lens',
    femaleForm: 'Astral Diadem',
    primaryColors: ['iridescent violet', 'cosmic blue'],
    energyType: 'refracted astral light',
  },
  {
    core: 7,
    folder: '07-PHILOSOPHER',
    archetype: 'The Philosopher',
    relicId: 'akasha_codex',
    relic: 'Akasha Codex',
    title: 'The Keeper of Ancient Wisdom',
    maleForm: 'Akasha Staff',
    femaleForm: 'Oracle Codex',
    primaryColors: ['antique gold', 'midnight indigo'],
    energyType: 'ancient arcana',
  },
  {
    core: 8,
    folder: '08-SEEKER',
    archetype: 'The Seeker',
    relicId: 'truth_engine',
    relic: 'Truth Engine',
    title: 'The Eternal Seeker',
    maleForm: 'Chronos Compass',
    femaleForm: 'Oracle Pendulum',
    primaryColors: ['silver', 'sapphire blue'],
    energyType: 'revealing precision',
  },
  {
    core: 9,
    folder: '09-FULFILLED',
    archetype: 'The Fulfilled',
    relicId: 'nirvana_core',
    relic: 'Nirvana Core',
    title: 'The Essence of Completion',
    maleForm: 'Solar Singularity',
    femaleForm: 'Nirvana Halo',
    primaryColors: ['sun gold', 'soft white'],
    energyType: 'balanced cosmic radiance',
  },
] as const;

const SURFACE_MODIFIERS = [
  { surface: 1, character: 'Sovereign', modifier: 'Aksen dominan, detail agung, titik fokus kuat' },
  { surface: 2, character: 'Empathic', modifier: 'Pendar lembut, nuansa penyembuhan, lengkung halus' },
  { surface: 3, character: 'Harmonious', modifier: 'Geometri berpasangan, cincin terhubung, pola selaras' },
  { surface: 4, character: 'Structured', modifier: 'Garis presisi, detail modular, geometri sistematis' },
  { surface: 5, character: 'Adaptive', modifier: 'Kurva dinamis, elemen fleksibel, jejak gerak' },
  { surface: 6, character: 'Imaginative', modifier: 'Formasi kristal kreatif, bias cahaya astral' },
  { surface: 7, character: 'Philosophical', modifier: 'Simbol kuno, ukiran mistis, pola kebijaksanaan' },
  { surface: 8, character: 'Truthbound', modifier: 'Indikator presisi, simbol penyingkap kebenaran' },
  { surface: 9, character: 'Transcendent', modifier: 'Orbit seimbang, pendar kosmik luas nan tenang' },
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

function getRelicAssetNumber(core: number, genderKey: 'male' | 'female', evo: EvolutionStage): number {
  const evoOffset = evo === 'DORMANT' ? 1 : evo === 'AWAKENED' ? 2 : 3;
  const genderOffset = genderKey === 'male' ? 0 : 3;
  return (core - 1) * 6 + genderOffset + evoOffset;
}

/**
 * Menghitung Hero (Weton -> Tibo Panca Jiwa) dan Soul Relic (Numerologi 1-9)
 * secara deterministik dari Tanggal Lahir (HH-BB-TTTT) & Gender profil.
 */
export function computeFortuneProfile(
  day: number,
  month: number,
  year: number,
  jenisKelamin: 'Laki-laki' | 'Perempuan' | '',
  evolution: EvolutionStage = 'AWAKENED'
): FortuneProfile {
  const safeDay = Math.max(1, Math.min(31, day || 1));
  const safeMonth = Math.max(1, Math.min(12, month || 1));
  const safeYear = Math.max(1930, Math.min(2020, year || 1998));

  const dd = String(safeDay).padStart(2, '0');
  const mm = String(safeMonth).padStart(2, '0');
  const yyyy = String(safeYear);
  const dobFormatted = `${dd}-${mm}-${yyyy}`;

  const genderKey: 'male' | 'female' = jenisKelamin === 'Perempuan' ? 'female' : 'male';

  // 1. Weton Calculation (Anchor: 1970-01-01 = Kamis Wage)
  const targetUtc = Date.UTC(safeYear, safeMonth - 1, safeDay);
  const anchorUtc = Date.UTC(1970, 0, 1);
  const diffDays = Math.round((targetUtc - anchorUtc) / 86400000);

  const dayOfWeek = new Date(targetUtc).getUTCDay();
  const pasaranIdx = (((3 + diffDays) % 5) + 5) % 5;

  const hariName = HARI_NAMES[dayOfWeek];
  const pasaranName = PASARAN_NAMES[pasaranIdx];
  const neptu = HARI_NEPTU[dayOfWeek] + PASARAN_NEPTU[pasaranIdx];
  const tiboIdx = (neptu - 1) % 5;
  const heroMeta = TIBO_HEROES[tiboIdx];
  const heroSlug = heroMeta.archetype.toLowerCase();

  // 2. Numerology Relic Calculation (RELIC-RULES.md)
  const coreNumber = reduceToSingleDigit(`${dd}${mm}${yyyy}`);
  const surfaceNumber = reduceToSingleDigit(dd);
  const coreMeta = RELIC_CORES[coreNumber - 1];
  const surfaceMeta = SURFACE_MODIFIERS[surfaceNumber - 1];

  const assetNum = String(getRelicAssetNumber(coreNumber, genderKey, evolution)).padStart(3, '0');
  const genderUpper = genderKey.toUpperCase();
  const corePadded = String(coreNumber).padStart(2, '0');
  const relicUpper = coreMeta.relicId.toUpperCase();

  const relicWebp = `/assets/fortune/relics/01-ASSETS/${coreMeta.folder}/${genderUpper}/${assetNum}_SR_${corePadded}_${relicUpper}_${genderUpper}_${evolution}.webp`;

  return {
    dobFormatted,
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
  };
}
