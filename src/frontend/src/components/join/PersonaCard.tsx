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

function loadCanvasImage(src?: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 3500);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawVectorIcon(
  ctx: CanvasRenderingContext2D,
  kind: 'pin' | 'phone' | 'briefcase' | 'calendar',
  x: number,
  y: number
) {
  ctx.save();
  ctx.strokeStyle = '#FFB61B';
  ctx.fillStyle = '#FFB61B';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (kind === 'pin') {
    ctx.beginPath();
    ctx.arc(x + 9, y + 8, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 4.5, y + 10.5);
    ctx.lineTo(x + 9, y + 18);
    ctx.lineTo(x + 13.5, y + 10.5);
    ctx.stroke();
  } else if (kind === 'phone') {
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 3);
    ctx.lineTo(x + 8, y + 3);
    ctx.lineTo(x + 9, y + 7);
    ctx.lineTo(x + 7, y + 9);
    ctx.quadraticCurveTo(x + 9, y + 12, x + 12, y + 13);
    ctx.lineTo(x + 14, y + 11);
    ctx.lineTo(x + 17, y + 12);
    ctx.lineTo(x + 17, y + 16);
    ctx.quadraticCurveTo(x + 5, y + 17, x + 4, y + 3);
    ctx.stroke();
  } else if (kind === 'briefcase') {
    drawRoundedRect(ctx, x + 2, y + 6, 15, 11, 2.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 6);
    ctx.lineTo(x + 6, y + 3.5);
    ctx.lineTo(x + 13, y + 3.5);
    ctx.lineTo(x + 13, y + 6);
    ctx.stroke();
  } else {
    drawRoundedRect(ctx, x + 2, y + 4, 15, 13, 2.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 9);
    ctx.lineTo(x + 17, y + 9);
    ctx.moveTo(x + 6, y + 2);
    ctx.lineTo(x + 6, y + 5.5);
    ctx.moveTo(x + 13, y + 2);
    ctx.lineTo(x + 13, y + 5.5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2
) {
  const words = text.split(' ');
  let line = '';
  let lineCount = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lineCount * lineHeight);
      line = words[i];
      lineCount++;
      if (lineCount >= maxLines - 1) {
        let rest = words.slice(i).join(' ');
        while (ctx.measureText(`${rest}…`).width > maxWidth && rest.length > 3) {
          rest = rest.slice(0, -1);
        }
        ctx.fillText(rest.length < words.slice(i).join(' ').length ? `${rest}…` : rest, x, y + lineCount * lineHeight);
        return;
      }
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, y + lineCount * lineHeight);
  }
}

