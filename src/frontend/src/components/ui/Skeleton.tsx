'use client';

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-xl bg-ksi-navy/10 dark:bg-white/10 ${className}`}
    />
  );
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-4 md:grid-cols-2" aria-busy="true" aria-label="Memuat data">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="ksi-soft-section p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <Skeleton className="h-10 w-full" />
          <div className="flex gap-2">
            <Skeleton className="h-7 w-24" />
            <Skeleton className="h-7 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function JoinFormSkeleton() {
  return (
    <div className="space-y-5 py-2" aria-busy="true" aria-label="Memuat formulir">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-9 w-3/4" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
      </div>
      <Skeleton className="h-32 w-full rounded-2xl" />
    </div>
  );
}
