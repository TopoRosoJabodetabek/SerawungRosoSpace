'use client';

import { ReactNode, TouchEvent, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RefreshCw } from 'lucide-react';
import { swalToast } from '@/lib/swal';

const THRESHOLD_PX = 72;
const MAX_PULL_PX = 108;

/**
 * Wrapper Pull-to-Refresh untuk perangkat sentuh (mobile/tablet) saat scroll berada di paling atas.
 */
export function PullToRefresh({ children }: { children: ReactNode }) {
  const router = useRouter();
  const startYRef = useRef<number | null>(null);
  const [pullY, setPullY] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  function handleTouchStart(e: TouchEvent<HTMLDivElement>) {
    if (refreshing || window.scrollY > 2) {
      startYRef.current = null;
      return;
    }
    startYRef.current = e.touches[0]?.clientY ?? null;
  }

  function handleTouchMove(e: TouchEvent<HTMLDivElement>) {
    if (startYRef.current === null || refreshing) return;
    if (window.scrollY > 2) {
      startYRef.current = null;
      setPullY(0);
      return;
    }
    const currentY = e.touches[0]?.clientY ?? startYRef.current;
    const delta = currentY - startYRef.current;
    if (delta > 0) {
      setPullY(Math.min(MAX_PULL_PX, delta * 0.55));
    } else {
      setPullY(0);
    }
  }

  async function handleTouchEnd() {
    if (startYRef.current === null) return;
    startYRef.current = null;

    if (pullY >= THRESHOLD_PX && !refreshing) {
      setRefreshing(true);
      setPullY(54);
      router.refresh();
      await new Promise((r) => setTimeout(r, 650));
      setRefreshing(false);
      setPullY(0);
      await swalToast('info', 'Halaman berhasil disegarkan');
    } else {
      setPullY(0);
    }
  }

  const ready = pullY >= THRESHOLD_PX;

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative"
    >
      {(pullY > 6 || refreshing) && (
        <div
          style={{ height: `${pullY}px` }}
          className="flex items-center justify-center overflow-hidden bg-ksi-softBlue/60 text-xs font-semibold text-ksi-navy transition-[height] duration-150 dark:bg-ksi-deep/80 dark:text-ksi-gold"
        >
          <div className="inline-flex items-center gap-2">
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? 'animate-spin' : ready ? 'rotate-180 transition-transform' : ''}`}
              aria-hidden="true"
            />
            <span>
              {refreshing
                ? 'Menyegarkan halaman...'
                : ready
                  ? 'Lepaskan untuk refresh'
                  : 'Tarik ke bawah untuk refresh'}
            </span>
          </div>
        </div>
      )}
      {children}
    </div>
  );
}
