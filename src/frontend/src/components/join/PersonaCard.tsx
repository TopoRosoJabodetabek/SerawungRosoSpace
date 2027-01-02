'use client';

import { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import QRCode from 'qrcode';
import {
  Briefcase,
  Calendar,
  Download,
  Globe,
  MapPin,
  Printer,
  QrCode,
  Share2,
  Sparkles,
} from 'lucide-react';
import { fetchPublicConfig } from '@/lib/api';
import { CardTemplateLayout, mergeCardLayout } from '@/lib/cardLayout';

export interface SocialMediaMap {
  instagram?: string;
  facebook?: string;
  x?: string;
  threads?: string;
  website?: string;
}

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
  tanggalLahir?: string; // HH-BB-TTTT
  weton?: string;
  heroTitle?: string;
  heroAvatarUrl?: string;
  relicTitle?: string;
  relicUrl?: string;
  socialMedia?: SocialMediaMap;
  registrationDate?: string; // YYYY-MM-DD
  templateUrl?: string;
  layout?: Partial<CardTemplateLayout> | null;
}

const ID_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const HASHTAG_COLORS = [
  { bg: 'rgba(32, 201, 195, 0.18)', border: '#20C9C3', text: '#67E8F9' }, // Electric Teal
  { bg: 'rgba(231, 173, 50, 0.18)', border: '#E7AD32', text: '#FDE68A' }, // Antique Gold
  { bg: 'rgba(167, 123, 239, 0.20)', border: '#A77BEF', text: '#DDD6FE' }, // Lavender
  { bg: 'rgba(34, 181, 115, 0.18)', border: '#22B573', text: '#A7F3D0' }, // Emerald
  { bg: 'rgba(241, 91, 87, 0.18)', border: '#F15B57', text: '#FECACA' }, // Coral Red
];

export function formatIndonesianDob(dob?: string): string {
  if (!dob) return '-';
  const parts = dob.split('-').map((x) => parseInt(x, 10));
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dob;
  const [d, m, y] = parts;
  const monthName = ID_MONTHS[(m - 1 + 12) % 12] || String(m);
  return `${d} ${monthName} ${y}`;
}

export function formatIndonesianIsoDate(iso?: string): string {
  const dateObj = iso ? new Date(`${iso.slice(0, 10)}T00:00:00`) : new Date();
  if (Number.isNaN(dateObj.getTime())) return new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const d = dateObj.getDate();
  const m = ID_MONTHS[dateObj.getMonth()];
  const y = dateObj.getFullYear();
  return `${d} ${m} ${y}`;
}

