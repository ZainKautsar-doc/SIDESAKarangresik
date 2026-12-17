export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse overflow-hidden rounded-2xl border border-paper-line bg-white"
        >
          <div className="h-44 w-full bg-paper-warm" />
          <div className="space-y-3 p-5">
            <div className="h-4 w-24 rounded-full bg-paper-warm" />
            <div className="h-5 w-3/4 rounded bg-paper-warm" />
            <div className="h-4 w-full rounded bg-paper" />
            <div className="h-4 w-2/3 rounded bg-paper" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableRowSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="flex animate-pulse items-center justify-between gap-4 rounded-xl border border-paper-line bg-white p-4"
        >
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 rounded bg-paper-warm" />
            <div className="h-3 w-1/2 rounded bg-paper" />
          </div>
          <div className="h-8 w-20 rounded-lg bg-paper-warm" />
        </div>
      ))}
    </div>
  );
}
