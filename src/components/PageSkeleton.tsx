import { Music2 } from "lucide-react";

export function PageSkeleton({ cards = 4 }: { cards?: number }) {
  return (
    <div className="page-section" aria-busy="true" aria-label="Loading">
      <div className="space-y-2">
        <div className="skeleton h-8 w-48" />
        <div className="skeleton h-4 w-72 max-w-full" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: cards }).map((_, i) => (
          <div key={i} className="app-card">
            <div className="card-body gap-3 p-4">
              <div className="skeleton h-3 w-24" />
              <div className="skeleton h-7 w-32" />
              <div className="skeleton h-3 w-20" />
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="app-card">
          <div className="card-body">
            <div className="skeleton h-5 w-40 mb-4" />
            <div className="skeleton h-[240px] w-full" />
          </div>
        </div>
        <div className="app-card">
          <div className="card-body">
            <div className="skeleton h-5 w-40 mb-4" />
            <div className="skeleton h-[240px] w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ConcertListSkeleton() {
  return (
    <div className="page-section" aria-busy="true" aria-label="Loading concerts">
      <div className="space-y-2">
        <div className="skeleton h-8 w-40" />
        <div className="skeleton h-4 w-64 max-w-full" />
      </div>
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="app-card">
          <div className="card-body gap-4">
            <div className="flex justify-between gap-3">
              <div className="space-y-2 flex-1">
                <div className="skeleton h-6 w-1/2" />
                <div className="skeleton h-4 w-1/3" />
              </div>
              <div className="skeleton h-8 w-16 rounded-full" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((__, j) => (
                <div key={j} className="skeleton h-16 w-full rounded-box" />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function InlineSpinner({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm opacity-70">
      <span className="loading loading-spinner loading-md text-primary" />
      <span>{label}</span>
      <Music2 className="size-4 opacity-40" aria-hidden />
    </div>
  );
}
