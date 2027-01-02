'use client';

import { useEffect, useRef, useState } from 'react';
import { Move, RotateCcw, Save } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import {
  CARD_FONT_OPTIONS,
  CardFieldKey,
  CardTemplateLayout,
  DEFAULT_CARD_LAYOUT,
} from '@/lib/cardLayout';

interface CardLayoutEditorProps {
  templateUrl: string;
  layout: CardTemplateLayout;
  saving?: boolean;
  onSave: (layout: CardTemplateLayout) => Promise<void> | void;
  onReset: () => void;
}

const SAMPLE_PREVIEW: Record<CardFieldKey, string> = {
  memberId: 'KSI-2026-00984',
  avatar: 'AVATAR',
  namaLengkap: 'M. HERDIANSYAH',
  namaPanggilan: '"EL"',
  asalDaerah: 'Banyuwangi, Jawa Timur',
  noWhatsapp: '+62 851-7746-6967',
  inquiry: 'Bisnis / Berwirausaha • Toporoso',
  lahirWeton: '07 Juni 1994 | Selasa Pahing (Neptu 12)',
  heroImage: 'HERO',
  relicImage: 'RELIC',
  heroBadge: 'STHIRA — The Architect',
  relicBadge: 'Nirvana Core (Solar)',
  qrCode: 'QR',
  tanggalDaftar: '31 Desember 2026',
};

