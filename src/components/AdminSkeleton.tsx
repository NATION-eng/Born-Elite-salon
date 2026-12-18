export function AdminSkeleton() {
  return (
    <div
      className="min-h-screen bg-ivory-50"
      aria-busy="true"
      aria-label="Loading admin dashboard"
    >
      <div className="bg-navy-900 border-b border-gold-500/25 px-6 py-4">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="h-3 w-28 rounded-full bg-white/15 animate-pulse motion-reduce:animate-none" />
            <div className="h-6 w-52 rounded-lg bg-white/20 animate-pulse motion-reduce:animate-none" />
          </div>
          <div className="flex gap-2">
            <div className="h-9 w-24 rounded-full bg-white/15 animate-pulse motion-reduce:animate-none" />
            <div className="h-9 w-24 rounded-full bg-white/10 animate-pulse motion-reduce:animate-none" />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-8 space-y-6">
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-9 w-32 rounded-full bg-navy-900/10 animate-pulse motion-reduce:animate-none"
            />
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-hairline bg-white p-5 space-y-3"
            >
              <div className="h-3 w-24 rounded-full bg-navy-900/10 animate-pulse motion-reduce:animate-none" />
              <div className="h-7 w-28 rounded-lg bg-navy-900/15 animate-pulse motion-reduce:animate-none" />
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-hairline bg-white p-6 space-y-4">
          <div className="h-5 w-48 rounded-lg bg-navy-900/15 animate-pulse motion-reduce:animate-none" />
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-20 rounded-xl border border-hairline bg-ivory-50/70 animate-pulse motion-reduce:animate-none"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
