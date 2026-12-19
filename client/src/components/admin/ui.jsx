/** Building blocks shared by every admin section, so they look and behave the same. */
import { useState } from "react";
import { ChevronLeft, ChevronRight, Search, TrendingDown, TrendingUp } from "lucide-react";
import { CountUp } from "./charts";
import LoadError from "@/components/common/LoadError";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export const primaryButton = "bg-gradient-to-br from-ht_primary to-orange-600 text-white shadow-md shadow-orange-600/20 transition-all hover:brightness-110";
export const navyButton = "bg-ht_secondary text-white hover:bg-ht_secondary_hover";

export function PageHeader({ title, description, children }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[1.75rem]">{title}</h1>
        {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
      </div>
      {children && <div className="flex shrink-0 gap-2 [&>*]:flex-1 sm:[&>*]:flex-none">{children}</div>}
    </div>
  );
}

export function StatGrid({ children, className }) {
  return <dl className={cn("mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 max-sm:[&>:last-child:nth-child(odd)]:col-span-2", className)}>{children}</dl>;
}

const TONES = {
  orange: "bg-orange-50 text-ht_primary",
  navy: "bg-slate-100 text-ink",
  green: "bg-green-50 text-green-700",
  blue: "bg-blue-50 text-blue-700",
  amber: "bg-amber-50 text-amber-700",
};

/** Change against the previous period. Up is green and down is red, each with an arrow. */
function Trend({ change }) {
  if (change === null || change === undefined || !Number.isFinite(change)) return null;
  const up = change >= 0;
  const Arrow = up ? TrendingUp : TrendingDown;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-semibold", up ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700")}>
      <Arrow className="h-3 w-3" /> {up ? "+" : ""}{Math.round(change)}%
    </span>
  );
}

/** A figure with a label. A numeric `value` counts up; `format` turns it into text. */
export function StatCard({ icon: Icon, label, value, format, note, change, tone = "orange", isLoading }) {
  return (
    <div className="card-soft card-lift rounded-2xl p-4 sm:p-5">
      <dt className="flex items-center justify-between gap-2 text-xs font-medium text-gray-500 sm:text-sm">
        {label} <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10", TONES[tone])}><Icon className="h-4 w-4 sm:h-5 sm:w-5" /></span>
      </dt>
      <dd className="mt-2">
        {isLoading ? (
          <span className="block h-8 w-16 animate-pulse rounded bg-gray-100" />
        ) : (
          <span className="block break-words text-xl font-bold tabular-nums text-ink sm:text-2xl">
            {typeof value === "number" ? <CountUp value={value} format={format} /> : value}
          </span>
        )}
        {(note || change !== undefined) && (
          <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-gray-500"><Trend change={change} />{note}</span>
        )}
      </dd>
    </div>
  );
}

export function Section({ title, description, action, children, className }) {
  return (
    <section className={cn("card-soft overflow-hidden rounded-2xl", className)}>
      {title && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-4 py-4 sm:px-5">
          <div>
            <h2 className="font-semibold text-gray-900">{title}</h2>
            {description && <p className="text-sm text-gray-500">{description}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function SearchField({ value, onChange, placeholder, className }) {
  return (
    <div className={cn("relative w-full sm:w-72", className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        autoComplete="off"
        className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none transition-all focus:border-ht_primary focus:bg-white focus:ring-4 focus:ring-ht_primary/15"
      />
    </div>
  );
}

/** Row of choices with counts. Scrolls sideways on phones instead of wrapping. */
export function FilterTabs({ options, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="-mx-1 flex max-w-full gap-1 overflow-x-auto px-1 scrollbar-hide">
      {options.map((option) => (
        <button
          key={option.id}
          onClick={() => onChange(option.id)}
          aria-pressed={value === option.id}
          className={cn(
            "flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors",
            value === option.id ? "btn-navy" : "text-gray-600 hover:bg-gray-100"
          )}
        >
          {option.label}
          {option.count !== undefined && <span className={cn("text-xs tabular-nums", value === option.id ? "text-white/70" : "text-gray-400")}>{option.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, children }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <Icon className="mb-4 h-12 w-12 text-gray-300" strokeWidth={1.5} />
      <p className="font-semibold text-gray-900">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-gray-500">{text}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

/** Chooses between loading, error, empty and ready, so no section forgets one of them. */
export function DataState({ query, isEmpty, empty, rows = 6, children }) {
  if (query.isError && !query.data) return <LoadError onRetry={query.refetch} />;
  if (query.isLoading) {
    return (
      <div className="space-y-3 p-5" role="status" aria-label="Loading">
        {Array.from({ length: rows }, (_, index) => <div key={index} className="h-12 animate-pulse rounded-md bg-gray-100" />)}
      </div>
    );
  }
  return isEmpty ? empty : children;
}

/** Splits a list into pages. The page is limited to what exists, so filtering never leaves it blank. */
export function usePagination(items, pageSize) {
  const [requested, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(requested, pageCount);
  const start = (page - 1) * pageSize;
  return { visible: items.slice(start, start + pageSize), page, pageCount, setPage, start, total: items.length };
}

export function Pagination({ page, pageCount, setPage, start, visible, total }) {
  if (pageCount <= 1) return null;
  const numbers = Array.from({ length: pageCount }, (_, index) => index + 1).filter(
    (number) => number === 1 || number === pageCount || Math.abs(number - page) <= 1
  );
  return (
    <nav aria-label="Pages" className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 px-4 py-3 sm:flex-row sm:px-5">
      <p className="text-sm text-gray-500">{start + 1}-{start + visible.length} of {total}</p>
      <div className="flex items-center gap-1">
        <Button variant="outline" size="icon" aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)}><ChevronLeft className="h-4 w-4" /></Button>
        {numbers.map((number, index) => (
          <span key={number} className="flex items-center gap-1">
            {index > 0 && number - numbers[index - 1] > 1 && <span className="px-1 text-gray-400">…</span>}
            <Button variant={number === page ? "default" : "ghost"} size="icon" aria-label={`Page ${number}`} aria-current={number === page ? "page" : undefined} onClick={() => setPage(number)} className={number === page ? navyButton : ""}>{number}</Button>
          </span>
        ))}
        <Button variant="outline" size="icon" aria-label="Next page" disabled={page === pageCount} onClick={() => setPage(page + 1)}><ChevronRight className="h-4 w-4" /></Button>
      </div>
    </nav>
  );
}

/** Asks before deleting. `target` is the item in question; null keeps it closed. */
export function ConfirmDelete({ target, title, text, isBusy, onConfirm, onClose }) {
  return (
    <Dialog open={Boolean(target)} onOpenChange={(open) => !open && !isBusy && onClose()}>
      <DialogContent className="max-w-sm">
        <div>
          <DialogTitle className="text-lg font-semibold text-gray-900">{title}</DialogTitle>
          <DialogDescription className="mt-2 text-sm text-gray-600">{text}</DialogDescription>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} disabled={isBusy} className="h-11 flex-1">Cancel</Button>
          <Button variant="destructive" onClick={onConfirm} disabled={isBusy} className="h-11 flex-1 bg-red-600 hover:bg-red-700">{isBusy ? "Deleting..." : "Delete"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