export function CardLayoutEditor({
  templateUrl,
  layout,
  saving = false,
  onSave,
  onReset,
}: CardLayoutEditorProps) {
  const [draft, setDraft] = useState<CardTemplateLayout>(layout);
  const [selectedKey, setSelectedKey] = useState<CardFieldKey>('namaLengkap');
  const [stageWidth, setStageWidth] = useState(744);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    key: CardFieldKey;
    mode: 'move' | 'resize';
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    origFontSize: number;
  } | null>(null);

  useEffect(() => {
    setDraft(layout);
  }, [layout]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth > 0) setStageWidth(el.clientWidth);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    function handlePointerMove(e: PointerEvent) {
      const ds = dragStateRef.current;
      const stage = stageRef.current;
      if (!ds || !stage) return;
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const dxPct = ((e.clientX - ds.startX) / rect.width) * 100;
      const dyPct = ((e.clientY - ds.startY) / rect.height) * 100;

      setDraft((prev) => {
        const cur = prev[ds.key];
        if (ds.mode === 'move') {
          const nextX = Math.max(0, Math.min(96, Number((ds.origX + dxPct).toFixed(1))));
          const nextY = Math.max(0, Math.min(96, Number((ds.origY + dyPct).toFixed(1))));
          return { ...prev, [ds.key]: { ...cur, x: nextX, y: nextY } };
        }
        const nextW = Math.max(4, Math.min(90, Number((ds.origW + dxPct).toFixed(1))));
        const nextH = Math.max(2.5, Math.min(60, Number((ds.origH + dyPct).toFixed(1))));
        const isBoxOnly =
          ds.key === 'avatar' ||
          ds.key === 'qrCode' ||
          ds.key === 'heroImage' ||
          ds.key === 'relicImage';
        const nextFontSize = isBoxOnly
          ? cur.fontSize
          : Math.max(8, Math.min(64, Math.round(ds.origFontSize + dyPct * 1.1)));
        return { ...prev, [ds.key]: { ...cur, w: nextW, h: nextH, fontSize: nextFontSize } };
      });
    }

    function handlePointerUp() {
      dragStateRef.current = null;
    }

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  const selected = draft[selectedKey];
  const stageScale = stageWidth / 1200; // 1:1 dengan kanvas export 1200x675

  function updateSelected(patch: Partial<CardTemplateLayout[CardFieldKey]>) {
    setDraft((prev) => ({
      ...prev,
      [selectedKey]: { ...prev[selectedKey], ...patch },
    }));
  }

  return (
    <div className="space-y-4 rounded-2xl border border-ksi-gold/40 bg-white/75 p-4 dark:bg-ksi-deep/60">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Move className="h-4 w-4 text-ksi-navy dark:text-ksi-gold" aria-hidden="true" />
          <h4 className="font-heading text-xs sm:text-sm font-extrabold text-ksi-navy dark:text-white">
            Editor Visual Drag &amp; Drop + Resize Posisi Variabel Kartu
          </h4>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setDraft(DEFAULT_CARD_LAYOUT);
              onReset();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-ksi-navy hover:bg-slate-50 dark:border-white/20 dark:bg-white/10 dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Default</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => onSave(draft)}
            className="ksi-btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-bold disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Layout Konstanta'}</span>
          </button>
        </div>
      </div>

      {/* Canvas Stage 16:9 */}
      <div
        ref={stageRef}
        className="relative aspect-[16/9] w-full select-none overflow-hidden rounded-2xl border-2 border-[#E7AD32] bg-[#062B48] shadow-lg touch-none"
      >
        {templateUrl ? (
          <img
            src={templateUrl}
            alt="Preview Template Kartu"
            className="pointer-events-none h-full w-full object-fill"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#062B48] via-[#073B60] to-[#124E78] text-xs text-white/40">
            Upload Template Kartu ID terlebih dahulu untuk presisi maksimal
          </div>
        )}

        {(Object.keys(draft) as CardFieldKey[]).map((key) => {
          const cfg = draft[key];
          const isSel = selectedKey === key;
          return (
            <div
              key={key}
              onPointerDown={(e) => {
                e.stopPropagation();
                setSelectedKey(key);
                dragStateRef.current = {
                  key,
                  mode: 'move',
                  startX: e.clientX,
                  startY: e.clientY,
                  origX: cfg.x,
                  origY: cfg.y,
                  origW: cfg.w,
                  origH: cfg.h,
                  origFontSize: cfg.fontSize,
                };
              }}
              style={{
                left: `${cfg.x}%`,
                top: `${cfg.y}%`,
                width: `${cfg.w}%`,
                height:
                  key === 'avatar' ||
                  key === 'qrCode' ||
                  key === 'heroImage' ||
                  key === 'relicImage'
                    ? `${cfg.h}%`
                    : 'auto',
                minHeight: '16px',
                color: cfg.color,
                textAlign: cfg.align || 'left',
              }}
              className={`group absolute cursor-move rounded transition-shadow ${
                isSel
                  ? 'z-30 border-2 border-amber-300 bg-black/35 ring-2 ring-amber-400/60'
                  : 'z-10 border border-dashed border-white/45 bg-black/15 hover:border-amber-300'
              }`}
              title={`${cfg.label} (Drag untuk geser)`}
            >
              {key === 'qrCode' ? (
                <div className="flex h-full w-full items-center justify-center rounded bg-white p-0.5">
                  <QRCodeSVG
                    value="https://wa.me/6285177466967"
                    size={96}
                    level="H"
                    fgColor="#062B48"
                    className="h-full w-full"
                    imageSettings={{
                      src: '/favicon-emblem.webp',
                      height: 22,
                      width: 22,
                      excavate: true,
                    }}
                  />
                </div>
              ) : key === 'avatar' ? (
                <div className="flex h-full w-full items-center justify-center rounded-lg bg-[#FFF4D9]/90 text-[10px] font-extrabold text-[#062B48]">
                  AVATAR
                </div>
              ) : key === 'heroImage' ? (
                <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-sky-400/60 bg-sky-100/80 p-0.5 text-[9px] font-extrabold text-[#062B48]">
                  <img
                    src="/assets/fortune/heroes/avatars/male/tibo_sthira_male.webp"
                    alt="Sample Hero"
                    className="h-full w-full object-contain"
                  />
                </div>
              ) : key === 'relicImage' ? (
                <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-amber-400/60 bg-amber-50/85 p-0.5 text-[9px] font-extrabold text-[#062B48]">
                  <img
                    src="/assets/fortune/relics/01-ASSETS/09_NIRVANA_CORE/MALE/050_SR_09_NIRVANA_CORE_MALE_AWAKENED.webp"
                    alt="Sample Relic"
                    className="h-full w-full object-contain"
                  />
                </div>
              ) : (
                <div
                  style={{
                    fontSize: `${Math.max(6, cfg.fontSize * stageScale)}px`,
                    fontFamily: cfg.fontFamily || 'Plus Jakarta Sans, sans-serif',
                  }}
                  className="whitespace-normal break-words leading-tight font-bold"
                >
                  {SAMPLE_PREVIEW[key]}
                </div>
              )}

              {/* Resize Handle (Pojok Kanan Bawah) */}
              <div
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setSelectedKey(key);
                  dragStateRef.current = {
                    key,
                    mode: 'resize',
                    startX: e.clientX,
                    startY: e.clientY,
                    origX: cfg.x,
                    origY: cfg.y,
                    origW: cfg.w,
                    origH: cfg.h,
                    origFontSize: cfg.fontSize,
                  };
                }}
                title="Drag untuk resize ukuran"
                className="absolute -bottom-1.5 -right-1.5 h-3.5 w-3.5 cursor-nwse-resize rounded-full border border-[#062B48] bg-amber-400 shadow"
              />
            </div>
          );
        })}
      </div>

      {/* Fine-Tune Inspector untuk Variabel Terpilih */}
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/90 p-3 text-xs sm:grid-cols-6 dark:border-white/15 dark:bg-white/5">
        <div className="sm:col-span-2">
          <label className="block text-[10px] font-bold uppercase text-ksi-slate dark:text-slate-300">
            Variabel Terpilih
          </label>
          <select
            value={selectedKey}
            onChange={(e) => setSelectedKey(e.target.value as CardFieldKey)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-bold text-ksi-navy dark:border-white/20 dark:bg-ksi-deep dark:text-white"
          >
            {(Object.keys(draft) as CardFieldKey[]).map((k) => (
              <option key={k} value={k}>
                {draft[k].label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-ksi-slate dark:text-slate-300">
            X (%)
          </label>
          <input
            type="number"
            step="0.5"
            min="0"
            max="98"
            value={selected.x}
            onChange={(e) => updateSelected({ x: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono dark:border-white/20 dark:bg-ksi-deep dark:text-white"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-ksi-slate dark:text-slate-300">
            Y (%)
          </label>
          <input
            type="number"
            step="0.5"
            min="0"
            max="98"
            value={selected.y}
            onChange={(e) => updateSelected({ y: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono dark:border-white/20 dark:bg-ksi-deep dark:text-white"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-ksi-slate dark:text-slate-300">
            Lebar (%)
          </label>
          <input
            type="number"
            step="0.5"
            min="4"
            max="95"
            value={selected.w}
            onChange={(e) => updateSelected({ w: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono dark:border-white/20 dark:bg-ksi-deep dark:text-white"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-ksi-slate dark:text-slate-300">
            Tinggi (%)
          </label>
          <input
            type="number"
            step="0.5"
            min="2.5"
            max="60"
            value={selected.h}
            onChange={(e) => updateSelected({ h: Number(e.target.value) })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono dark:border-white/20 dark:bg-ksi-deep dark:text-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-[10px] font-bold uppercase text-ksi-slate dark:text-slate-300">
            Jenis Font
          </label>
          <select
            value={selected.fontFamily || 'Plus Jakarta Sans, sans-serif'}
            onChange={(e) => updateSelected({ fontFamily: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold text-ksi-navy dark:border-white/20 dark:bg-ksi-deep dark:text-white"
          >
            {CARD_FONT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-[10px] font-bold uppercase text-ksi-slate dark:text-slate-300">
            Ukuran Teks (px)
          </label>
          <div className="mt-1 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => updateSelected({ fontSize: Math.max(8, selected.fontSize - 1) })}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-bold text-ksi-navy hover:bg-ksi-softBlue dark:border-white/20 dark:bg-ksi-deep dark:text-white"
            >
              A-
            </button>
            <input
              type="number"
              min="8"
              max="64"
              value={selected.fontSize}
              onChange={(e) => updateSelected({ fontSize: Number(e.target.value) })}
              className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-center font-mono dark:border-white/20 dark:bg-ksi-deep dark:text-white"
            />
            <button
              type="button"
              onClick={() => updateSelected({ fontSize: Math.min(64, selected.fontSize + 1) })}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-bold text-ksi-navy hover:bg-ksi-softBlue dark:border-white/20 dark:bg-ksi-deep dark:text-white"
            >
              A+
            </button>
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-[10px] font-bold uppercase text-ksi-slate dark:text-slate-300">
            Warna Teks
          </label>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <input
              type="color"
              value={selected.color}
              onChange={(e) => updateSelected({ color: e.target.value })}
              className="h-8 w-9 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
            />
            {['#FFF4D9', '#E7AD32', '#062B48', '#A7F3D0', '#20C9C3', '#FFFFFF'].map((hex) => (
              <button
                key={hex}
                type="button"
                title={hex}
                onClick={() => updateSelected({ color: hex })}
                style={{ backgroundColor: hex }}
                className={`h-6 w-6 rounded-full border-2 transition-transform ${
                  selected.color.toUpperCase() === hex
                    ? 'scale-115 border-amber-400 ring-2 ring-ksi-navy/40'
                    : 'border-slate-300 hover:scale-110'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
