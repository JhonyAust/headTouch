/** Same size as a product tile, so nothing jumps when the products arrive. */
export default function TileSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg border border-gray-100 bg-white" aria-hidden="true">
      <div className="h-36 animate-pulse bg-slate-100 sm:h-44 md:h-48" />
      <div className="space-y-3 p-3">
        <div className="h-4 w-3/4 animate-pulse rounded bg-slate-100" />
        <div className="h-6 w-1/3 animate-pulse rounded bg-slate-100" />
        <div className="h-9 animate-pulse rounded bg-slate-100 sm:h-10" />
      </div>
    </div>
  );
}
