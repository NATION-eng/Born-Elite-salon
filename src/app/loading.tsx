export default function Loading() {
  return (
    <div className="min-h-screen bg-ivory-50 py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8 animate-pulse">
        <div className="space-y-3 max-w-xl">
          <div className="h-3 w-36 rounded-full bg-ivory-100" />
          <div className="h-9 w-80 rounded-2xl bg-ivory-100" />
          <div className="h-4 w-full rounded-full bg-ivory-100" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-36 rounded-2xl border border-hairline bg-white p-5 space-y-3"
            >
              <div className="h-3 w-24 rounded-full bg-ivory-100" />
              <div className="h-5 w-3/4 rounded-full bg-ivory-100" />
              <div className="h-4 w-1/3 rounded-full bg-ivory-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
