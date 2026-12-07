'use client';

import { useEffect } from 'react';

const FAVICON_SRC = '/favicon-emblem.webp';
const CANVAS_SIZE = 64;
const CYCLE_MS = 4800;
const FRAME_INTERVAL_MS = 50; // ~20 fps for smooth, low-CPU animation

function updateFaviconLinks(dataUrl: string) {
  const selectors = ['link[rel="icon"]', 'link[rel="shortcut icon"]'];
  const links = document.querySelectorAll<HTMLLinkElement>(selectors.join(','));

  if (links.length === 0) {
    const link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/png';
    link.href = dataUrl;
    document.head.appendChild(link);
    return;
  }

  links.forEach((link) => {
    link.type = 'image/png';
    link.href = dataUrl;
  });
}

/**
 * Renders a subtle breathing scale and glossy sheen sweep onto the KSI shield
 * emblem favicon without modifying page layout or blocking main-thread work.
 */
export function AnimatedFavicon() {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const canvas = document.createElement('canvas');
    canvas.width = CANVAS_SIZE;
    canvas.height = CANVAS_SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let rafId = 0;
    let cancelled = false;
    let lastDrawTime = 0;
    const startTime = performance.now();

    const img = new Image();
    img.src = FAVICON_SRC;

    const drawFrame = (now: number, staticOnly = false) => {
      const elapsed = (now - startTime) % CYCLE_MS;
      const progress = elapsed / CYCLE_MS;

      // Gentle breathing scale between 0.955 and 1.0
      const breath = staticOnly
        ? 1
        : 0.955 + 0.045 * (0.5 + 0.5 * Math.sin(progress * Math.PI * 2));

      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      // Fit emblem with aspect ratio preserved inside canvas
      const maxDim = CANVAS_SIZE * breath;
      const ratio = Math.min(maxDim / img.naturalWidth, maxDim / img.naturalHeight);
      const drawW = img.naturalWidth * ratio;
      const drawH = img.naturalHeight * ratio;
      const offsetX = (CANVAS_SIZE - drawW) / 2;
      const offsetY = (CANVAS_SIZE - drawH) / 2;

      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

      // Subtle glossy sheen sweep across the shield during 15%..55% of each cycle
      if (!staticOnly && progress >= 0.15 && progress <= 0.55) {
        const sheenT = (progress - 0.15) / 0.4; // 0 -> 1
        const sheenStrength = Math.sin(sheenT * Math.PI) * 0.22;
        const sweepPos = -CANVAS_SIZE * 0.6 + sheenT * (CANVAS_SIZE * 2.2);

        ctx.globalCompositeOperation = 'source-atop';
        const grad = ctx.createLinearGradient(
          sweepPos - 18,
          0,
          sweepPos + 18,
          CANVAS_SIZE
        );
        grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        grad.addColorStop(0.5, `rgba(255, 252, 235, ${sheenStrength.toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      }

      ctx.restore();
      updateFaviconLinks(canvas.toDataURL('image/png'));
    };

    const tick = (now: number) => {
      if (cancelled) return;
      if (now - lastDrawTime >= FRAME_INTERVAL_MS) {
        lastDrawTime = now;
        drawFrame(now, false);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    img.onload = () => {
      if (cancelled || !img.naturalWidth || !img.naturalHeight) return;
      if (prefersReducedMotion) {
        drawFrame(performance.now(), true);
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return null;
}
