'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  CheckCircle2,
  Compass,
  Globe,
  Hash,
  Heart,
  Layers,
  Mail,
  MapPin,
  Mic,
  Phone,
  Send,
  Share2,
  Smile,
  Sparkles,
  Store,
  User,
  X,
} from 'lucide-react';
import { AvatarPreview } from '@/components/join/AvatarPreview';
import { InterestTagger } from '@/components/join/InterestTagger';
import { API_BASE, fetchPublicConfig } from '@/lib/api';
import { swalCloseLoading, swalError, swalShowLoadingProgress, swalSuccess, swalWarning } from '@/lib/swal';
import { PhoneInputWithCountry } from '@/components/ui/PhoneInputWithCountry';
import { JoinFormSkeleton } from '@/components/ui/Skeleton';
import { DobSlotDial } from '@/components/join/FortuneAvatarSection';

const StepLoadingBox = () => (
  <div className="h-44 w-full animate-pulse rounded-2xl bg-slate-200/70 dark:bg-white/10" />
);

const HudMapNavigator = dynamic(
  () => import('@/components/join/HudMapNavigator').then((m) => m.HudMapNavigator),
  { ssr: false, loading: StepLoadingBox }
);
const RichTextEditor = dynamic(
  () => import('@/components/join/RichTextEditor').then((m) => m.RichTextEditor),
  { ssr: false, loading: StepLoadingBox }
);
const DoodleCanvas = dynamic(
  () => import('@/components/join/DoodleCanvas').then((m) => m.DoodleCanvas),
  { ssr: false, loading: StepLoadingBox }
);
const VoiceRecorderWaveform = dynamic(
  () => import('@/components/join/VoiceRecorderWaveform').then((m) => m.VoiceRecorderWaveform),
  { ssr: false, loading: StepLoadingBox }
);
const AgeTallyGalaxy = dynamic(
  () => import('@/components/join/AgeTallyGalaxy').then((m) => m.AgeTallyGalaxy),
  { ssr: false, loading: StepLoadingBox }
);
const FortuneAvatarReveal = dynamic(
  () => import('@/components/join/FortuneAvatarSection').then((m) => m.FortuneAvatarReveal),
  { ssr: false, loading: StepLoadingBox }
);
const PersonaCard = dynamic(
  () => import('@/components/join/PersonaCard').then((m) => m.PersonaCard),
  { ssr: false, loading: StepLoadingBox }
);
import {
  CalloutFloatingBanner,
  FacebookLogo,
  GmailLogo,
  InstagramLogo,
  InterestFloatingCluster,
  MagnifierFloatingBanner,
  ProductivityFloatingCluster,
  ShopeeLogo,
  SpiritualRoadFloatingBanner,
  ThreadsLogo,
  TokopediaLogo,
  UsahaFloatingCluster,
  WebsiteFloatingIcon,
  XLogo,
} from '@/components/join/StepFloatingVisuals';
import { buildMemberFortuneFields, FortuneProfile } from '@/lib/fortuneAvatars';
import { generatePersonaCardPngBase64 } from '@/components/join/PersonaCard';

export interface JourneyFormData {
  nama_lengkap: string;
  nama_panggilan: string;
  jenis_kelamin: 'Laki-laki' | 'Perempuan' | '';
  usia: string;
  asal_daerah: string;
  koordinat_hud: string;
  no_whatsapp: string;
  email: string;
  sosmed_ig: string;
  sosmed_x: string;
  sosmed_fb: string;
  sosmed_threads: string;
  web_karya: string;
  sumber_kenal: string;
  referal_oleh: string;
  tahun_gabung: string;
  kesan_html: string;
  perjalanan_spiritual_teks: string;
  doodle_tujuan_teks: string;
  interest_tags: string[];
  kategori_kegiatan: string;
  nama_wadah: string;
  tujuan_goals: string;
  usaha_ig: string;
  usaha_tokped: string;
  usaha_shopee: string;
  usaha_web: string;
  usaha_alamat_toko: string;
  doodle_kesan_base64: string;
  doodle_tujuan_base64: string;
  voice_audio_base64: string;
  voice_durasi_detik: number;
  avatar_webp_base64: string;
  tanggal_lahir: string;
  weton: string;
  hero_tibo: string;
  hero_archetype: string;
  numerologi_core: string;
  numerologi_surface: string;
  relic_name: string;
  fortune_avatar_url: string;
  fortune_relic_url: string;
  hero_nama: string;
  hero_title: string;
  hero_persona_deskripsi: string;
  hero_kemampuan_utama: string;
  hero_peran_rekomendasi: string;
  core_archetype: string;
  core_relic_title: string;
  surface_character: string;
  surface_manifestation: string;
  relic_form: string;
  relic_energy_type: string;
  relic_evolution: string;
  attr_leadership: number;
  attr_empathy: number;
  attr_creativity: number;
  attr_strategy: number;
  attr_resilience: number;
  kekuatan_utama: string;
  potensi_bayangan: string;
  arah_pengembangan: string;
  warna_palet: string;
  simbol_persona: string;
  hero_prompt: string;
  jam_lahir: string;
  hari_lahir_efektif: string;
  swot_ringkasan: string;
}

