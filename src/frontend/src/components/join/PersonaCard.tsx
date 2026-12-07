'use client';

import { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Briefcase, Download, MapPin, MessageCircle, Phone, QrCode, Share2 } from 'lucide-react';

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
            </dl>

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
          className="inline-flex items-center gap-2 rounded-xl border border-ksi-navy/25 bg-white px-5 py-3 text-sm font-semibold text-ksi-navy hover:bg-ksi-softBlue dark:border-white/20 dark:bg-white/10 dark:text-white"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Unduh Kartu (.PNG)</span>
        </button>

        <button
          type="button"
          onClick={handleShareWhatsApp}
          className="inline-flex items-center gap-2 rounded-xl bg-ksi-gold px-6 py-3 text-sm font-bold text-ksi-deep shadow-sm hover:opacity-95"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>Bagikan ke WhatsApp</span>
          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
