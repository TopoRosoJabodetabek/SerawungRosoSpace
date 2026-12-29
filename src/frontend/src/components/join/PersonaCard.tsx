'use client';

import { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Briefcase, Calendar, Download, MapPin, Phone, QrCode, Share2, Shield, Sparkles } from 'lucide-react';

export interface PersonaCardProps {
  memberId: string;
  namaLengkap: string;
  namaPanggilan: string;
  asalDaerah: string;
  noWhatsapp: string;
  kategoriKegiatan: string;
  namaWadah?: string;
  interestTags?: string[];
  email?: string;
  avatarUrl?: string;
  tanggalLahir?: string;
  weton?: string;
  heroTitle?: string;
  heroAvatarUrl?: string;
  relicTitle?: string;
  relicUrl?: string;
}

export function generatePersonaCardPngBase64(props: PersonaCardProps): string {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // KSI Deep Navy & Primary Navy background
  const grad = ctx.createLinearGradient(0, 0, 900, 540);
  grad.addColorStop(0, '#0B2746');
  grad.addColorStop(1, '#103C6F');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 900, 540);

  // Gold accent border
  ctx.strokeStyle = '#FFB61B';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, 852, 492);

  // Header
  ctx.fillStyle = '#FFB61B';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('KOMUNITAS SERAWUNG INDONESIA  •  KARTU SAHABAT ROSO', 56, 76);

  ctx.fillStyle = '#EAF1F8';
  ctx.font = '15px monospace';
  ctx.fillText(`ID: ${props.memberId}`, 56, 104);

  // Nama & Panggilan
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(props.namaLengkap || 'Sahabat Roso', 56, 180);

  ctx.fillStyle = '#FFB61B';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`"${props.namaPanggilan || '-'}"`, 56, 218);

  // Info Fields
  ctx.fillStyle = '#EAF1F8';
  ctx.font = '20px sans-serif';
  ctx.fillText(`Asal Daerah : ${props.asalDaerah || '-'}`, 56, 290);
  ctx.fillText(`WhatsApp    : ${props.noWhatsapp || '-'}`, 56, 330);
  ctx.fillText(
    `Inquiry     : ${props.kategoriKegiatan}${props.namaWadah ? ` (${props.namaWadah})` : ''}`,
    56,
    370
  );
  if (props.tanggalLahir) {
    ctx.fillText(
      `Lahir/Weton : ${props.tanggalLahir}${props.weton ? ` (${props.weton})` : ''}`,
      56,
      406
    );
  }
  if (props.heroTitle || props.relicTitle) {
    ctx.fillStyle = '#FFB61B';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText(
      `Fortune     : ${props.heroTitle || '-'} • ${props.relicTitle || '-'}`,
      56,
      442
    );
  }

  // Footer
  ctx.fillStyle = '#FFF0CC';
  ctx.font = '15px sans-serif';
  ctx.fillText('Connect. Grow. Belong. • A Community That Grows Together.', 56, 480);

  return canvas.toDataURL('image/png');
}

