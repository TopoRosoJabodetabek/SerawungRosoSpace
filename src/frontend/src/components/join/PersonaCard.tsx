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
}

/**
 * Menghasilkan PNG Base64 Kartu Anggota secara langsung via HTML5 Canvas
 * untuk kebutuhan Download & Auto-Email attachment.
 */
export function generatePersonaCardPngBase64(props: PersonaCardProps): string {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 900, 540);
  grad.addColorStop(0, '#0b1120');
  grad.addColorStop(0.55, '#0f2937');
  grad.addColorStop(1, '#064e3b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 900, 540);

  // Decorative glass border
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, 852, 492);

  // Header
  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('SERAWUNG ROSO SPACE  •  KARTU SAHABAT ROSO', 56, 76);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '15px monospace';
  ctx.fillText(`ID: ${props.memberId}`, 56, 104);

  // Nama & Panggilan
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(props.namaLengkap || 'Sahabat Roso', 56, 180);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`"${props.namaPanggilan || '-'}"`, 56, 218);

  // Info Fields
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '20px sans-serif';
  ctx.fillText(`Asal Daerah : ${props.asalDaerah || '-'}`, 56, 290);
  ctx.fillText(`WhatsApp    : ${props.noWhatsapp || '-'}`, 56, 330);
  ctx.fillText(
    `Inquiry     : ${props.kategoriKegiatan}${props.namaWadah ? ` (${props.namaWadah})` : ''}`,
    56,
    370
  );

  // Footer
  ctx.fillStyle = '#94a3b8';
  ctx.font = '15px sans-serif';
  ctx.fillText('Komunitas Serawung Indonesia / Toporoso • serawungrosospace.dev', 56, 480);

  return canvas.toDataURL('image/png');
}

export function PersonaCard(props: PersonaCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const cleanWa = props.noWhatsapp.replace(/[^0-9]/g, '');
  const inquiryUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Salam Roso ${props.namaPanggilan || props.namaLengkap}, saya terhubung lewat Kartu Sahabat Roso (${props.memberId}).`
  )}`;

  function handleDownloadPng() {
    const dataUrl = generatePersonaCardPngBase64(props);
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.download = `Kartu_Sahabat_Roso_${props.namaPanggilan || props.memberId}.png`;
    link.href = dataUrl;
    link.click();
  }

  function handleShareWhatsApp() {
    const text =
      `Salam Roso! Saya baru saja bergabung di *Serawung Roso Space (Toporoso)* ✨\n\n` +
      `👤 Nama: ${props.namaLengkap} (${props.namaPanggilan})\n` +
      `📍 Asal Daerah: ${props.asalDaerah || '-'}\n` +
      `💼 Aktivitas / Inquiry: ${props.kategoriKegiatan}${props.namaWadah ? ` — ${props.namaWadah}` : ''}\n` +
      `🆔 ID Anggota: ${props.memberId}\n\n` +
      `Yuk kenalan dan ikut Journey Roso juga di: https://serawungrosospace.dev/JoinSerawung`;

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="space-y-6">
      {/* Mockup Kartu Anggota Glassmorphism */}
      <div
        ref={cardRef}
        className="relative overflow-hidden rounded-3xl border border-emerald-400/35 bg-gradient-to-br from-slate-900/95 via-slate-900/85 to-emerald-950/90 p-6 sm:p-8 shadow-2xl shadow-emerald-950/50"
      >
        {/* Ambient glow */}
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-emerald-400/15 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="space-y-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                Kartu Anggota Sahabat Roso
              </span>
              <p className="mt-2 font-mono text-xs text-slate-400">ID: {props.memberId}</p>
            </div>

            <div>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                {props.namaLengkap}
              </h2>
              <p className="text-sm font-semibold text-sky-300">&ldquo;{props.namaPanggilan}&rdquo;</p>
            </div>

            <dl className="space-y-2 text-sm text-slate-200">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                <dt className="sr-only">Asal Daerah</dt>
                <dd>{props.asalDaerah || 'Nusantara'}</dd>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
                <dt className="sr-only">WhatsApp</dt>
                <dd>{props.noWhatsapp}</dd>
              </div>
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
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
                    className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] text-slate-200"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* QR Code Inquiry */}
          <div className="flex flex-col items-center rounded-2xl border border-white/15 bg-white p-3.5 text-slate-900 shrink-0 self-start sm:self-center">
            <QRCodeSVG value={inquiryUrl} size={116} level="M" />
            <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-700">
              <QrCode className="h-3 w-3" aria-hidden="true" />
              Scan Inquiry WA
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons: Download & Share WA */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleDownloadPng}
          className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/15"
        >
          <Download className="h-4 w-4 text-sky-300" aria-hidden="true" />
          <span>Unduh Kartu (.PNG)</span>
        </button>

        <button
          type="button"
          onClick={handleShareWhatsApp}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/25 hover:bg-emerald-300"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>Bagikan ke WhatsApp</span>
          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