export function formatPhoneDisplay(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '-';
  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  if (normalized.startsWith('62') && normalized.length >= 10) {
    const rest = normalized.slice(2);
    const p1 = rest.slice(0, 3);
    const p2 = rest.slice(3, 7);
    const p3 = rest.slice(7);
    return `+62 ${p1}-${p2}${p3 ? `-${p3}` : ''}`;
  }
  return `+${normalized}`;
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

function svgElementToImage(svgEl: SVGSVGElement | null): Promise<HTMLImageElement | null> {
  if (!svgEl) return Promise.resolve(null);
  const serialized = new XMLSerializer().serializeToString(svgEl);
  const dataUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialized)}`;
  return loadCanvasImage(dataUri);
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
  kind: 'pin' | 'whatsapp' | 'briefcase' | 'calendar',
  x: number,
  y: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (kind === 'pin') {
    ctx.beginPath();
    ctx.arc(x + 9, y + 7.5, 4.8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 4.5, y + 10);
    ctx.lineTo(x + 9, y + 18);
    ctx.lineTo(x + 13.5, y + 10);
    ctx.stroke();
  } else if (kind === 'whatsapp') {
    ctx.beginPath();
    ctx.arc(x + 9.5, y + 9.5, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 6.5, y + 6.5);
    ctx.quadraticCurveTo(x + 8, y + 12, x + 13, y + 12.5);
    ctx.stroke();
  } else if (kind === 'briefcase') {
    drawRoundedRect(ctx, x + 2, y + 5.5, 15, 11, 2.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 6.5, y + 5.5);
    ctx.lineTo(x + 6.5, y + 3);
    ctx.lineTo(x + 12.5, y + 3);
    ctx.lineTo(x + 12.5, y + 5.5);
    ctx.stroke();
  } else {
    drawRoundedRect(ctx, x + 2, y + 4, 15, 13, 2.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 8.5);
    ctx.lineTo(x + 17, y + 8.5);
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
        ctx.fillText(
          rest.length < words.slice(i).join(' ').length ? `${rest}…` : rest,
          x,
          y + lineCount * lineHeight
        );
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

export async function generatePersonaCardPngBase64(
  props: PersonaCardProps,
  options?: { mimeType?: 'image/png' | 'image/jpeg'; qrSvgElement?: SVGSVGElement | null }
): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 675; // 16:9 Landscape HD
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const cleanWa = props.noWhatsapp.replace(/[^0-9]/g, '');
  const inquiryUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Salam Roso ${props.namaPanggilan || props.namaLengkap}, saya terhubung lewat Kartu Sahabat Roso KSI (${props.memberId}).`
  )}`;

  const qrPromise = options?.qrSvgElement
    ? svgElementToImage(options.qrSvgElement)
    : QRCode.toDataURL(inquiryUrl, {
        errorCorrectionLevel: 'H',
        margin: 1,
        width: 320,
        color: { dark: '#062B48', light: '#FFFFFF' },
      })
        .then((url) => loadCanvasImage(url))
        .catch(() => null);

  const [emblemImg, avatarImg, heroImg, relicImg, qrImg, templateImg] = await Promise.all([
    loadCanvasImage('/favicon-emblem.webp'),
    loadCanvasImage(props.avatarUrl),
    loadCanvasImage(props.heroAvatarUrl),
    loadCanvasImage(props.relicUrl),
    qrPromise,
    loadCanvasImage(props.templateUrl),
    typeof document !== 'undefined' && document.fonts
      ? document.fonts.load("32px 'Photograph'").catch(() => null)
      : Promise.resolve(null),
  ]);

  // MODE TEMPLATE CUSTOM: Background penuh dari Admin Upload, engine hanya menempelkan data di atasnya sesuai konstanta Layout (1:1 dengan Editor)!
  if (templateImg) {
    const L = mergeCardLayout(props.layout);
    const px = (pct: number) => (pct / 100) * 1200;
    const py = (pct: number) => (pct / 100) * 675;

    ctx.drawImage(templateImg, 0, 0, 1200, 675);
    ctx.save();
    ctx.textBaseline = 'top';

    const drawSingleLineFit = (
      text: string,
      x: number,
      y: number,
      maxW: number,
      align: CanvasTextAlign = 'left',
      lineHeight = 20,
      maxLines = 3
    ) => {
      const words = String(text || '').split(/\s+/).filter(Boolean);
      const lines: string[] = [];
      let current = '';

      for (const word of words) {
        const test = current ? `${current} ${word}` : word;
        if (ctx.measureText(test).width <= maxW) {
          current = test;
        } else if (current) {
          lines.push(current);
          current = word;
          if (lines.length >= maxLines - 1) break;
        } else {
          // Satu kata lebih panjang dari maxW -> pecah karakter
          let chunk = '';
          for (const ch of word) {
            if (ctx.measureText(chunk + ch).width > maxW && chunk) {
              lines.push(chunk);
              chunk = ch;
              if (lines.length >= maxLines - 1) break;
            } else {
              chunk += ch;
            }
          }
          current = chunk;
        }
      }
      if (current && lines.length < maxLines) {
        lines.push(current);
      }
      if (lines.length === 0) lines.push(text);

      ctx.textAlign = align;
      const drawX = align === 'center' ? x + maxW / 2 : align === 'right' ? x + maxW : x;
      lines.forEach((ln, idx) => {
        ctx.fillText(ln, drawX, y + idx * lineHeight);
      });
      ctx.textAlign = 'left';
    };

    // 1. ID ANGGOTA
    ctx.fillStyle = L.memberId.color;
    ctx.font = `bold ${L.memberId.fontSize}px ${L.memberId.fontFamily || 'monospace'}`;
    drawSingleLineFit(props.memberId, px(L.memberId.x), py(L.memberId.y), px(L.memberId.w), L.memberId.align || 'left');

    // 2. Avatar Box
    const tAvX = px(L.avatar.x);
    const tAvY = py(L.avatar.y);
    const tAvW = px(L.avatar.w);
    const tAvH = py(L.avatar.h);
    if (avatarImg) {
      ctx.save();
      drawRoundedRect(ctx, tAvX, tAvY, tAvW, tAvH, 20);
      ctx.clip();
      ctx.drawImage(avatarImg, tAvX, tAvY, tAvW, tAvH);
      ctx.restore();
    } else {
      ctx.fillStyle = L.avatar.color;
      ctx.font = 'bold 42px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        (props.namaPanggilan || props.namaLengkap || 'SR').slice(0, 2).toUpperCase(),
        tAvX + tAvW / 2,
        tAvY + tAvH * 0.35
      );
      ctx.textAlign = 'left';
    }

    // 3. Nama Lengkap & Panggilan
    ctx.fillStyle = L.namaLengkap.color;
    ctx.font = `bold ${L.namaLengkap.fontSize}px ${L.namaLengkap.fontFamily || 'Plus Jakarta Sans, sans-serif'}`;
    drawSingleLineFit(
      props.namaLengkap || 'Sahabat Roso',
      px(L.namaLengkap.x),
      py(L.namaLengkap.y),
      px(L.namaLengkap.w),
      L.namaLengkap.align || 'left',
      Math.round(L.namaLengkap.fontSize * 1.18)
    );

    ctx.fillStyle = L.namaPanggilan.color;
    ctx.font = `italic bold ${L.namaPanggilan.fontSize}px ${L.namaPanggilan.fontFamily || 'Plus Jakarta Sans, sans-serif'}`;
    drawSingleLineFit(
      `"${props.namaPanggilan || 'Sahabat Roso'}"`,
      px(L.namaPanggilan.x),
      py(L.namaPanggilan.y),
      px(L.namaPanggilan.w),
      L.namaPanggilan.align || 'left',
      Math.round(L.namaPanggilan.fontSize * 1.18)
    );

    // 4. 4 Baris Info (Lokasi, WhatsApp, Inquiry, Lahir | Weton)
    const dobTextTpl = `${formatIndonesianDob(props.tanggalLahir)}${props.weton ? ` | ${props.weton}` : ''}`;
    const infoPairs: Array<[typeof L.asalDaerah, string, boolean]> = [
      [L.asalDaerah, props.asalDaerah || 'Nusantara', false],
      [L.noWhatsapp, formatPhoneDisplay(props.noWhatsapp), true],
      [
        L.inquiry,
        `${props.kategoriKegiatan || 'Sahabat Roso'}${props.namaWadah ? ` • ${props.namaWadah}` : ''}`,
        false,
      ],
      [L.lahirWeton, dobTextTpl, false],
    ];
    infoPairs.forEach(([cfg, txt, isMono]) => {
      ctx.fillStyle = cfg.color;
      const fFam = cfg.fontFamily || (isMono ? 'monospace' : 'Plus Jakarta Sans, sans-serif');
      ctx.font = isMono ? `bold ${cfg.fontSize}px ${fFam}` : `600 ${cfg.fontSize}px ${fFam}`;
      drawSingleLineFit(txt, px(cfg.x), py(cfg.y), px(cfg.w), cfg.align || 'left', Math.round(cfg.fontSize * 1.18));
    });

    // 5. Gambar Hero & Relic + 2 Pill Personality Badges (Hero & Relic)
    if (heroImg) {
      ctx.drawImage(
        heroImg,
        px(L.heroImage.x),
        py(L.heroImage.y),
        px(L.heroImage.w),
        py(L.heroImage.h)
      );
    }
    if (relicImg) {
      ctx.drawImage(
        relicImg,
        px(L.relicImage.x),
        py(L.relicImage.y),
        px(L.relicImage.w),
        py(L.relicImage.h)
      );
    }

    ctx.fillStyle = L.heroBadge.color;
    ctx.font = `bold ${L.heroBadge.fontSize}px ${L.heroBadge.fontFamily || 'Plus Jakarta Sans, sans-serif'}`;
    drawSingleLineFit(props.heroTitle || 'Hero Nusantara', px(L.heroBadge.x), py(L.heroBadge.y), px(L.heroBadge.w));

    ctx.fillStyle = L.relicBadge.color;
    ctx.font = `bold ${L.relicBadge.fontSize}px ${L.relicBadge.fontFamily || 'Plus Jakarta Sans, sans-serif'}`;
    drawSingleLineFit(props.relicTitle || 'Relic Nusantara', px(L.relicBadge.x), py(L.relicBadge.y), px(L.relicBadge.w));

    // 6. QR Code dengan Logo KSI di Tengah
    const qrX = px(L.qrCode.x);
    const qrY = py(L.qrCode.y);
    const qrW = px(L.qrCode.w);
    const qrH = py(L.qrCode.h);
    const qrSize = Math.min(qrW, qrH);
    const qrOffsetX = qrX + (qrW - qrSize) / 2;
    const qrOffsetY = qrY + (qrH - qrSize) / 2;
    if (qrImg) {
      ctx.drawImage(qrImg, qrOffsetX, qrOffsetY, qrSize, qrSize);
    }
    if (emblemImg) {
      const embSize = Math.round(qrSize * 0.23);
      const embPad = 4;
      drawRoundedRect(
        ctx,
        qrOffsetX + (qrSize - embSize) / 2 - embPad,
        qrOffsetY + (qrSize - embSize) / 2 - embPad,
        embSize + embPad * 2,
        embSize + embPad * 2,
        8
      );
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.drawImage(
        emblemImg,
        qrOffsetX + (qrSize - embSize) / 2,
        qrOffsetY + (qrSize - embSize) / 2,
        embSize,
        embSize
      );
    }

    // 8. Tanggal Daftar
    ctx.fillStyle = L.tanggalDaftar.color;
    ctx.font = `bold ${L.tanggalDaftar.fontSize}px ${L.tanggalDaftar.fontFamily || 'Plus Jakarta Sans, sans-serif'}`;
    drawSingleLineFit(
      formatIndonesianIsoDate(props.registrationDate),
      px(L.tanggalDaftar.x),
      py(L.tanggalDaftar.y),
      px(L.tanggalDaftar.w),
      L.tanggalDaftar.align || 'center'
    );

    ctx.restore();
    const mime = options?.mimeType || 'image/png';
    return canvas.toDataURL(mime, 0.96);
  }

  // 1. Nusantara Sunset x Midnight Navy Background
  const bgGrad = ctx.createLinearGradient(0, 0, 1200, 675);
  bgGrad.addColorStop(0, '#062B48');
  bgGrad.addColorStop(0.5, '#073B60');
  bgGrad.addColorStop(1, '#124E78');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1200, 675);

  // Warm Golden Sunset Glow
  const sunsetGlow = ctx.createRadialGradient(840, 440, 30, 840, 440, 460);
  sunsetGlow.addColorStop(0, 'rgba(231, 173, 50, 0.28)');
  sunsetGlow.addColorStop(0.6, 'rgba(32, 201, 195, 0.10)');
  sunsetGlow.addColorStop(1, 'rgba(6, 43, 72, 0)');
  ctx.fillStyle = sunsetGlow;
  ctx.fillRect(0, 0, 1200, 675);

  // Silhouette Gunung & Atap Joglo Nusantara (subtle background)
  ctx.fillStyle = 'rgba(6, 43, 72, 0.45)';
  ctx.beginPath();
  ctx.moveTo(0, 675);
  ctx.lineTo(0, 565);
  ctx.lineTo(220, 490);
  ctx.lineTo(420, 550);
  ctx.lineTo(660, 460);
  ctx.lineTo(920, 535);
  ctx.lineTo(1200, 475);
  ctx.lineTo(1200, 675);
  ctx.closePath();
  ctx.fill();

  // Atap Joglo siluet kanan bawah
  ctx.fillStyle = 'rgba(231, 173, 50, 0.08)';
  ctx.beginPath();
  ctx.moveTo(640, 610);
  ctx.lineTo(750, 545);
  ctx.lineTo(790, 515);
  ctx.lineTo(830, 545);
  ctx.lineTo(940, 610);
  ctx.closePath();
  ctx.fill();

  // Antique Gold Outer Border
  drawRoundedRect(ctx, 18, 18, 1164, 639, 28);
  ctx.strokeStyle = '#E7AD32';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // 2. TOP LEFT — KSI BRANDING (Logo in White Rounded Rect)
  drawRoundedRect(ctx, 42, 36, 62, 62, 16);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E7AD32';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (emblemImg) {
    ctx.drawImage(emblemImg, 48, 42, 50, 50);
  }
  ctx.fillStyle = '#FFF4D9';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Komunitas Serawung Indonesia', 118, 62);
  ctx.fillStyle = '#E7AD32';
  ctx.font = 'italic 14px sans-serif';
  ctx.fillText('Ruang Bertemu, Berbagi, Bertumbuh.', 118, 86);

  // TOP RIGHT — MEMBERSHIP ID BOX
  drawRoundedRect(ctx, 912, 36, 244, 66, 16);
  ctx.fillStyle = '#062B48';
  ctx.fill();
  ctx.strokeStyle = '#E7AD32';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#E7AD32';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ID ANGGOTA', 1034, 58);
  ctx.fillStyle = '#FFF4D9';
  ctx.font = 'bold 21px monospace';
  ctx.fillText(props.memberId, 1034, 86);
  ctx.textAlign = 'left';

  // 3. LEFT SIDE — MEMBER PROFILE (Avatar + Name + Nickname)
  const avX = 44;
  const avY = 124;
  const avSize = 114;
  drawRoundedRect(ctx, avX, avY, avSize, avSize, 22);
  ctx.fillStyle = '#FFF4D9';
  ctx.fill();
  if (avatarImg) {
    ctx.save();
    drawRoundedRect(ctx, avX, avY, avSize, avSize, 22);
    ctx.clip();
    ctx.drawImage(avatarImg, avX, avY, avSize, avSize);
    ctx.restore();
  } else {
    ctx.fillStyle = '#062B48';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText((props.namaPanggilan || props.namaLengkap || 'SR').slice(0, 2).toUpperCase(), avX + avSize / 2, avY + 72);
    ctx.textAlign = 'left';
  }
  drawRoundedRect(ctx, avX, avY, avSize, avSize, 22);
  ctx.strokeStyle = '#E7AD32';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#FFF4D9';
  ctx.font = 'bold 34px sans-serif';
  drawFittedText(ctx, props.namaLengkap || 'Sahabat Roso', 176, 158, 690, 38, 2);

  ctx.fillStyle = '#E7AD32';
  ctx.font = 'italic bold 21px sans-serif';
  ctx.fillText(`"${props.namaPanggilan || 'Sahabat Roso'}"`, 176, 222);

  // 4. PERSONAL INFORMATION (Colorful SVG-style Vector Icons)
  const infoStartY = 262;
  const dobText = `${formatIndonesianDob(props.tanggalLahir)}${props.weton ? ` | ${props.weton}` : ''}`;
  const infoRows: Array<{ icon: 'pin' | 'whatsapp' | 'briefcase' | 'calendar'; color: string; text: string; large?: boolean }> = [
    { icon: 'pin', color: '#F15B57', text: props.asalDaerah || 'Nusantara' },
    { icon: 'whatsapp', color: '#22B573', text: formatPhoneDisplay(props.noWhatsapp), large: true },
    {
      icon: 'briefcase',
      color: '#20C9C3',
      text: `${props.kategoriKegiatan || 'Sahabat Roso'}${props.namaWadah ? ` • ${props.namaWadah}` : ''}`,
    },
    { icon: 'calendar', color: '#E7AD32', text: dobText },
  ];

  infoRows.forEach((row, idx) => {
    const ry = infoStartY + idx * 38;
    drawVectorIcon(ctx, row.icon, 46, ry - 14, row.color);
    ctx.fillStyle = row.large ? '#A7F3D0' : '#FFFFFF';
    ctx.font = row.large ? 'bold 21px monospace' : '600 17px sans-serif';
    drawFittedText(ctx, row.text, 78, ry + 2, 780, 20, 1);
  });

  // 5. SOCIAL MEDIA CHIPS (Only populated)
  const socList = [
    props.socialMedia?.instagram ? `IG: ${props.socialMedia.instagram}` : '',
    props.socialMedia?.facebook ? `FB: ${props.socialMedia.facebook}` : '',
    props.socialMedia?.x ? `X: ${props.socialMedia.x}` : '',
    props.socialMedia?.threads ? `Threads: ${props.socialMedia.threads}` : '',
    props.socialMedia?.website ? `Web: ${props.socialMedia.website}` : '',
  ].filter(Boolean);

  if (socList.length > 0) {
    let sx = 46;
    const sy = 414;
    ctx.font = 'bold 12px sans-serif';
    socList.slice(0, 4).forEach((item) => {
      const w = Math.min(205, ctx.measureText(item).width + 20);
      drawRoundedRect(ctx, sx, sy, w, 26, 8);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(32, 201, 195, 0.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#E2E8F0';
      ctx.fillText(item.slice(0, 26), sx + 10, sy + 17);
      sx += w + 8;
    });
  }

  // 6. PERSONALITY BADGES (Hero + Relic + Mini Images)
  const badgeY = socList.length > 0 ? 454 : 422;
  drawRoundedRect(ctx, 46, badgeY, 405, 80, 16);
  ctx.fillStyle = 'rgba(6, 43, 72, 0.78)';
  ctx.fill();
  ctx.strokeStyle = '#E7AD32';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  if (heroImg) ctx.drawImage(heroImg, 54, badgeY + 8, 64, 64);
  ctx.fillStyle = '#20C9C3';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('HERO ARCHETYPE', 126, badgeY + 24);
  ctx.fillStyle = '#FFF4D9';
  ctx.font = 'bold 15px sans-serif';
  drawFittedText(ctx, props.heroTitle || 'Hero Nusantara', 126, badgeY + 46, 312, 18, 2);

  drawRoundedRect(ctx, 464, badgeY, 405, 80, 16);
  ctx.fillStyle = 'rgba(6, 43, 72, 0.78)';
  ctx.fill();
  ctx.strokeStyle = '#E7AD32';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  if (relicImg) ctx.drawImage(relicImg, 474, badgeY + 10, 60, 60);
  ctx.fillStyle = '#E7AD32';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('SOUL RELIC', 544, badgeY + 24);
  ctx.fillStyle = '#FDE68A';
  ctx.font = 'bold 15px sans-serif';
  drawFittedText(ctx, props.relicTitle || 'Relic Nusantara', 544, badgeY + 46, 312, 18, 2);

  // 8. RIGHT SIDE — QR CODE BOX + BOTTOM RIGHT REGISTRATION DATE BOX
  drawRoundedRect(ctx, 912, 130, 244, 286, 20);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E7AD32';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  if (qrImg) {
    ctx.drawImage(qrImg, 932, 146, 204, 204);
    if (emblemImg) {
      drawRoundedRect(ctx, 1012, 226, 44, 44, 10);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.drawImage(emblemImg, 1016, 230, 36, 36);
    }
  } else {
    ctx.fillStyle = '#062B48';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('QR INQUIRY WA', 1034, 252);
  }
  ctx.fillStyle = '#062B48';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SCAN INQUIRY WA', 1034, 384);
  ctx.fillStyle = '#124E78';
  ctx.font = '600 11px monospace';
  ctx.fillText(formatPhoneDisplay(props.noWhatsapp), 1034, 404);
  ctx.textAlign = 'left';

  // BOTTOM RIGHT — REGISTRATION DATE (Warm Ivory + Navy Text + Gold Outline)
  drawRoundedRect(ctx, 912, 434, 244, 100, 18);
  ctx.fillStyle = '#FFF4D9';
  ctx.fill();
  ctx.strokeStyle = '#E7AD32';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  drawVectorIcon(ctx, 'calendar', 930, 452, '#062B48');
  ctx.fillStyle = '#124E78';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('TANGGAL DAFTAR', 956, 466);
  ctx.fillStyle = '#062B48';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText(formatIndonesianIsoDate(props.registrationDate), 930, 502);

  // Footer Brand Line
  ctx.fillStyle = '#FFF4D9';
  ctx.font = '600 13px sans-serif';
  ctx.fillText('Connect. Grow. Belong.  •  s-roso-space.pages.dev', 46, 616);

  const mime = options?.mimeType || 'image/png';
  return canvas.toDataURL(mime, 0.96);
}

export function PersonaCard(props: PersonaCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const qrWrapRef = useRef<HTMLDivElement>(null);
  const [cardWidth, setCardWidth] = useState(900);
  const [fetchedTemplateUrl, setFetchedTemplateUrl] = useState(props.templateUrl || '');
  const [fetchedLayout, setFetchedLayout] = useState<Partial<CardTemplateLayout> | null>(
    props.layout || null
  );

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth > 0) setCardWidth(el.clientWidth);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fetchedTemplateUrl, props.templateUrl]);

  const cardScale = cardWidth / 1200;

  useEffect(() => {
    if (props.templateUrl && props.layout) {
      setFetchedTemplateUrl(props.templateUrl);
      setFetchedLayout(props.layout);
      return;
    }
    let active = true;
    fetchPublicConfig().then((cfg) => {
      if (!active) return;
      if (!props.templateUrl && cfg.card_template_url) {
        setFetchedTemplateUrl(cfg.card_template_url);
      }
      if (!props.layout && cfg.card_template_layout) {
        setFetchedLayout(cfg.card_template_layout);
      }
    });
    return () => {
      active = false;
    };
  }, [props.templateUrl, props.layout]);

  const effectiveTemplateUrl = props.templateUrl || fetchedTemplateUrl;
  const L = mergeCardLayout(props.layout || fetchedLayout);
  const exportProps: PersonaCardProps = {
    ...props,
    templateUrl: effectiveTemplateUrl,
    layout: L,
  };

  const cleanWa = props.noWhatsapp.replace(/[^0-9]/g, '');
  const inquiryUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Salam Roso ${props.namaPanggilan || props.namaLengkap}, saya terhubung lewat Kartu Sahabat Roso KSI (${props.memberId}).`
  )}`;

  const formattedDobWeton = `${formatIndonesianDob(props.tanggalLahir)}${
    props.weton ? ` | ${props.weton}` : ''
  }`;
  const formattedRegDate = formatIndonesianIsoDate(props.registrationDate);
  const formattedPhone = formatPhoneDisplay(props.noWhatsapp);

  const socialItems = [
    { key: 'ig', label: props.socialMedia?.instagram, color: 'text-pink-400 border-pink-400/40', prefix: 'IG' },
    { key: 'fb', label: props.socialMedia?.facebook, color: 'text-sky-400 border-sky-400/40', prefix: 'FB' },
    { key: 'x', label: props.socialMedia?.x, color: 'text-slate-200 border-slate-400/40', prefix: 'X' },
    { key: 'th', label: props.socialMedia?.threads, color: 'text-purple-300 border-purple-400/40', prefix: 'Threads' },
    { key: 'web', label: props.socialMedia?.website, color: 'text-teal-300 border-teal-400/40', prefix: 'Web' },
  ].filter((item) => Boolean(item.label && item.label.trim()));

  async function renderExport(mimeType: 'image/png' | 'image/jpeg') {
    const svgEl = qrWrapRef.current?.querySelector('svg') || null;
    const dataUrl = await generatePersonaCardPngBase64(exportProps, {
      mimeType,
      qrSvgElement: svgEl,
    });
    if (!dataUrl) return;
    const ext = mimeType === 'image/jpeg' ? 'jpg' : 'png';
    const link = document.createElement('a');
    link.download = `Kartu_Sahabat_Roso_${props.namaPanggilan || props.memberId}.${ext}`;
    link.href = dataUrl;
    link.click();
  }

  async function handlePrintCard() {
    const svgEl = qrWrapRef.current?.querySelector('svg') || null;
    const dataUrl = await generatePersonaCardPngBase64(exportProps, {
      mimeType: 'image/png',
      qrSvgElement: svgEl,
    });
    if (!dataUrl) return;
    const win = window.open('', '_blank', 'width=1000,height=650');
    if (!win) {
      window.print();
      return;
    }
    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Kartu Anggota KSI - ${props.namaLengkap}</title>
          <style>
            @page { size: 85.6mm 54mm landscape; margin: 0; }
            body { margin: 0; display: flex; align-items: center; justify-content: center; min-height: 100vh; background: #062B48; }
            img { width: 100%; max-width: 900px; height: auto; border-radius: 18px; }
            @media print { body { background: #fff; } img { width: 85.6mm; height: 54mm; border-radius: 4mm; } }
          </style>
        </head>
        <body>
          <img src="${dataUrl}" onload="window.print();" />
        </body>
      </html>
    `);
    win.document.close();
  }

  async function handleShareWhatsApp() {
    const text =
      `Salam Roso! Saya baru saja bergabung di *Komunitas Serawung Indonesia (KSI) / Toporoso* ✨\n\n` +
      `👤 Nama: ${props.namaLengkap} (${props.namaPanggilan})\n` +
      `📍 Asal Daerah: ${props.asalDaerah || '-'}\n` +
      (props.tanggalLahir ? `🎂 Lahir & Weton: ${formattedDobWeton}\n` : '') +
      (props.heroTitle ? `🛡️ Hero & Relic: ${props.heroTitle} • ${props.relicTitle || '-'}\n` : '') +
      `💼 Aktivitas / Inquiry: ${props.kategoriKegiatan}${props.namaWadah ? ` — ${props.namaWadah}` : ''}\n` +
      `🆔 ID Anggota: ${props.memberId}\n\n` +
      `Connect. Grow. Belong. Yuk gabung juga di https://s-roso-space.pages.dev/JoinSerawung`;

    try {
      const svgEl = qrWrapRef.current?.querySelector('svg') || null;
      const dataUrl = await generatePersonaCardPngBase64(exportProps, {
        mimeType: 'image/png',
        qrSvgElement: svgEl,
      });
      if (dataUrl) {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const file = new File(
          [blob],
          `Kartu_Sahabat_Roso_${props.namaPanggilan || props.memberId}.png`,
          { type: 'image/png' }
        );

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
      {effectiveTemplateUrl ? (
        /* MODE TEMPLATE KUSTOM: Background Template dari Drive + Overlay Data Otomatis */
        <div
          ref={cardRef}
          className="relative aspect-[16/9] w-full overflow-hidden rounded-[22px] border-2 border-[#E7AD32] bg-[#062B48] shadow-[0_20px_50px_rgba(6,43,72,0.45)]"
        >
          <img
            src={effectiveTemplateUrl}
            alt="Template Kartu ID KSI"
            crossOrigin="anonymous"
            className="h-full w-full object-fill select-none"
          />

          {/* ID Anggota */}
          <div
            style={{
              left: `${L.memberId.x}%`,
              top: `${L.memberId.y}%`,
              width: `${L.memberId.w}%`,
              color: L.memberId.color,
              fontSize: `${Math.max(7, L.memberId.fontSize * cardScale)}px`,
              textAlign: L.memberId.align || 'left',
            }}
            className="absolute whitespace-normal break-words font-mono leading-tight font-extrabold"
          >
            {props.memberId}
          </div>

          {/* Avatar Box */}
          <div
            style={{
              left: `${L.avatar.x}%`,
              top: `${L.avatar.y}%`,
              width: `${L.avatar.w}%`,
              height: `${L.avatar.h}%`,
            }}
            className="absolute overflow-hidden rounded-xl sm:rounded-2xl"
          >
            {props.avatarUrl ? (
              <img
                src={props.avatarUrl}
                alt={props.namaPanggilan}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#FFF4D9] font-heading text-sm sm:text-xl font-extrabold text-[#062B48]">
                {(props.namaPanggilan || props.namaLengkap || 'SR').slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>

          {/* Nama Lengkap & Panggilan */}
          <div
            style={{
              left: `${L.namaLengkap.x}%`,
              top: `${L.namaLengkap.y}%`,
              width: `${L.namaLengkap.w}%`,
              color: L.namaLengkap.color,
              fontSize: `${Math.max(8, L.namaLengkap.fontSize * cardScale)}px`,
              fontFamily: L.namaLengkap.fontFamily || 'Plus Jakarta Sans, sans-serif',
            }}
            className="absolute whitespace-normal break-words font-heading leading-tight font-extrabold"
          >
            {props.namaLengkap}
          </div>
          <div
            style={{
              left: `${L.namaPanggilan.x}%`,
              top: `${L.namaPanggilan.y}%`,
              width: `${L.namaPanggilan.w}%`,
              color: L.namaPanggilan.color,
              fontSize: `${Math.max(7, L.namaPanggilan.fontSize * cardScale)}px`,
              fontFamily: L.namaPanggilan.fontFamily || 'Plus Jakarta Sans, sans-serif',
            }}
            className="absolute whitespace-normal break-words leading-tight italic font-bold"
          >
            &ldquo;{props.namaPanggilan}&rdquo;
          </div>

          {/* 4 Baris Info Personal */}
          <div
            style={{ left: `${L.asalDaerah.x}%`, top: `${L.asalDaerah.y}%`, width: `${L.asalDaerah.w}%`, color: L.asalDaerah.color, fontSize: `${Math.max(6, L.asalDaerah.fontSize * cardScale)}px`, fontFamily: L.asalDaerah.fontFamily || 'Plus Jakarta Sans, sans-serif' }}
            className="absolute whitespace-normal break-words leading-tight font-semibold"
          >
            {props.asalDaerah || 'Nusantara'}
          </div>
          <div
            style={{ left: `${L.noWhatsapp.x}%`, top: `${L.noWhatsapp.y}%`, width: `${L.noWhatsapp.w}%`, color: L.noWhatsapp.color, fontSize: `${Math.max(6, L.noWhatsapp.fontSize * cardScale)}px`, fontFamily: L.noWhatsapp.fontFamily || 'monospace' }}
            className="absolute whitespace-normal break-words font-mono leading-tight font-bold"
          >
            {formattedPhone}
          </div>
          <div
            style={{ left: `${L.inquiry.x}%`, top: `${L.inquiry.y}%`, width: `${L.inquiry.w}%`, color: L.inquiry.color, fontSize: `${Math.max(6, L.inquiry.fontSize * cardScale)}px`, fontFamily: L.inquiry.fontFamily || 'Plus Jakarta Sans, sans-serif' }}
            className="absolute whitespace-normal break-words leading-tight font-semibold"
          >
            {props.kategoriKegiatan}
            {props.namaWadah ? ` • ${props.namaWadah}` : ''}
          </div>
          <div
            style={{ left: `${L.lahirWeton.x}%`, top: `${L.lahirWeton.y}%`, width: `${L.lahirWeton.w}%`, color: L.lahirWeton.color, fontSize: `${Math.max(6, L.lahirWeton.fontSize * cardScale)}px`, fontFamily: L.lahirWeton.fontFamily || 'Plus Jakarta Sans, sans-serif' }}
            className="absolute whitespace-normal break-words leading-tight font-semibold"
          >
            {formattedDobWeton}
          </div>

          {/* Gambar Hero & Relic */}
          {props.heroAvatarUrl && (
            <div
              style={{
                left: `${L.heroImage.x}%`,
                top: `${L.heroImage.y}%`,
                width: `${L.heroImage.w}%`,
                height: `${L.heroImage.h}%`,
              }}
              className="absolute flex items-center justify-center overflow-hidden"
            >
              <img
                src={props.heroAvatarUrl}
                alt={props.heroTitle || 'Hero'}
                className="h-full w-full object-contain"
              />
            </div>
          )}
          {props.relicUrl && (
            <div
              style={{
                left: `${L.relicImage.x}%`,
                top: `${L.relicImage.y}%`,
                width: `${L.relicImage.w}%`,
                height: `${L.relicImage.h}%`,
              }}
              className="absolute flex items-center justify-center overflow-hidden"
            >
              <img
                src={props.relicUrl}
                alt={props.relicTitle || 'Relic'}
                className="h-full w-full object-contain"
              />
            </div>
          )}

          {/* 2 Personality Pills */}
          <div
            style={{ left: `${L.heroBadge.x}%`, top: `${L.heroBadge.y}%`, width: `${L.heroBadge.w}%`, color: L.heroBadge.color, fontSize: `${Math.max(6, L.heroBadge.fontSize * cardScale)}px`, fontFamily: L.heroBadge.fontFamily || 'Plus Jakarta Sans, sans-serif' }}
            className="absolute whitespace-normal break-words leading-tight font-bold"
          >
            {props.heroTitle || 'Hero Nusantara'}
          </div>
          <div
            style={{ left: `${L.relicBadge.x}%`, top: `${L.relicBadge.y}%`, width: `${L.relicBadge.w}%`, color: L.relicBadge.color, fontSize: `${Math.max(6, L.relicBadge.fontSize * cardScale)}px`, fontFamily: L.relicBadge.fontFamily || 'Plus Jakarta Sans, sans-serif' }}
            className="absolute whitespace-normal break-words leading-tight font-bold"
          >
            {props.relicTitle || 'Relic Nusantara'}
          </div>

          {/* QR Code berlogo KSI di Tengah */}
          <div
            ref={qrWrapRef}
            style={{
              left: `${L.qrCode.x}%`,
              top: `${L.qrCode.y}%`,
              width: `${L.qrCode.w}%`,
              height: `${L.qrCode.h}%`,
            }}
            className="absolute flex items-center justify-center rounded-lg bg-white p-1"
          >
            <QRCodeSVG
              value={inquiryUrl}
              size={148}
              level="H"
              fgColor="#062B48"
              className="h-full w-full"
              imageSettings={{
                src: '/favicon-emblem.webp',
                height: 32,
                width: 32,
                excavate: true,
              }}
            />
          </div>

          {/* Tanggal Daftar */}
          <div
            style={{
              left: `${L.tanggalDaftar.x}%`,
              top: `${L.tanggalDaftar.y}%`,
              width: `${L.tanggalDaftar.w}%`,
              color: L.tanggalDaftar.color,
              fontSize: `${Math.max(6, L.tanggalDaftar.fontSize * cardScale)}px`,
              textAlign: L.tanggalDaftar.align || 'center',
            }}
            className="absolute whitespace-normal break-words leading-tight font-extrabold"
          >
            {formattedRegDate}
          </div>
        </div>
      ) : (
        /* MODE DEFAULT: KSI Membership Card (Landscape 16:9 Nusantara x Midnight Navy x Antique Gold) */
        <div
          ref={cardRef}
          className="relative overflow-hidden rounded-[26px] border-[3px] border-[#E7AD32] bg-gradient-to-br from-[#062B48] via-[#073B60] to-[#124E78] p-5 sm:p-7 text-[#FFF4D9] shadow-[0_20px_50px_rgba(6,43,72,0.45)]"
        >
        {/* Ambient Nusantara Sunset Glow & Joglo Silhouette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -bottom-16 h-72 w-72 rounded-full bg-[#E7AD32]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/3 top-0 h-44 w-44 rounded-full bg-[#20C9C3]/10 blur-3xl"
        />

        {/* Top Row: A. KSI Branding + B. Membership ID */}
        <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E7AD32] bg-white p-1 shadow-sm">
              <img
                src="/favicon-emblem.webp"
                alt="Logo KSI"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <p className="font-heading text-sm sm:text-base font-extrabold text-[#FFF4D9]">
                Komunitas Serawung Indonesia
              </p>
              <p className="text-[11px] italic font-medium text-[#E7AD32]">
                Ruang Bertemu, Berbagi, Bertumbuh.
              </p>
            </div>
          </div>

          <div className="rounded-xl border-2 border-[#E7AD32] bg-[#062B48] px-3.5 py-1.5 text-center shadow-sm">
            <p className="text-[9px] font-bold uppercase tracking-widest text-[#E7AD32]">
              ID ANGGOTA
            </p>
            <p className="font-mono text-sm sm:text-base font-extrabold text-[#FFF4D9]">
              {props.memberId}
            </p>
          </div>
        </div>

        {/* Main Content: Left (Profile + Info + Badges + Hashtags) & Right (QR + Tanggal Daftar) */}
        <div className="relative mt-5 grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-4 lg:col-span-8">
            {/* C. Member Profile */}
            <div className="flex items-center gap-3.5">
              {props.avatarUrl ? (
                <img
                  src={props.avatarUrl}
                  alt={`Avatar ${props.namaPanggilan}`}
                  className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-2xl border-2 border-[#E7AD32] bg-[#FFF4D9] object-cover shadow-md"
                />
              ) : (
                <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-[#E7AD32] bg-[#FFF4D9] font-heading text-xl font-extrabold text-[#062B48]">
                  {(props.namaPanggilan || props.namaLengkap || 'SR').slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <h2 className="font-heading text-xl sm:text-3xl font-extrabold leading-tight text-[#FFF4D9] break-words">
                  {props.namaLengkap}
                </h2>
                <p className="text-sm sm:text-base italic font-bold text-[#E7AD32]">
                  &ldquo;{props.namaPanggilan}&rdquo;
                </p>
              </div>
            </div>

            {/* D. Personal Information (Colorful Inline SVG Icons) */}
            <dl className="space-y-2 text-xs sm:text-sm">
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#F15B57]" aria-hidden="true" />
                <dt className="sr-only">Lokasi</dt>
                <dd className="font-medium text-white">{props.asalDaerah || 'Nusantara'}</dd>
              </div>
              <div className="flex items-center gap-2.5">
                <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-[#22B573]" aria-hidden="true">
                  <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2.016 1.422-.516.078-1.188.109-1.922-.125-.453-.141-1.031-.344-1.766-.656-3.109-1.344-5.141-4.484-5.297-4.688-.156-.203-1.266-1.688-1.266-3.219 0-1.531.797-2.281 1.078-2.594.281-.312.609-.391.812-.391.203 0 .406.016.594.016.188 0 .438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.156.344-.312.531-.156.188-.328.406-.469.547-.156.156-.312.328-.141.641.172.312.781 1.297 1.672 2.094 1.156 1.031 2.125 1.344 2.438 1.5.312.156.5.125.688-.078.188-.203.781-.906.984-1.219.203-.312.406-.266.688-.156.281.109 1.797.844 2.109 1 .312.156.516.234.594.359.078.125.078.734-.172 1.438z" />
                </svg>
                <dt className="sr-only">WhatsApp</dt>
                <dd className="font-mono text-sm sm:text-base font-bold text-[#A7F3D0]">
                  {formattedPhone}
                </dd>
              </div>
              <div className="flex items-center gap-2.5">
                <Briefcase className="h-4 w-4 shrink-0 text-[#20C9C3]" aria-hidden="true" />
                <dt className="sr-only">Profesi / Inquiry</dt>
                <dd className="font-medium text-white">
                  {props.kategoriKegiatan}
                  {props.namaWadah ? ` • ${props.namaWadah}` : ''}
                </dd>
              </div>
              {props.tanggalLahir && (
                <div className="flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 shrink-0 text-[#E7AD32]" aria-hidden="true" />
                  <dt className="sr-only">Tanggal Lahir &amp; Weton</dt>
                  <dd className="font-medium text-[#FFF4D9]">{formattedDobWeton}</dd>
                </div>
              )}
            </dl>

            {/* E. Social Media Section (Only populated) */}
            {socialItems.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {socialItems.map((s) => (
                  <span
                    key={s.key}
                    className={`inline-flex items-center gap-1 rounded-lg border bg-white/10 px-2 py-0.5 text-[11px] font-semibold ${s.color}`}
                  >
                    <Globe className="h-3 w-3" aria-hidden="true" />
                    <span>{s.prefix}: {s.label}</span>
                  </span>
                ))}
              </div>
            )}

            {/* F. Personality Badges (Hero & Relic) */}
            {(props.heroTitle || props.relicTitle) && (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {props.heroTitle && (
                  <div className="flex items-center gap-2.5 rounded-xl border border-[#E7AD32] bg-[#062B48]/80 px-3 py-2 text-xs">
                    {props.heroAvatarUrl && (
                      <img
                        src={props.heroAvatarUrl}
                        alt={props.heroTitle}
                        className="h-9 w-9 shrink-0 object-contain"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-[#20C9C3]">
                        Hero Archetype
                      </p>
                      <p className="truncate font-bold text-[#FFF4D9]">{props.heroTitle}</p>
                    </div>
                  </div>
                )}
                {props.relicTitle && (
                  <div className="flex items-center gap-2.5 rounded-xl border border-[#E7AD32] bg-[#062B48]/80 px-3 py-2 text-xs">
                    {props.relicUrl && (
                      <img
                        src={props.relicUrl}
                        alt={props.relicTitle}
                        className="h-9 w-9 shrink-0 object-contain"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-[#E7AD32]">
                        Soul Relic
                      </p>
                      <p className="truncate font-bold text-[#FDE68A]">{props.relicTitle}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Side: H. QR Code + I. Registration Date */}
          <div className="flex flex-col items-center gap-3 lg:col-span-4">
            <div
              ref={qrWrapRef}
              className="flex w-full max-w-[210px] flex-col items-center rounded-2xl border-2 border-[#E7AD32] bg-white p-3.5 text-[#062B48] shadow-lg"
            >
              <QRCodeSVG
                value={inquiryUrl}
                size={148}
                level="H"
                fgColor="#062B48"
                imageSettings={{
                  src: '/favicon-emblem.webp',
                  height: 34,
                  width: 34,
                  excavate: true,
                }}
              />
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-[#062B48]">
                <QrCode className="h-3.5 w-3.5 text-[#124E78]" aria-hidden="true" />
                SCAN INQUIRY WA
              </span>
            </div>

            {/* I. Registration Date Box */}
            <div className="w-full max-w-[210px] rounded-xl border-2 border-[#E7AD32] bg-[#FFF4D9] px-3.5 py-2.5 text-[#062B48] shadow-md">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#124E78]">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tanggal Daftar</span>
              </div>
              <p className="mt-0.5 font-heading text-sm font-extrabold text-[#062B48]">
                {formattedRegDate}
              </p>
            </div>
          </div>
        </div>
        </div>
      )}

      {/* Export & Share Toolbar */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => renderExport('image/png')}
          className="ksi-btn-ocean inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
        >
          <Download className="h-4 w-4 text-[#E7AD32]" aria-hidden="true" />
          <span>Unduh PNG (HD)</span>
        </button>

        <button
          type="button"
          onClick={() => renderExport('image/jpeg')}
          className="ksi-btn-gold inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Unduh JPG</span>
        </button>

        <button
          type="button"
          onClick={handlePrintCard}
          className="inline-flex items-center gap-2 rounded-xl border border-ksi-navy/20 bg-white px-4 py-2.5 text-sm font-semibold text-ksi-navy shadow-sm hover:bg-ksi-softBlue dark:border-white/20 dark:bg-white/10 dark:text-white"
        >
          <Printer className="h-4 w-4 text-ksi-gold" aria-hidden="true" />
          <span>Cetak / PDF</span>
        </button>

        <button
          type="button"
          onClick={handleShareWhatsApp}
          className="ksi-btn-whatsapp inline-flex items-center gap-2.5 rounded-xl px-5 py-2.5 text-sm"
        >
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
