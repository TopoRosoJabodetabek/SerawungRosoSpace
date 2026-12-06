'use client';

import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  CheckCircle2,
  Compass,
  Globe,
  Hash,
  Heart,
  Mail,
  MapPin,
  Mic,
  PenTool,
  Phone,
  Send,
  Share2,
  Smile,
  Sparkles,
  Store,
  User,
} from 'lucide-react';
import { AvatarPreview } from '@/components/join/AvatarPreview';
import { HudMapNavigator } from '@/components/join/HudMapNavigator';
import { RichTextEditor } from '@/components/join/RichTextEditor';
import { InterestTagger } from '@/components/join/InterestTagger';
import { DoodleCanvas } from '@/components/join/DoodleCanvas';
import { VoiceRecorderWaveform } from '@/components/join/VoiceRecorderWaveform';
import {
  generatePersonaCardPngBase64,
  PersonaCard,
} from '@/components/join/PersonaCard';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8787';

export interface JourneyFormData {
  nama_lengkap: string;
  nama_panggilan: string;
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
  // Media base64 (akan diisi oleh MOD-05)
  doodle_kesan_base64: string;
  doodle_tujuan_base64: string;
  voice_audio_base64: string;
  voice_durasi_detik: number;
}

const INITIAL_DATA: JourneyFormData = {
  nama_lengkap: '',
  nama_panggilan: '',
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
};

const TOTAL_STEPS = 12;