export function PersonaCard(props: PersonaCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const cleanWa = props.noWhatsapp.replace(/[^0-9]/g, '');
  const inquiryUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Salam Roso ${props.namaPanggilan || props.namaLengkap}, saya terhubung lewat Kartu Sahabat Roso KSI (${props.memberId}).`
  )}`;

  function handleDownloadPng() {
    const dataUrl = generatePersonaCardPngBase64(props);
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.download = `Kartu_Sahabat_Roso_${props.namaPanggilan || props.memberId}.png`;
    link.href = dataUrl;
    link.click();
  }

  async function handleShareWhatsApp() {
    const text =
      `Salam Roso! Saya baru saja bergabung di *Komunitas Serawung Indonesia (KSI) / Toporoso* ✨\n\n` +
      `👤 Nama: ${props.namaLengkap} (${props.namaPanggilan})\n` +
      `📍 Asal Daerah: ${props.asalDaerah || '-'}\n` +
      (props.tanggalLahir ? `🎂 Lahir / Weton: ${props.tanggalLahir} (${props.weton || '-'})\n` : '') +
      (props.heroTitle ? `🛡️ Hero & Relic: ${props.heroTitle} • ${props.relicTitle || '-'}\n` : '') +
      `💼 Aktivitas / Inquiry: ${props.kategoriKegiatan}${props.namaWadah ? ` — ${props.namaWadah}` : ''}\n` +
      `🆔 ID Anggota: ${props.memberId}\n\n` +
      `Connect. Grow. Belong. Yuk gabung juga di https://s-roso-space.pages.dev/JoinSerawung`;

    try {
      const dataUrl = generatePersonaCardPngBase64(props);
      if (dataUrl) {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const file = new File(
          [blob],
          `Kartu_Sahabat_Roso_${props.namaPanggilan || props.memberId}.png`,
          { type: 'image/png' }
        );

        // Mobile / Browser yang mendukung Web Share Files: langsung kirim PNG + teks ke WhatsApp
        if (
          typeof navigator !== 'undefined' &&
          navigator.canShare &&
          navigator.canShare({ files: [file] })
        ) {
          await navigator.share({
            title: 'Kartu Anggota KSI • Sahabat Roso',
            text,
            files: [file],
          });
          return;
        }

        // Fallback Desktop: salin Blob PNG ke Clipboard (siap Ctrl+V di WA Web) + unduh PNG
        if (typeof navigator !== 'undefined' && navigator.clipboard && 'ClipboardItem' in window) {
          await navigator.clipboard
            .write([new ClipboardItem({ 'image/png': blob })])
            .catch(() => {});
        }
        const link = document.createElement('a');
        link.download = `Kartu_Sahabat_Roso_${props.namaPanggilan || props.memberId}.png`;
        link.href = dataUrl;
        link.click();
      }
    } catch {
      // Abaikan jika user membatalkan share dialog
    }

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="space-y-6">
      {/* Mockup Kartu Anggota KSI Navy & Gold */}
      <div
        ref={cardRef}
        className="relative overflow-hidden rounded-2xl border-2 border-ksi-gold/70 bg-gradient-to-br from-ksi-deep to-ksi-navy p-6 sm:p-8 text-white shadow-lg"
      >
        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="space-y-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-ksi-gold px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-ksi-deep">
                Kartu Anggota KSI • Sahabat Roso
              </span>
              <p className="mt-2 font-mono text-xs text-ksi-softBlue">ID: {props.memberId}</p>
            </div>

            <div className="flex items-center gap-3">
              {props.avatarUrl && (
                <img
                  src={props.avatarUrl}
                  alt={`Avatar ${props.namaPanggilan}`}
                  className="h-14 w-14 rounded-2xl border-2 border-ksi-gold bg-ksi-softBlue object-cover shadow"
                />
              )}
              <div>
                <h2 className="font-heading text-2xl font-extrabold text-white sm:text-3xl">
                  {props.namaLengkap}
                </h2>
                <p className="text-sm font-semibold text-ksi-gold">
                  &ldquo;{props.namaPanggilan}&rdquo;
                </p>
              </div>
            </div>

            <dl className="space-y-2 text-sm text-ksi-softBlue">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-ksi-gold shrink-0" aria-hidden="true" />
                <dt className="sr-only">Asal Daerah</dt>
                <dd>{props.asalDaerah || 'Nusantara'}</dd>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-ksi-gold shrink-0" aria-hidden="true" />
                <dt className="sr-only">WhatsApp</dt>
                <dd>{props.noWhatsapp}</dd>
              </div>
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-ksi-gold shrink-0" aria-hidden="true" />
                <dt className="sr-only">Inquiry</dt>
                <dd>
                  Inquiry: {props.kategoriKegiatan}
                  {props.namaWadah ? ` • ${props.namaWadah}` : ''}
                </dd>
              </div>
              {props.tanggalLahir && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-ksi-gold shrink-0" aria-hidden="true" />
                  <dt className="sr-only">Tanggal Lahir &amp; Weton</dt>
                  <dd>
                    {props.tanggalLahir}
                    {props.weton ? ` • ${props.weton}` : ''}
                  </dd>
                </div>
              )}
            </dl>

            {(props.heroAvatarUrl || props.relicUrl) && (
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {props.heroTitle && (
                  <div className="inline-flex items-center gap-2 rounded-xl border border-ksi-gold/30 bg-white/10 px-2.5 py-1.5 text-xs">
                    {props.heroAvatarUrl && (
                      <img
                        src={props.heroAvatarUrl}
                        alt={props.heroTitle}
                        className="h-7 w-7 object-contain"
                      />
                    )}
                    <span className="inline-flex items-center gap-1 font-semibold text-ksi-gold">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      {props.heroTitle}
                    </span>
                  </div>
                )}
                {props.relicTitle && (
                  <div className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs">
                    {props.relicUrl && (
                      <img
                        src={props.relicUrl}
                        alt={props.relicTitle}
                        className="h-7 w-7 object-contain"
                      />
                    )}
                    <span className="inline-flex items-center gap-1 font-semibold text-ksi-softBlue">
                      <Shield className="h-3 w-3 text-ksi-gold" aria-hidden="true" />
                      {props.relicTitle}
                    </span>
                  </div>
                )}
              </div>
            )}

            {props.interestTags && props.interestTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {props.interestTags.slice(0, 4).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] text-ksi-softGold"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col items-center rounded-2xl bg-white p-3.5 text-ksi-deep shrink-0 self-start sm:self-center shadow-md">
            <QRCodeSVG value={inquiryUrl} size={116} level="M" fgColor="#0B2746" />
            <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-ksi-navy">
              <QrCode className="h-3 w-3" aria-hidden="true" />
              Scan Inquiry WA
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleDownloadPng}
          className="ksi-btn-ocean inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
        >
          <Download className="h-4 w-4 text-ksi-gold" aria-hidden="true" />
          <span>Unduh Kartu (.PNG)</span>
        </button>

        <button
          type="button"
          onClick={handleShareWhatsApp}
          className="ksi-btn-whatsapp inline-flex items-center gap-2.5 rounded-xl px-6 py-3 text-sm"
        >
          {/* Logo Resmi WhatsApp */}
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 fill-current shrink-0"
            aria-hidden="true"
          >
            <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2.016 1.422-.516.078-1.188.109-1.922-.125-.453-.141-1.031-.344-1.766-.656-3.109-1.344-5.141-4.484-5.297-4.688-.156-.203-1.266-1.688-1.266-3.219 0-1.531.797-2.281 1.078-2.594.281-.312.609-.391.812-.391.203 0 .406.016.594.016.188 0 .438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.156.344-.312.531-.156.188-.328.406-.469.547-.156.156-.312.328-.141.641.172.312.781 1.297 1.672 2.094 1.156 1.031 2.125 1.344 2.438 1.5.312.156.5.125.688-.078.188-.203.781-.906.984-1.219.203-.312.406-.266.688-.156.281.109 1.797.844 2.109 1 .312.156.516.234.594.359.078.125.078.734-.172 1.438z" />
          </svg>
          <span>Bagikan ke WhatsApp</span>
          <Share2 className="h-3.5 w-3.5 opacity-90" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