export async function generatePersonaCardPngBase64(props: PersonaCardProps): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Load semua aset gambar secara paralel (Emblem KSI, Avatar User, Mini Hero, Soul Relic)
  const [emblemImg, avatarImg, heroImg, relicImg] = await Promise.all([
    loadCanvasImage('/favicon-emblem.webp'),
    loadCanvasImage(props.avatarUrl),
    loadCanvasImage(props.heroAvatarUrl),
    loadCanvasImage(props.relicUrl),
  ]);

  // 1. Background Full-Color Gradient Nusantara (Ocean -> Royal -> Deep Navy)
  const bgGrad = ctx.createLinearGradient(0, 0, 1080, 640);
  bgGrad.addColorStop(0, '#071B34');
  bgGrad.addColorStop(0.45, '#0F4C81');
  bgGrad.addColorStop(0.8, '#155E8A');
  bgGrad.addColorStop(1, '#082242');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1080, 640);

  // Ambient Glow Orbs (Gold & Cyan)
  const goldGlow = ctx.createRadialGradient(880, 140, 20, 880, 140, 320);
  goldGlow.addColorStop(0, 'rgba(255, 182, 27, 0.28)');
  goldGlow.addColorStop(1, 'rgba(255, 182, 27, 0)');
  ctx.fillStyle = goldGlow;
  ctx.fillRect(0, 0, 1080, 640);

  const cyanGlow = ctx.createRadialGradient(180, 520, 20, 180, 520, 280);
  cyanGlow.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
  cyanGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = cyanGlow;
  ctx.fillRect(0, 0, 1080, 640);

  // Frame luar rounded gold
  drawRoundedRect(ctx, 20, 20, 1040, 600, 28);
  ctx.strokeStyle = 'rgba(255, 182, 27, 0.85)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 2. Top Header Band (Emblem + Brand + Member ID Pill)
  drawRoundedRect(ctx, 40, 38, 1000, 68, 18);
  ctx.fillStyle = 'rgba(7, 26, 51, 0.62)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (emblemImg) {
    ctx.drawImage(emblemImg, 54, 48, 48, 48);
  }
  ctx.fillStyle = '#FFB61B';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('KOMUNITAS SERAWUNG INDONESIA', 114, 68);
  ctx.fillStyle = '#CBE4F9';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('OFFICIAL MEMBER CARD • SAHABAT ROSO', 114, 90);

  // ID Pill di Kanan Atas
  drawRoundedRect(ctx, 790, 52, 234, 40, 20);
  const pillGrad = ctx.createLinearGradient(790, 52, 1024, 92);
  pillGrad.addColorStop(0, '#FFB61B');
  pillGrad.addColorStop(1, '#FFD447');
  ctx.fillStyle = pillGrad;
  ctx.fill();
  ctx.fillStyle = '#081C34';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`ID: ${props.memberId}`, 907, 77);
  ctx.textAlign = 'left';

  // 3. Left Identity Section: Avatar + Nama + Panggilan
  const avX = 48;
  const avY = 134;
  const avSize = 118;
  drawRoundedRect(ctx, avX, avY, avSize, avSize, 24);
  ctx.fillStyle = '#EAF1F8';
  ctx.fill();

  if (avatarImg) {
    ctx.save();
    drawRoundedRect(ctx, avX, avY, avSize, avSize, 24);
    ctx.clip();
    ctx.drawImage(avatarImg, avX, avY, avSize, avSize);
    ctx.restore();
  } else {
    ctx.fillStyle = '#0F4C81';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText((props.namaPanggilan || props.namaLengkap || 'SR').slice(0, 2).toUpperCase(), avX + avSize / 2, avY + 74);
    ctx.textAlign = 'left';
  }
  drawRoundedRect(ctx, avX, avY, avSize, avSize, 24);
  ctx.strokeStyle = '#FFB61B';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Nama Lengkap & Panggilan
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 30px sans-serif';
  drawFittedText(ctx, (props.namaLengkap || 'Sahabat Roso').toUpperCase(), 184, 166, 460, 36, 2);

  ctx.fillStyle = '#FFD447';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`"${props.namaPanggilan || 'Sahabat'}"`, 184, 224);

  // Badge Verified
  drawRoundedRect(ctx, 184, 236, 178, 26, 13);
  ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
  ctx.fill();
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#A7F3D0';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('✓ SAHABAT ROSO AKTIF', 198, 253);

  // 4. Detail Info Rows dengan Vector Icons
  drawRoundedRect(ctx, 48, 282, 598, 246, 20);
  ctx.fillStyle = 'rgba(7, 26, 51, 0.52)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const rows: Array<{ icon: 'pin' | 'phone' | 'briefcase' | 'calendar'; label: string; val: string }> = [
    { icon: 'pin', label: 'Asal Daerah', val: props.asalDaerah || 'Nusantara' },
    { icon: 'phone', label: 'WhatsApp', val: props.noWhatsapp || '-' },
    {
      icon: 'briefcase',
      label: 'Inquiry / Karya',
      val: `${props.kategoriKegiatan || '-'}${props.namaWadah ? ` • ${props.namaWadah}` : ''}`,
    },
    {
      icon: 'calendar',
      label: 'Lahir & Weton',
      val: props.tanggalLahir
        ? `${props.tanggalLahir}${props.weton ? ` • ${props.weton}` : ''}`
        : '-',
    },
  ];

  rows.forEach((r, idx) => {
    const ry = 312 + idx * 54;
    drawVectorIcon(ctx, r.icon, 68, ry - 15);
    ctx.fillStyle = '#93C5FD';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(r.label.toUpperCase(), 98, ry - 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 17px sans-serif';
    drawFittedText(ctx, r.val, 98, ry + 18, 528, 20, 1);
  });

  // 5. Right Showcase Panel: Mini Hero Avatar + Soul Relic
  drawRoundedRect(ctx, 670, 134, 370, 394, 24);
  const panelGrad = ctx.createLinearGradient(670, 134, 1040, 528);
  panelGrad.addColorStop(0, 'rgba(11, 39, 70, 0.88)');
  panelGrad.addColorStop(1, 'rgba(16, 60, 111, 0.82)');
  ctx.fillStyle = panelGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 182, 27, 0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#FFB61B';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FORTUNE AVATARS • HERO & RELIC', 855, 162);

  // Aura belakang Hero & Relic
  const heroAura = ctx.createRadialGradient(795, 275, 10, 795, 275, 100);
  heroAura.addColorStop(0, 'rgba(255, 182, 27, 0.35)');
  heroAura.addColorStop(1, 'rgba(255, 182, 27, 0)');
  ctx.fillStyle = heroAura;
  ctx.fillRect(680, 175, 350, 210);

  if (heroImg) {
    ctx.drawImage(heroImg, 700, 185, 175, 175);
  }
  if (relicImg) {
    drawRoundedRect(ctx, 892, 210, 122, 122, 20);
    ctx.fillStyle = 'rgba(7, 26, 51, 0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 182, 27, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.drawImage(relicImg, 903, 221, 100, 100);
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#93C5FD';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('HERO ARCHETYPE', 694, 392);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 16px sans-serif';
  drawFittedText(ctx, props.heroTitle || 'Hero Nusantara', 694, 414, 324, 20, 2);

  ctx.fillStyle = '#FFB61B';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('SOUL RELIC', 694, 464);
  ctx.fillStyle = '#FDE68A';
  ctx.font = 'bold 15px sans-serif';
  drawFittedText(ctx, props.relicTitle || 'Relic Nusantara', 694, 486, 324, 20, 2);

  // 6. Footer Strip
  ctx.strokeStyle = 'rgba(255, 182, 27, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(48, 552);
  ctx.lineTo(1032, 552);
  ctx.stroke();

  ctx.fillStyle = '#FFF0CC';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('Connect. Grow. Belong.  •  A Community That Grows Together.', 48, 584);

  ctx.fillStyle = '#93C5FD';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('s-roso-space.pages.dev', 1032, 584);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/png');
}

export function PersonaCard(props: PersonaCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const cleanWa = props.noWhatsapp.replace(/[^0-9]/g, '');
  const inquiryUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Salam Roso ${props.namaPanggilan || props.namaLengkap}, saya terhubung lewat Kartu Sahabat Roso KSI (${props.memberId}).`
  )}`;

  async function handleDownloadPng() {
    const dataUrl = await generatePersonaCardPngBase64(props);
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
      const dataUrl = await generatePersonaCardPngBase64(props);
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
