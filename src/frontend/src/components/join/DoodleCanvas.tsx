'use client';

import { PointerEvent, useEffect, useRef, useState } from 'react';
import { Check, Eraser, PenTool, RotateCcw } from 'lucide-react';

interface DoodleCanvasProps {
  label?: string;
  initialDataUrl?: string;
  onSave: (webpBase64: string) => void;
}

const BRUSH_COLORS = ['#103C6F', '#FFB61B', '#263548', '#3F7D68', '#e11d48', '#FFFFFF'];
const BG_COLORS = [
  { label: 'Krem', hex: '#FFF9ED' },
  { label: 'Putih', hex: '#FFFFFF' },
  { label: 'Soft Blue', hex: '#EAF1F8' },
  { label: 'Soft Gold', hex: '#FFF0CC' },
  { label: 'Navy', hex: '#0B2746' },
];

export function DoodleCanvas({
  label = 'Tuangkan ekspresimu di kanvas ini',
  initialDataUrl,
  onSave,
}: DoodleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [bgColor, setBgColor] = useState(BG_COLORS[0].hex); // Default Krem (#FFF9ED)
  const [color, setColor] = useState(BRUSH_COLORS[0]); // Default Navy (#103C6F)
  const [lineWidth, setLineWidth] = useState(4);
  const [saved, setSaved] = useState(Boolean(initialDataUrl));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (initialDataUrl) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0);
      img.src = initialDataUrl;
    }
  }, [initialDataUrl]);

  function changeBgColor(nextBg: string) {
    setBgColor(nextBg);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.fillStyle = nextBg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    onSave('');
    setSaved(false);
  }

  function getPoint(e: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function handlePointerDown(e: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    setDrawing(true);
  }

  function handlePointerMove(e: PointerEvent<HTMLCanvasElement>) {
    if (!drawing) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  function exportWebp() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const webp = canvas.toDataURL('image/webp', 0.85);
    onSave(webp);
    setSaved(true);
  }

  function handlePointerUp() {
    if (!drawing) return;
    setDrawing(false);
    exportWebp();
  }

  function handleClear() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    onSave('');
    setSaved(false);
  }

  return (
    <div className="ksi-soft-section space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ksi-navy dark:text-slate-200">
          <PenTool className="h-3.5 w-3.5 text-ksi-gold" aria-hidden="true" />
          {label}
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-ksi-slate dark:text-slate-300">Kuas:</span>
          {BRUSH_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              aria-label={`Pilih warna kuas ${c}`}
              className={`h-5 w-5 rounded-full border transition-transform ${
                color === c ? 'scale-125 border-ksi-navy ring-2 ring-ksi-gold' : 'border-slate-300'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
          <button
            type="button"
            onClick={() => setLineWidth((w) => (w === 4 ? 8 : 4))}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-ksi-navy hover:bg-slate-50 dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
          >
            {lineWidth === 4 ? 'Tipis' : 'Tebal'}
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-ksi-navy hover:bg-slate-50 dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Pilihan Warna Dasar Kanvas (Default Krem) */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-medium text-ksi-slate dark:text-slate-300">
          Warna Dasar:
        </span>
        {BG_COLORS.map((bg) => (
          <button
            key={bg.hex}
            type="button"
            title={bg.label}
            onClick={() => changeBgColor(bg.hex)}
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-all ${
              bgColor === bg.hex
                ? 'border-ksi-navy bg-white text-ksi-navy ring-1 ring-ksi-gold dark:border-ksi-gold'
                : 'border-slate-200 bg-white/70 text-ksi-slate hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-slate-300'
            }`}
          >
            <span
              className="h-3 w-3 rounded-full border border-slate-300"
              style={{ backgroundColor: bg.hex }}
            />
            <span>{bg.label}</span>
          </button>
        ))}
      </div>

      <canvas
        ref={canvasRef}
        width={640}
        height={240}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="w-full touch-none cursor-crosshair rounded-xl border border-ksi-navy/20"
        style={{ backgroundColor: bgColor }}
      />

      <div className="flex items-center justify-between text-xs">
        <span className="text-ksi-slate dark:text-slate-300">
          Otomatis diekspor ke format <code>.webp</code> untuk Drive.
        </span>
        {saved ? (
          <span className="inline-flex items-center gap-1 font-semibold text-ksi-teal dark:text-emerald-300">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            WebP Siap
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-ksi-slate dark:text-slate-400">
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            Belum digambar
          </span>
        )}
      </div>
    </div>
  );
}