export default function JoinSerawungPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<JourneyFormData>(INITIAL_DATA);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  function updateField<K extends keyof JourneyFormData>(key: K, val: JourneyFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  function nextStep() {
    if (step < TOTAL_STEPS - 1) setStep((s) => s + 1);
  }

  function prevStep() {
    if (step > 0) setStep((s) => s - 1);
  }

  async function handleSubmit() {
    if (!form.nama_lengkap.trim() || !form.no_whatsapp.trim()) {
      setSubmitError('Nama lengkap dan nomor WhatsApp wajib diisi.');
      return;
    }

    setSubmitting(true);
    setSubmitError('');

    try {
      const normalizedWa = form.no_whatsapp.startsWith('+62')
        ? form.no_whatsapp
        : `+62${form.no_whatsapp.replace(/^0+/, '')}`;
      const tempId = `SRW-${Date.now().toString(36).toUpperCase()}`;
      const kartuPngBase64 = generatePersonaCardPngBase64({
        memberId: tempId,
        namaLengkap: form.nama_lengkap,
        namaPanggilan: form.nama_panggilan,
        asalDaerah: form.asal_daerah,
        noWhatsapp: normalizedWa,
        kategoriKegiatan: form.kategori_kegiatan,
        namaWadah: form.nama_wadah,
      });

      const res = await fetch(`${API_BASE}/api/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          member: {
            ...form,
            id: tempId,
            no_whatsapp: normalizedWa,
            interest_tags_csv: form.interest_tags.join(', '),
          },
          doodle_kesan_base64: form.doodle_kesan_base64 || undefined,
          doodle_tujuan_base64: form.doodle_tujuan_base64 || undefined,
          voice_audio_base64: form.voice_audio_base64 || undefined,
          kartu_anggota_base64: kartuPngBase64 || undefined,
          kartu_mime_type: 'image/png',
        }),
      });
      const json = (await res.json()) as { ok?: boolean; data?: { id?: string }; error?: string };
      if (!res.ok || !json.ok) {
        setSubmitError(json.error || 'Gagal mengirim formulir.');
      } else {
        setSubmittedId(json.data?.id || 'SRW-MEMBER');
      }
    } catch {
      setSubmitError('Koneksi ke server API gagal. Pastikan backend aktif.');
    } finally {
      setSubmitting(false);
    }
  }

  const sectionLabel =
    step <= 4
      ? 'Section 1 • Saling Kenal Saling Sapa'
      : step <= 9
        ? 'Section 2 • Journey on Serawung Roso'
        : 'Section 3 • Kegiatan Produktivitasmu';

  const progressPct = Math.round(((step + 1) / TOTAL_STEPS) * 100);

  if (submittedId) {
    const normalizedWa = form.no_whatsapp.startsWith('+62')
      ? form.no_whatsapp
      : `+62${form.no_whatsapp.replace(/^0+/, '')}`;

    return (
      <div className="mx-auto max-w-3xl px-4 py-12 space-y-6">
        <div className="glass-panel rounded-2xl p-5 flex items-center gap-3">
          <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-400" aria-hidden="true" />
          <div>
            <h1 className="text-xl font-extrabold text-white">
              Selamat Datang di Serawung Roso Space, {form.nama_panggilan || form.nama_lengkap}!
            </h1>
            <p className="text-xs text-slate-300">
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
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* Progress & Section Indicator */}
      <div className="mb-8">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold">
          <span className="text-emerald-300">{sectionLabel}</span>
          <span className="text-slate-400">
            Langkah {step + 1} / {TOTAL_STEPS}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Typeform Slide Card */}
      <div className="glass-panel rounded-3xl p-6 sm:p-10 min-h-[420px] flex flex-col justify-between">
        <div className="space-y-6">
          {/* STEP 0: Nama Lengkap & Panggilan + Avatar */}
          {step === 0 && (
            <>
              <div className="flex items-center gap-3 text-emerald-300">
                <User className="h-7 w-7" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Kenalan Yuk</span>
              </div>
              <h1 className="text-2xl font-extrabold text-white sm:text-4xl">
                Siapa nama lengkap &amp; panggilan akrabmu?
              </h1>
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  value={form.nama_lengkap}
                  onChange={(e) => updateField('nama_lengkap', e.target.value)}
                  placeholder="Nama Lengkap"
                  className="w-full rounded-2xl border border-white/15 bg-white/5 px-5 py-4 text-lg text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={form.nama_panggilan}
                  onChange={(e) => updateField('nama_panggilan', e.target.value)}
                  placeholder="Nama Panggilan"
                  className="w-full rounded-2xl border border-white/15 bg-white/5 px-5 py-4 text-lg text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <AvatarPreview nickname={form.nama_panggilan} />
            </>
          )}

          {/* STEP 1: Usia */}
          {step === 1 && (
            <>
              <div className="flex items-center gap-3 text-sky-300">
                <Smile className="h-7 w-7" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Usia</span>
              </div>
              <h2 className="text-2xl font-extrabold text-white sm:text-4xl">
                Berapa usiamu saat ini?
              </h2>
              <input
                type="number"
                min={10}
                max={100}
                value={form.usia}
                onChange={(e) => updateField('usia', e.target.value)}
                placeholder="Contoh: 27"
                className="w-full max-w-xs rounded-2xl border border-white/15 bg-white/5 px-5 py-4 text-2xl font-bold text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </>
          )}

          {/* STEP 2: Asal Daerah + HUD Map */}
          {step === 2 && (
            <>
              <div className="flex items-center gap-3 text-emerald-300">
                <MapPin className="h-7 w-7" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Lokasi</span>
              </div>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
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

          {/* STEP 3: WhatsApp & Email */}
          {step === 3 && (
            <>
              <div className="flex items-center gap-3 text-emerald-300">
                <Phone className="h-7 w-7" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Kontak</span>
              </div>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                Nomor WhatsApp &amp; Alamat Email aktifmu?
              </h2>
              <div className="space-y-4">
                <div className="flex items-center overflow-hidden rounded-2xl border border-white/15 bg-white/5">
                  <span className="border-r border-white/15 bg-white/10 px-4 py-4 text-base font-bold text-emerald-300">
                    +62
                  </span>
                  <input
                    type="tel"
                    value={form.no_whatsapp}
                    onChange={(e) => updateField('no_whatsapp', e.target.value)}
                    placeholder="812-3456-7890"
                    className="w-full bg-transparent px-4 py-4 text-lg text-white placeholder:text-slate-500 focus:outline-none"
                  />
                </div>

                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-sky-400"
                    aria-hidden="true"
                  />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="email@kamu.com (untuk auto-send kartu anggota)"
                    className="w-full rounded-2xl border border-white/15 bg-white/5 py-4 pl-12 pr-4 text-base text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {/* STEP 4: Sosial Media Pribadi */}
          {step === 4 && (
            <>
              <div className="flex items-center gap-3 text-sky-300">
                <Share2 className="h-7 w-7" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Jejak Digital</span>
              </div>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                Sosial Media &amp; Web Karya Pribadimu
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={form.sosmed_ig}
                  onChange={(e) => updateField('sosmed_ig', e.target.value)}
                  placeholder="Instagram (@username)"
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={form.sosmed_x}
                  onChange={(e) => updateField('sosmed_x', e.target.value)}
                  placeholder="X / Twitter (@username)"
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={form.sosmed_fb}
                  onChange={(e) => updateField('sosmed_fb', e.target.value)}
                  placeholder="Facebook (URL / Nama)"
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={form.sosmed_threads}
                  onChange={(e) => updateField('sosmed_threads', e.target.value)}
                  placeholder="Threads (@username)"
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                />
                <input
                  type="url"
                  value={form.web_karya}
                  onChange={(e) => updateField('web_karya', e.target.value)}
                  placeholder="Website / Portofolio Karya (https://...)"
                  className="sm:col-span-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                />
              </div>
            </>
          )}

          {/* STEP 5: Darimana Kenal Serawung Roso */}
          {step === 5 && (
            <>
              <div className="flex items-center gap-3 text-amber-300">
                <Compass className="h-7 w-7" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Awal Pertemuan</span>
              </div>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                Darimana kamu mengenal Serawung Roso / Toporoso?
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <select
                  value={form.sumber_kenal}
                  onChange={(e) => updateField('sumber_kenal', e.target.value)}
                  className="rounded-xl border border-white/15 bg-slate-900/90 px-4 py-3.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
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
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-3.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                />

                <input
                  type="text"
                  value={form.referal_oleh}
                  onChange={(e) => updateField('referal_oleh', e.target.value)}
                  placeholder="Diajak oleh siapa? (Opsional)"
                  className="sm:col-span-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                />
              </div>
            </>
          )}

          {/* STEP 6: Kesan Mengenai Serawung Roso (Rich Text + Doodle WebP) */}
          {step === 6 && (
            <>
              <div className="flex items-center gap-3 text-emerald-300">
                <Heart className="h-7 w-7" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Kesan &amp; Rasa</span>
              </div>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                Apa kesanmu mengenai Serawung Roso &amp; Topo Roso?
              </h2>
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

          {/* STEP 7: Perjalanan Spiritualmu (Teks + Voice Recording 2 Menit Waveform) */}
          {step === 7 && (
            <>
              <div className="flex items-center gap-3 text-sky-300">
                <Mic className="h-7 w-7" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">
                  Kami Mau Mendengarkan
                </span>
              </div>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                Ceritakan Perjalanan Spiritualmu
              </h2>
              <textarea
                rows={4}
                value={form.perjalanan_spiritual_teks}
                onChange={(e) => updateField('perjalanan_spiritual_teks', e.target.value)}
                placeholder="Tuliskan perjalanan spiritualmu di sini (opsional jika menggunakan rekaman suara)..."
                className="w-full rounded-2xl border border-white/15 bg-white/5 p-4 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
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

          {/* STEP 8: Ke TopoRoso Apa Yang Kamu Cari? (Doodle + Teks) */}
          {step === 8 && (
            <>
              <div className="flex items-center gap-3 text-amber-300">
                <Sparkles className="h-7 w-7" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Harapan</span>
              </div>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                Ke TopoRoso, apa yang kamu cari?
              </h2>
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
                className="w-full rounded-2xl border border-white/15 bg-white/5 p-4 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </>
          )}

          {/* STEP 9: Interest Tagger */}
          {step === 9 && (
            <>
              <div className="flex items-center gap-3 text-emerald-300">
                <Hash className="h-7 w-7" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Minat &amp; Ketertarikan</span>
              </div>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                Sebutkan hal yang paling kamu tertarik
              </h2>
              <InterestTagger
                tags={form.interest_tags}
                onChange={(tags) => updateField('interest_tags', tags)}
              />
            </>
          )}

          {/* STEP 10: Kegiatan Produktivitasmu */}
          {step === 10 && (
            <>
              <div className="flex items-center gap-3 text-sky-300">
                <Briefcase className="h-7 w-7" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Produktivitas</span>
              </div>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                Share kegiatan produktivitasmu saat ini
              </h2>
              <div className="space-y-4">
                <select
                  value={form.kategori_kegiatan}
                  onChange={(e) => updateField('kategori_kegiatan', e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-slate-900/90 px-4 py-3.5 text-sm text-white focus:border-sky-400 focus:outline-none"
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
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />

                <textarea
                  rows={3}
                  value={form.tujuan_goals}
                  onChange={(e) => updateField('tujuan_goals', e.target.value)}
                  placeholder="Ceritakan tujuan dan goalsmu di aktivitas ini..."
                  className="w-full rounded-xl border border-white/15 bg-white/5 p-4 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>
            </>
          )}

          {/* STEP 11: Sosial Media Usaha & Submit */}
          {step === 11 && (
            <>
              <div className="flex items-center gap-3 text-emerald-300">
                <Store className="h-7 w-7" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-widest">Etalase Karya</span>
              </div>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                Sosial Media Kegiatan / Usaha &amp; Karya
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={form.usaha_ig}
                  onChange={(e) => updateField('usaha_ig', e.target.value)}
                  placeholder="Instagram Usaha"
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={form.usaha_tokped}
                  onChange={(e) => updateField('usaha_tokped', e.target.value)}
                  placeholder="Tokopedia (Link / Nama Toko)"
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={form.usaha_shopee}
                  onChange={(e) => updateField('usaha_shopee', e.target.value)}
                  placeholder="Shopee (Link / Nama Toko)"
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                />
                <div className="relative">
                  <Globe
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="url"
                    value={form.usaha_web}
                    onChange={(e) => updateField('usaha_web', e.target.value)}
                    placeholder="Website Usaha"
                    className="w-full rounded-xl border border-white/15 bg-white/5 py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  value={form.usaha_alamat_toko}
                  onChange={(e) => updateField('usaha_alamat_toko', e.target.value)}
                  placeholder="Alamat Toko / Studio (Opsional)"
                  className="sm:col-span-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                />
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-400/30 bg-rose-500/15 px-4 py-3 text-sm text-rose-200"
                >
                  {submitError}
                </div>
              )}
            </>
          )}
        </div>

        {/* Navigation Footer */}
        <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
          <button
            type="button"
            onClick={prevStep}
            disabled={step === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-30"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
            <span>Sebelumnya</span>
          </button>

          {step < TOTAL_STEPS - 1 ? (
            <button
              type="button"
              onClick={nextStep}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-sky-400 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:opacity-95"
            >
              <span>Lanjut</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 to-emerald-400 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:opacity-95 disabled:opacity-60"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? 'Mengirim Journey...' : 'Submit & Buat Kartu'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