const INITIAL_DATA: JourneyFormData = {
  nama_lengkap: '',
  nama_panggilan: '',
  jenis_kelamin: '',
  usia: '',
  asal_daerah: '',
  koordinat_hud: '',
  no_whatsapp: '',
  email: '',
  sosmed_ig: '',
  sosmed_x: '',
  sosmed_fb: '',
  sosmed_threads: '',
  web_karya: '',
  sumber_kenal: 'Instagram',
  referal_oleh: '',
  tahun_gabung: '2026',
  kesan_html: '',
  perjalanan_spiritual_teks: '',
  doodle_tujuan_teks: '',
  interest_tags: [],
  kategori_kegiatan: 'Bisnis / Berwirausaha',
  nama_wadah: '',
  tujuan_goals: '',
  usaha_ig: '',
  usaha_tokped: '',
  usaha_shopee: '',
  usaha_web: '',
  usaha_alamat_toko: '',
  doodle_kesan_base64: '',
  doodle_tujuan_base64: '',
  voice_audio_base64: '',
  voice_durasi_detik: 0,
  avatar_webp_base64: '',
  tanggal_lahir: '17-08-1998',
  weton: '',
  hero_tibo: '',
  hero_archetype: '',
  numerologi_core: '',
  numerologi_surface: '',
  relic_name: '',
  fortune_avatar_url: '',
  fortune_relic_url: '',
  hero_nama: '',
  hero_title: '',
  hero_persona_deskripsi: '',
  hero_kemampuan_utama: '',
  hero_peran_rekomendasi: '',
  core_archetype: '',
  core_relic_title: '',
  surface_character: '',
  surface_manifestation: '',
  relic_form: '',
  relic_energy_type: '',
  relic_evolution: '',
  attr_leadership: 0,
  attr_empathy: 0,
  attr_creativity: 0,
  attr_strategy: 0,
  attr_resilience: 0,
  kekuatan_utama: '',
  potensi_bayangan: '',
  arah_pengembangan: '',
  warna_palet: '',
  simbol_persona: '',
  hero_prompt: '',
  jam_lahir: '08:00',
  hari_lahir_efektif: '',
  swot_ringkasan: '',
};

const TOTAL_STEPS = 14;

function isStepComplete(idx: number, form: JourneyFormData): boolean {
  switch (idx) {
    case 0:
      return Boolean(form.nama_lengkap.trim() && form.nama_panggilan.trim() && form.jenis_kelamin);
    case 1:
      return Boolean(form.tanggal_lahir.trim());
    case 2:
      return Boolean(form.usia.trim());
    case 3:
      return Boolean(form.asal_daerah.trim());
    case 4:
      return Boolean(form.no_whatsapp.trim() && form.email.trim());
    case 5:
      return Boolean(
        form.sosmed_ig.trim() ||
          form.sosmed_x.trim() ||
          form.sosmed_fb.trim() ||
          form.sosmed_threads.trim() ||
          form.web_karya.trim()
      );
    case 6:
      return Boolean(form.sumber_kenal.trim());
    case 7:
      return Boolean(form.kesan_html.replace(/<[^>]*>/g, '').trim() || form.doodle_kesan_base64);
    case 8:
      return Boolean(form.perjalanan_spiritual_teks.trim() || form.voice_audio_base64);
    case 9:
      return Boolean(form.doodle_tujuan_teks.trim() || form.doodle_tujuan_base64);
    case 10:
      return form.interest_tags.length > 0;
    case 11:
      return Boolean(form.kategori_kegiatan.trim() && (form.nama_wadah.trim() || form.tujuan_goals.trim()));
    case 12:
      return Boolean(
        form.usaha_ig.trim() ||
          form.usaha_tokped.trim() ||
          form.usaha_shopee.trim() ||
          form.usaha_web.trim() ||
          form.usaha_alamat_toko.trim()
      );
    case 13:
      return Boolean(form.hero_archetype && form.relic_name);
    default:
      return false;
  }
}

const STEP_LABELS = [
  '1. Kenalan Yuk',
  '2. Tanggal Lahir (Slot Dial)',
  '3. Usia & Bima Sakti',
  '4. Asal Daerah (Peta)',
  '5. WhatsApp & Email',
  '6. Jejak Digital',
  '7. Awal Pertemuan',
  '8. Kesan & Doodle',
  '9. Perjalanan Spiritual',
  '10. Harapan TopoRoso',
  '11. Minat & Ketertarikan',
  '12. Produktivitas',
  '13. Etalase Karya',
  '14. Fortune Hero & Relics',
];

function buildNormalizedWhatsapp(dial: string, rawLocal: string): string {
  const digits = rawLocal.replace(/\D/g, '').replace(/^0+/, '');
  return digits ? `${dial}${digits}` : '';
}

