export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-[12px] bg-[#E5E0D5] ${className}`}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading dashboard">
      {/* Greeting header skeleton */}
      <div className="flex items-end justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64 rounded-full" />
          <Skeleton className="h-4 w-48 rounded-full" />
        </div>
        <Skeleton className="h-4 w-16 rounded-full" />
      </div>

      {/* Main 12-col layout matching DashboardView */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 space-y-5">
          {/* Top 4 bento cards */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <Skeleton className="md:col-span-5 h-[176px] rounded-[20px] bg-[#EDE9E0]" />
            <Skeleton className="md:col-span-7 h-[176px] rounded-[20px] bg-[#EDE9E0]" />
            <Skeleton className="md:col-span-6 h-[132px] rounded-[20px] bg-[#EDE9E0]" />
            <Skeleton className="md:col-span-6 h-[132px] rounded-[20px] bg-[#EDE9E0]" />
          </div>

          {/* Recommended queue split box */}
          <Skeleton className="h-[260px] rounded-[20px] bg-[#EDE9E0]" />
        </div>

        {/* Right rail: Calendar + Timeline */}
        <div className="xl:col-span-4 space-y-5">
          <Skeleton className="h-[280px] rounded-[20px] bg-[#141517]/15" />
          <Skeleton className="h-[210px] rounded-[20px] bg-[#EDE9E0]" />
        </div>
      </div>
    </div>
  );
}

export function AppBootSkeleton() {
  return (
    <div
      className="min-h-screen bg-[#F4F1EA] flex flex-col"
      aria-busy="true"
      aria-label="Restoring session"
    >
      {/* Floating obsidian sidebar skeleton */}
      <aside className="hidden md:flex md:flex-col md:fixed md:top-3 md:bottom-3 md:left-3 md:w-[72px] xl:w-[228px] rounded-[20px] bg-[#141517] p-4 space-y-6">
        <div className="h-8 w-28 rounded-full bg-[#242629] animate-pulse" />
        <div className="space-y-2.5 flex-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-9 rounded-[10px] bg-[#1E2023] animate-pulse"
            />
          ))}
        </div>
        <div className="space-y-2 pt-3 border-t border-[#242629]">
          <div className="h-8 rounded-[10px] bg-[#1E2023] animate-pulse" />
          <div className="h-8 rounded-[10px] bg-[#1E2023] animate-pulse" />
        </div>
      </aside>

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 md:px-6 md:pl-[88px] xl:pl-[248px] pt-5 md:pt-6 pb-8">
        <DashboardSkeleton />
      </main>
    </div>
  );
}
