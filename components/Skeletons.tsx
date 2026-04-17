'use client';

export function CartItemSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="rounded-2xl border border-slate-200/50 dark:border-slate-700/50 bg-white/40 dark:bg-slate-900/40 p-4 space-y-3">
        {/* Image skeleton */}
        <div className="w-full h-48 rounded-xl bg-slate-200 dark:bg-slate-700" />

        {/* Title skeleton */}
        <div className="space-y-2">
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
        </div>

        {/* Price skeleton */}
        <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/3" />

        {/* Buttons skeleton */}
        <div className="flex gap-2">
          <div className="flex-1 h-8 bg-slate-200 dark:bg-slate-700 rounded-lg" />
          <div className="flex-1 h-8 bg-slate-200 dark:bg-slate-700 rounded-lg" />
        </div>

        {/* Date skeleton */}
        <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-2/5" />
      </div>
    </div>
  );
}

export function CartSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <CartItemSkeleton key={i} />
      ))}
    </div>
  );
}

export function DashboardStatsSkeleton() {
  return (
    <div className="grid md:grid-cols-3 gap-4 mb-8 animate-pulse">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40"
        >
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3 mb-3" />
          <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
        </div>
      ))}
    </div>
  );
}