export default function JoinSerawungPage() {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [form, setForm] = useState<JourneyFormData>(INITIAL_DATA);
  const [countryDial, setCountryDial] = useState('+62');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  function updateField<K extends keyof JourneyFormData>(key: K, val: JourneyFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  function nextStep() {
    if (step < TOTAL_STEPS - 1) setStep((s) => s + 1);
  }

  function prevStep() {
    if (step > 0) setStep((s) => s - 1);
  }

  const completedSteps = STEP_LABELS.map((_, idx) => isStepComplete(idx, form));
  const completedCount = completedSteps.filter(Boolean).length;
  const completionPct = Math.round((completedCount / TOTAL_STEPS) * 100);

  async function handleSubmit() {
    if (!form.nama_lengkap.trim() || !form.no_whatsapp.trim()) {
      setSubmitError('Nama lengkap dan nomor WhatsApp wajib diisi.');
      await swalWarning('Data Belum Lengkap', 'Nama lengkap dan nomor WhatsApp wajib diisi.');
      return;
    }

    setSubmitting(true);
    setSubmitError('');

    let progressTimer: ReturnType<typeof setInterval> | null = null;
    try {
      swalShowLoadingProgress(
        'Memproses Journey Roso...',
        '1/4 • Merender Kartu Anggota HD (.PNG)...',
        25
      );
      const normalizedWa = buildNormalizedWhatsapp(countryDial, form.no_whatsapp);
      const tempId = `SRW-${Date.now().toString(36).toUpperCase()}`;
      const pubCfg = await fetchPublicConfig();
      const kartuPngBase64 = await generatePersonaCardPngBase64({
        memberId: tempId,
        namaLengkap: form.nama_lengkap,
        namaPanggilan: form.nama_panggilan,
        asalDaerah: form.asal_daerah,
        noWhatsapp: normalizedWa,
        kategoriKegiatan: form.kategori_kegiatan,
        namaWadah: form.nama_wadah,
        interestTags: form.interest_tags,
        avatarUrl: form.avatar_webp_base64,
        tanggalLahir: form.tanggal_lahir,
        weton: form.weton,
        heroTitle: form.hero_archetype,
        heroAvatarUrl: form.fortune_avatar_url,
        relicTitle: form.relic_name,
        relicUrl: form.fortune_relic_url,
        socialMedia: {
          instagram: form.sosmed_ig,
          facebook: form.sosmed_fb,
          x: form.sosmed_x,
          threads: form.sosmed_threads,
          website: form.web_karya,
        },
        registrationDate: new Date().toISOString().slice(0, 10),
        templateUrl: pubCfg.card_template_url || undefined,
        layout: pubCfg.card_template_layout || undefined,
      });

      swalShowLoadingProgress(
        'Mengunggah Media & Data...',
        '2/4 • Mengunggah Avatar, Doodle & Audio ke Google Drive...',
        55
      );

      let livePct = 58;
      progressTimer = setInterval(() => {
        livePct = Math.min(90, livePct + 4);
        swalShowLoadingProgress(
          'Menyimpan ke Database KSI...',
          '3/4 • Mencatat Persona Lengkap & Mengirim Email Kartu...',
          livePct
        );
      }, 900);

      const res = await fetch(`${API_BASE}/api/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          member: {
            ...form,
            id: tempId,
            avatar_seed: form.jenis_kelamin || form.nama_panggilan,
            no_whatsapp: normalizedWa,
            interest_tags_csv: form.interest_tags.join(', '),
          },
          doodle_kesan_base64: form.doodle_kesan_base64 || undefined,
          doodle_tujuan_base64: form.doodle_tujuan_base64 || undefined,
          voice_audio_base64: form.voice_audio_base64 || undefined,
          avatar_webp_base64: form.avatar_webp_base64 || undefined,
          kartu_anggota_base64: kartuPngBase64 || undefined,
          kartu_mime_type: 'image/png',
        }),
      });
      if (progressTimer) clearInterval(progressTimer);
      const json = (await res.json()) as { ok?: boolean; data?: { id?: string }; error?: string };
      if (!res.ok || !json.ok) {
        swalCloseLoading();
        const msg = json.error || 'Gagal mengirim formulir.';
        setSubmitError(msg);
        await swalError('Gagal Mengirim', msg);
      } else {
        swalShowLoadingProgress(
          'Hampir Selesai!',
          '4/4 • Kartu Anggota Sahabat Roso siap ditampilkan...',
          100
        );
        await new Promise((r) => setTimeout(r, 450));
        swalCloseLoading();
        setSubmittedId(json.data?.id || tempId);
        await swalSuccess(
          `Selamat Datang, ${form.nama_panggilan || form.nama_lengkap}!`,
          'Data Journey Roso & Fortune Avatars berhasil disimpan ke Google Sheets & Drive.'
        );
      }
    } catch {
      if (progressTimer) clearInterval(progressTimer);
      swalCloseLoading();
      const msg = 'Koneksi ke server API gagal. Pastikan backend aktif.';
      setSubmitError(msg);
      await swalError('Koneksi Gagal', msg);
    } finally {
      if (progressTimer) clearInterval(progressTimer);
      setSubmitting(false);
    }
  }

  const sectionLabel =
    step <= 5
      ? 'Section 1 • Saling Kenal Saling Sapa'
      : step <= 10
        ? 'Section 2 • Journey on Serawung Roso'
        : 'Section 3 • Kegiatan Produktivitasmu & Fortune Avatars';

  const progressPct = Math.round(((step + 1) / TOTAL_STEPS) * 100);

  if (submittedId) {
    const normalizedWa = buildNormalizedWhatsapp(countryDial, form.no_whatsapp);

    return (
      <div className="mx-auto max-w-5xl px-3 sm:px-6 py-8 sm:py-10 space-y-6">
        <div className="ksi-card p-5 flex items-center gap-3">
          <CheckCircle2 className="h-8 w-8 shrink-0 text-ksi-teal dark:text-emerald-400" aria-hidden="true" />
          <div>
            <h1 className="font-heading text-xl font-extrabold text-ksi-navy dark:text-white">
              Selamat Datang di Ruang Serawung, {form.nama_panggilan || form.nama_lengkap}!
            </h1>
            <p className="text-xs text-ksi-slate dark:text-slate-300">
              Data Journey Roso tersimpan ke Google Sheets &amp; Drive.
              {form.email && ` Kartu keanggotaan juga dikirim otomatis ke ${form.email}.`}
            </p>
          </div>
        </div>

        <PersonaCard
          memberId={submittedId}
          namaLengkap={form.nama_lengkap}
          namaPanggilan={form.nama_panggilan}
          asalDaerah={form.asal_daerah}
          noWhatsapp={normalizedWa}
          kategoriKegiatan={form.kategori_kegiatan}
          namaWadah={form.nama_wadah}
          interestTags={form.interest_tags}
          email={form.email}
          avatarUrl={form.avatar_webp_base64}
          tanggalLahir={form.tanggal_lahir}
          weton={form.weton}
          heroTitle={form.hero_archetype}
          heroAvatarUrl={form.fortune_avatar_url}
          relicTitle={form.relic_name}
          relicUrl={form.fortune_relic_url}
          socialMedia={{
            instagram: form.sosmed_ig,
            facebook: form.sosmed_fb,
            x: form.sosmed_x,
            threads: form.sosmed_threads,
            website: form.web_karya,
          }}
          registrationDate={new Date().toISOString().slice(0, 10)}
        />
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`mx-auto px-3 pb-24 pt-3 sm:px-6 sm:pb-28 sm:pt-6 transition-all duration-300 ${
          step === 13 ? 'max-w-6xl' : 'max-w-3xl'
        }`}
      >
        {/* Sticky Header: Progress & Section Indicator */}
        <div className="sticky top-[60px] sm:top-[65px] z-30 mb-3.5 sm:mb-6 rounded-2xl border border-white/60 bg-white/85 px-3 py-2.5 sm:px-4 sm:py-3 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-ksi-deep/85">
          <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold">
            <span className="truncate text-ksi-navy dark:text-ksi-gold">{sectionLabel}</span>
            <div className="flex shrink-0 items-center gap-1.5">
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-300">
                Terisi {completedCount}/{TOTAL_STEPS} ({completionPct}%)
              </span>
              <button
                type="button"
                onClick={() => setSheetOpen(true)}
                className="rounded-full bg-ksi-softBlue px-2.5 py-0.5 text-[11px] font-bold text-ksi-navy hover:bg-ksi-softGold dark:bg-white/10 dark:text-ksi-gold"
              >
                Langkah {step + 1}/{TOTAL_STEPS} ▾
              </button>
            </div>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-ksi-softBlue dark:bg-white/10" aria-label={`Completion ${completionPct}%`}>
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-ksi-gold"
              initial={false}
              animate={{ width: `${Math.max(completionPct, progressPct * 0.15)}%` }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            />
          </div>
        </div>

        {/* Typeform Slide Card (Skeleton saat initial hydrate) */}
        <div className="ksi-card min-h-[320px] sm:min-h-[420px] flex flex-col justify-between overflow-hidden p-4 sm:p-8 lg:p-10">
          {!mounted ? (
            <JoinFormSkeleton />
          ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="space-y-4 sm:space-y-6"
            >
          {/* STEP 0: Nama Lengkap, Panggilan, Gender (Icon Besar), & Avatar */}
          {step === 0 && (
            <>
              <div className="flex items-center gap-2.5 text-ksi-navy dark:text-ksi-gold">
                <User className="h-6 w-6" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Kenalan Yuk</span>
              </div>
              <h1 className="font-heading text-2xl font-extrabold text-ksi-navy dark:text-white sm:text-4xl">
                Siapa nama lengkap &amp; panggilan akrabmu?
              </h1>
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  value={form.nama_lengkap}
                  onChange={(e) => updateField('nama_lengkap', e.target.value)}
                  placeholder="Nama Lengkap"
                  className="ksi-input py-4 text-base"
                />
                <input
                  type="text"
                  value={form.nama_panggilan}
                  onChange={(e) => updateField('nama_panggilan', e.target.value)}
                  placeholder="Nama Panggilan"
                  className="ksi-input py-4 text-base"
                />
              </div>

              {/* Pilihan Besar Laki-laki atau Perempuan (Vecteezy 3D PNG) */}
              <div className="grid grid-cols-2 gap-4">
                <motion.button
                  type="button"
                  whileHover={{ y: -4, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => updateField('jenis_kelamin', 'Laki-laki')}
                  className={`group flex flex-col items-center justify-center gap-2.5 rounded-2xl border-2 p-4 transition-colors duration-200 ${
                    form.jenis_kelamin === 'Laki-laki'
                      ? 'border-ksi-gold bg-ksi-ocean text-white shadow-lg shadow-ksi-navy/25'
                      : 'border-white/70 bg-white/80 text-ksi-navy hover:border-ksi-royal/40 dark:border-white/15 dark:bg-white/5 dark:text-white'
                  }`}
                >
                  <img
                    src="https://static.vecteezy.com/system/resources/thumbnails/086/630/988/small/smiling-3d-male-avatar-with-glasses-free-png.png"
                    alt="Laki-laki"
                    className="h-20 w-20 object-contain transition-transform group-hover:scale-110"
                  />
                  <span className="font-heading text-base font-bold">Laki-laki</span>
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ y: -4, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => updateField('jenis_kelamin', 'Perempuan')}
                  className={`group flex flex-col items-center justify-center gap-2.5 rounded-2xl border-2 p-4 transition-colors duration-200 ${
                    form.jenis_kelamin === 'Perempuan'
                      ? 'border-ksi-gold bg-ksi-ocean text-white shadow-lg shadow-ksi-navy/25'
                      : 'border-white/70 bg-white/80 text-ksi-navy hover:border-ksi-royal/40 dark:border-white/15 dark:bg-white/5 dark:text-white'
                  }`}
                >
                  <img
                    src="https://static.vecteezy.com/system/resources/thumbnails/059/636/429/small/3d-cartoon-character-female-avatar-with-orange-hair-and-gray-shirt-on-transparent-background-png.png"
                    alt="Perempuan"
                    className="h-20 w-20 object-contain transition-transform group-hover:scale-110"
                  />
                  <span className="font-heading text-base font-bold">Perempuan</span>
                </motion.button>
              </div>

              <AvatarPreview
                nickname={form.nama_panggilan}
                gender={form.jenis_kelamin}
                onAvatarWebp={(webp) => updateField('avatar_webp_base64', webp)}
              />
            </>
          )}

          {/* STEP 1: Tanggal Lahir (Slot Dial HH-BB-TTTT + Auto-Fill Usia) */}
          {step === 1 && (
            <>
              <div className="flex items-center gap-2.5 text-ksi-navy dark:text-ksi-gold">
                <Sparkles className="h-6 w-6" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">
                  Tanggal Lahir
                </span>
              </div>
              <h2 className="font-heading text-2xl font-extrabold text-ksi-navy dark:text-white sm:text-4xl">
                Kapan tanggal lahirmu?
              </h2>
              <DobSlotDial
                value={form.tanggal_lahir}
                birthTime={form.jam_lahir}
                jenisKelamin={form.jenis_kelamin}
                onChange={({ dob, age, fortune }) => {
                  setForm((prev) => ({
                    ...prev,
                    tanggal_lahir: dob,
                    usia: String(age),
                    ...buildMemberFortuneFields(fortune, prev.jenis_kelamin),
                  }));
                }}
              />
            </>
          )}

          {/* STEP 2: Usia (Auto-filled dari Tanggal Lahir) */}
          {step === 2 && (
            <div className="flex flex-col items-center text-center space-y-5 py-2">
              <div className="inline-flex items-center gap-2 text-ksi-navy dark:text-ksi-gold">
                <Smile className="h-6 w-6" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Usia</span>
              </div>
              <h2 className="font-heading text-2xl font-extrabold text-ksi-navy dark:text-white sm:text-4xl">
                Berapa usiamu saat ini?
              </h2>
              <AgeTallyGalaxy
                value={form.usia}
                onChange={(val) => updateField('usia', val)}
              />
            </div>
          )}

          {/* STEP 3: Asal Daerah + HUD Map */}
          {step === 3 && (
            <>
              <div className="flex items-center gap-2.5 text-ksi-navy dark:text-ksi-gold">
                <MapPin className="h-6 w-6" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Lokasi</span>
              </div>
              <h2 className="font-heading text-2xl font-extrabold text-ksi-navy dark:text-white sm:text-3xl">
                Dari daerah mana kamu berasal?
              </h2>
              <HudMapNavigator
                value={form.asal_daerah}
                onChange={(name, coords) => {
                  updateField('asal_daerah', name);
                  updateField('koordinat_hud', coords);
                }}
              />
            </>
          )}

          {/* STEP 4: WhatsApp & Email */}
          {step === 4 && (
            <>
              <div className="flex items-center gap-2.5 text-ksi-navy dark:text-ksi-gold">
                <Phone className="h-6 w-6" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Kontak</span>
              </div>
              <h2 className="font-heading text-2xl font-extrabold text-ksi-navy dark:text-white sm:text-3xl">
                Nomor WhatsApp &amp; Alamat Email aktifmu?
              </h2>
              <div className="space-y-4">
                <PhoneInputWithCountry
                  countryDial={countryDial}
                  onCountryDialChange={setCountryDial}
                  value={form.no_whatsapp}
                  onChange={(val) => updateField('no_whatsapp', val)}
                  placeholder="812-4567-890"
                />

                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2">
                    <GmailLogo className="h-5 w-5" />
                  </span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="email@kamu.com (untuk auto-send kartu anggota)"
                    className="ksi-input py-3.5 pl-12"
                  />
                </div>
              </div>
            </>
          )}

          {/* STEP 5: Sosial Media Pribadi */}
          {step === 5 && (
            <>
              <div className="flex items-center gap-2.5 text-ksi-navy dark:text-ksi-gold">
                <Share2 className="h-6 w-6" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Jejak Digital</span>
              </div>
              <h2 className="font-heading text-2xl font-extrabold text-ksi-navy dark:text-white sm:text-3xl">
                Sosial Media &amp; Web Karya Pribadimu
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2">
                    <InstagramLogo className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    value={form.sosmed_ig}
                    onChange={(e) => updateField('sosmed_ig', e.target.value)}
                    placeholder="Instagram (@username)"
                    className="ksi-input pl-10"
                  />
                </div>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-900 dark:text-white">
                    <XLogo className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    value={form.sosmed_x}
                    onChange={(e) => updateField('sosmed_x', e.target.value)}
                    placeholder="X / Twitter (@username)"
                    className="ksi-input pl-10"
                  />
                </div>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2">
                    <FacebookLogo className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    value={form.sosmed_fb}
                    onChange={(e) => updateField('sosmed_fb', e.target.value)}
                    placeholder="Facebook (URL / Nama)"
                    className="ksi-input pl-10"
                  />
                </div>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-900 dark:text-white">
                    <ThreadsLogo className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    value={form.sosmed_threads}
                    onChange={(e) => updateField('sosmed_threads', e.target.value)}
                    placeholder="Threads (@username)"
                    className="ksi-input pl-10"
                  />
                </div>
                <div className="relative sm:col-span-2">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2">
                    <WebsiteFloatingIcon />
                  </span>
                  <input
                    type="url"
                    value={form.web_karya}
                    onChange={(e) => updateField('web_karya', e.target.value)}
                    placeholder="Website / Portofolio Karya (https://...)"
                    className="ksi-input pl-10"
                  />
                </div>
              </div>
            </>
          )}

          {/* STEP 6: Darimana Kenal Serawung Roso */}
          {step === 6 && (
            <>
              <div className="flex items-center gap-2.5 text-ksi-navy dark:text-ksi-gold">
                <Compass className="h-6 w-6" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Awal Pertemuan</span>
              </div>
              <h2 className="font-heading text-2xl font-extrabold text-ksi-navy dark:text-white sm:text-3xl">
                Darimana kamu mengenal Serawung Roso /{' '}
                <span className="text-slate-950 dark:text-white">Topo</span>
                <span className="text-amber-400">Roso</span>?
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <select
                  value={form.sumber_kenal}
                  onChange={(e) => updateField('sumber_kenal', e.target.value)}
                  className="ksi-input"
                >
                  <option value="Instagram">Instagram</option>
                  <option value="Facebook">Facebook</option>
                  <option value="YouTube">YouTube</option>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="Teman dan Sanak Saudara">Teman dan Sanak Saudara</option>
                  <option value="Referal / Diajak">Referal / Diajak</option>
                </select>

                <input
                  type="number"
                  value={form.tahun_gabung}
                  onChange={(e) => updateField('tahun_gabung', e.target.value)}
                  placeholder="Tahun Kenal / Gabung (mis. 2024)"
                  className="ksi-input"
                />

                <input
                  type="text"
                  value={form.referal_oleh}
                  onChange={(e) => updateField('referal_oleh', e.target.value)}
                  placeholder="Diajak oleh siapa? (Opsional)"
                  className="ksi-input sm:col-span-2"
                />
              </div>
            </>
          )}

          {/* STEP 7: Kesan Mengenai Serawung Roso */}
          {step === 7 && (
            <>
              <div className="flex items-center gap-2.5 text-ksi-navy dark:text-ksi-gold">
                <Heart className="h-6 w-6" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Kesan &amp; Rasa</span>
              </div>
              <h2 className="font-heading text-2xl font-extrabold text-ksi-navy dark:text-white sm:text-3xl">
                Apa Pendapatmu mengenai Komunitas Serawung Roso &amp;{' '}
                <span className="text-slate-950 dark:text-white">Topo</span>
                <span className="text-amber-400">Roso</span>
              </h2>
              <CalloutFloatingBanner />
              <RichTextEditor
                value={form.kesan_html}
                onChange={(html) => updateField('kesan_html', html)}
              />
              <DoodleCanvas
                label="Doodle Instant — Tuangkan ekspresimu (tersimpan WebP)"
                initialDataUrl={form.doodle_kesan_base64}
                onSave={(b64) => updateField('doodle_kesan_base64', b64)}
              />
            </>
          )}

          {/* STEP 8: Perjalanan Spiritualmu */}
          {step === 8 && (
            <>
              <div className="flex items-center gap-2.5 text-ksi-navy dark:text-ksi-gold">
                <Mic className="h-6 w-6" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">
                  Kami Mau Mendengarkan
                </span>
              </div>
              <h2 className="font-heading text-2xl font-extrabold text-ksi-navy dark:text-white sm:text-3xl">
                Ceritakan Perjalanan Spiritualmu
              </h2>
              <SpiritualRoadFloatingBanner />
              <textarea
                rows={4}
                value={form.perjalanan_spiritual_teks}
                onChange={(e) => updateField('perjalanan_spiritual_teks', e.target.value)}
                placeholder="Tuliskan perjalanan spiritualmu di sini (opsional jika menggunakan rekaman suara)..."
                className="ksi-input"
              />
              <VoiceRecorderWaveform
                maxSeconds={120}
                onSave={(b64, dur) => {
                  updateField('voice_audio_base64', b64);
                  updateField('voice_durasi_detik', dur);
                }}
              />
            </>
          )}

          {/* STEP 9: Ke TopoRoso Apa Yang Kamu Cari? */}
          {step === 9 && (
            <>
              <div className="flex items-center gap-2.5 text-ksi-navy dark:text-ksi-gold">
                <Sparkles className="h-6 w-6" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Harapan</span>
              </div>
              <h2 className="font-heading text-2xl font-extrabold text-ksi-navy dark:text-white sm:text-3xl">
                Ke <span className="text-slate-950 dark:text-white">Topo</span>
                <span className="text-amber-400">Roso</span>, apa yang kamu cari?
              </h2>
              <MagnifierFloatingBanner />
              <DoodleCanvas
                label="Kanvas Harapan — Gambar atau tulis singkat"
                initialDataUrl={form.doodle_tujuan_base64}
                onSave={(b64) => updateField('doodle_tujuan_base64', b64)}
              />
              <textarea
                rows={3}
                value={form.doodle_tujuan_teks}
                onChange={(e) => updateField('doodle_tujuan_teks', e.target.value)}
                placeholder="Tambahkan keterangan teks untuk harapanmu..."
                className="ksi-input"
              />
            </>
          )}

          {/* STEP 10: Interest Tagger */}
          {step === 10 && (
            <>
              <div className="flex items-center gap-2.5 text-ksi-navy dark:text-ksi-gold">
                <Hash className="h-6 w-6" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Minat &amp; Ketertarikan</span>
              </div>
              <h2 className="font-heading text-2xl font-extrabold text-ksi-navy dark:text-white sm:text-3xl">
                Sebutkan hal yang paling kamu tertarik
              </h2>
              <InterestFloatingCluster />
              <InterestTagger
                tags={form.interest_tags}
                onChange={(tags) => updateField('interest_tags', tags)}
              />
            </>
          )}

          {/* STEP 11: Kegiatan Produktivitasmu */}
          {step === 11 && (
            <>
              <div className="flex items-center gap-2.5 text-ksi-navy dark:text-ksi-gold">
                <Briefcase className="h-6 w-6" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Produktivitas</span>
              </div>
              <h2 className="font-heading text-2xl font-extrabold text-ksi-navy dark:text-white sm:text-3xl">
                Share kegiatan produktivitasmu saat ini
              </h2>
              <ProductivityFloatingCluster />
              <div className="space-y-4">
                <select
                  value={form.kategori_kegiatan}
                  onChange={(e) => updateField('kategori_kegiatan', e.target.value)}
                  className="ksi-input"
                >
                  <option value="Bisnis / Berwirausaha">Bisnis, Berwirausaha</option>
                  <option value="Bekerja">Bekerja</option>
                  <option value="Berkarya">Berkarya</option>
                  <option value="Freelance">Freelance</option>
                  <option value="Artisan">Artisan</option>
                  <option value="Pelajar">Pelajar</option>
                </select>

                <input
                  type="text"
                  value={form.nama_wadah}
                  onChange={(e) => updateField('nama_wadah', e.target.value)}
                  placeholder="Apa nama wadah / usaha / tempat kegiatanmu?"
                  className="ksi-input"
                />

                <textarea
                  rows={3}
                  value={form.tujuan_goals}
                  onChange={(e) => updateField('tujuan_goals', e.target.value)}
                  placeholder="Ceritakan tujuan dan goalsmu di aktivitas ini..."
                  className="ksi-input"
                />
              </div>
            </>
          )}

          {/* STEP 12: Sosial Media Usaha */}
          {step === 12 && (
            <>
              <div className="flex items-center gap-2.5 text-ksi-navy dark:text-ksi-gold">
                <Store className="h-6 w-6" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Etalase Karya</span>
              </div>
              <h2 className="font-heading text-2xl font-extrabold text-ksi-navy dark:text-white sm:text-3xl">
                Sosial Media Kegiatan / Usaha &amp; Karya
              </h2>
              <UsahaFloatingCluster />
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2">
                    <InstagramLogo className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    value={form.usaha_ig}
                    onChange={(e) => updateField('usaha_ig', e.target.value)}
                    placeholder="Instagram Usaha"
                    className="ksi-input pl-10"
                  />
                </div>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2">
                    <TokopediaLogo className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    value={form.usaha_tokped}
                    onChange={(e) => updateField('usaha_tokped', e.target.value)}
                    placeholder="Tokopedia (Link / Nama Toko)"
                    className="ksi-input pl-10"
                  />
                </div>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2">
                    <ShopeeLogo className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    value={form.usaha_shopee}
                    onChange={(e) => updateField('usaha_shopee', e.target.value)}
                    placeholder="Shopee (Link / Nama Toko)"
                    className="ksi-input pl-10"
                  />
                </div>
                <div className="relative">
                  <Globe
                    className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-ksi-royal dark:text-sky-300"
                    aria-hidden="true"
                  />
                  <input
                    type="url"
                    value={form.usaha_web}
                    onChange={(e) => updateField('usaha_web', e.target.value)}
                    placeholder="Website Usaha"
                    className="ksi-input pl-10"
                  />
                </div>
                <div className="relative sm:col-span-2">
                  <Store
                    className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-amber-600"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={form.usaha_alamat_toko}
                    onChange={(e) => updateField('usaha_alamat_toko', e.target.value)}
                    placeholder="Alamat Toko / Studio (Opsional)"
                    className="ksi-input pl-10"
                  />
                </div>
              </div>
            </>
          )}

          {/* STEP 13: Fortune Avatars Reveal (Hero Weton + Relics Numerologi) & Submit */}
          {step === 13 && (
            <>
              <div className="flex items-center gap-2.5 text-ksi-navy dark:text-ksi-gold">
                <Sparkles className="h-6 w-6" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">
                  Fortune Avatars • Hero &amp; Relics
                </span>
              </div>
              <h2 className="font-heading text-2xl font-extrabold text-ksi-navy dark:text-white sm:text-3xl">
                Ini Karakter Hero &amp; Soul Relic-mu!
              </h2>
              <FortuneAvatarReveal
                dob={form.tanggal_lahir}
                birthTime={form.jam_lahir}
                namaLengkap={form.nama_lengkap || form.nama_panggilan}
                jenisKelamin={form.jenis_kelamin}
                onProfileChange={(fortune: FortuneProfile) => {
                  setForm((prev) => ({
                    ...prev,
                    ...buildMemberFortuneFields(fortune, prev.jenis_kelamin),
                  }));
                }}
              />

              {submitError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200"
                >
                  {submitError}
                </div>
              )}
            </>
          )}
            </motion.div>
          </AnimatePresence>
          )}

          {/* Sticky Bottom Bar (Navigation) */}
        <div className="mt-6 sm:mt-8 flex items-center justify-between gap-2 border-t border-slate-200 pt-4 sm:pt-5 dark:border-white/10">
          <button
            type="button"
            onClick={prevStep}
            disabled={step === 0}
            className="inline-flex min-h-[44px] items-center gap-1.5 sm:gap-2 rounded-xl border border-slate-200 bg-white px-3.5 sm:px-4 py-2.5 text-sm font-semibold text-ksi-navy hover:bg-ksi-softBlue disabled:opacity-30 dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
            <span>Sebelumnya</span>
          </button>

          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-ksi-navy/15 bg-ksi-softBlue/60 px-3.5 py-2 text-xs font-bold text-ksi-navy hover:bg-ksi-softBlue dark:border-white/15 dark:bg-white/10 dark:text-ksi-gold"
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Daftar Langkah</span>
          </button>

          {step < TOTAL_STEPS - 1 ? (
            <button
              type="button"
              onClick={nextStep}
              className="ksi-btn-ocean inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 sm:px-6 py-2.5 text-sm font-bold dark:bg-ksi-gold-grad dark:text-ksi-deep"
            >
              <span>Lanjut</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="ksi-btn-gold inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 sm:px-6 py-2.5 text-sm disabled:opacity-60"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? 'Mengirim Journey...' : 'Submit & Buat Kartu'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Floating Action Button (FAB) — Quick Bottom Sheet Trigger */}
      <button
        type="button"
        onClick={() => setSheetOpen(true)}
        aria-label="Buka Navigasi Langkah Join"
        className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-ksi-navy via-ksi-ocean to-ksi-royal px-4 py-3 text-xs font-bold text-white shadow-[0_8px_24px_rgba(15,76,129,0.45)] transition-transform hover:scale-105 active:scale-95 dark:from-ksi-gold dark:to-amber-400 dark:text-ksi-deep"
      >
        <Layers className="h-4 w-4" aria-hidden="true" />
        <span>Langkah {step + 1}/{TOTAL_STEPS}</span>
      </button>

      {/* Bottom Sheet Drawer — Daftar Langkah Pertanyaan */}
      <AnimatePresence>
        {sheetOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-xs">
            <button
              type="button"
              aria-label="Tutup Bottom Sheet"
              onClick={() => setSheetOpen(false)}
              className="absolute inset-0 h-full w-full cursor-default"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              role="dialog"
              aria-modal="true"
              aria-label="Bottom Sheet Navigasi Join Serawung"
              className="relative z-10 max-h-[78vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border-t border-white/20 bg-white p-5 pb-8 shadow-2xl dark:bg-ksi-deep"
            >
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-slate-300 dark:bg-white/25" />
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="font-heading text-base font-extrabold text-ksi-navy dark:text-white">
                    Navigasi Journey Roso ({TOTAL_STEPS} Langkah)
                  </h3>
                  <p className="text-xs text-ksi-slate dark:text-slate-300">
                    Terisi <strong>{completedCount}/{TOTAL_STEPS}</strong> langkah ({completionPct}%). Pilih langkah mana saja untuk melompat langsung.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  className="rounded-xl p-2 text-ksi-slate hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
                  aria-label="Tutup"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {STEP_LABELS.map((label, idx) => {
                  const active = idx === step;
                  const done = completedSteps[idx];
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        setStep(idx);
                        setSheetOpen(false);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`flex items-center justify-between gap-2 rounded-2xl px-4 py-3 text-left text-xs font-bold transition-all ${
                        active
                          ? 'bg-gradient-to-r from-ksi-navy to-ksi-ocean text-white shadow-md dark:from-ksi-gold dark:to-amber-400 dark:text-ksi-deep'
                          : done
                            ? 'border border-emerald-300/70 bg-emerald-50/70 text-ksi-navy hover:bg-emerald-100/70 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200'
                            : 'border border-slate-200 bg-ksi-softBlue/40 text-ksi-charcoal hover:bg-ksi-softBlue dark:border-white/10 dark:bg-white/5 dark:text-slate-200'
                      }`}
                    >
                      <span className="truncate">{label}</span>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {done ? (
                          <span
                            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              active
                                ? 'bg-emerald-400 text-ksi-deep'
                                : 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                            }`}
                          >
                            ✓ Selesai
                          </span>
                        ) : (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              active
                                ? 'bg-white/20 text-white dark:bg-ksi-deep/20 dark:text-ksi-deep'
                                : 'bg-slate-200/80 text-slate-600 dark:bg-white/10 dark:text-slate-400'
                            }`}
                          >
                            Belum
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
