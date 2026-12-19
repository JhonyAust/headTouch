/** Small charts for the dashboard, drawn with plain elements so no chart library is downloaded. */
import { useEffect, useRef, useState } from "react";
import { orderStatusLabel } from "@/config";
import { taka } from "@/lib/format";
import { cn } from "@/lib/utils";

const BAR = "#E0640C"; // brand orange, one step deeper so bars keep 3:1 contrast on white

/** Counts up to `value` once when it first appears. Off for visitors who ask for less motion. */
function useCountUp(value, duration = 700) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const target = Number(value) || 0;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setShown(target);
      return undefined;
    }
    const start = performance.now();
    const origin = from.current;
    let frame;
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setShown(origin + (target - origin) * eased);
      if (progress < 1) frame = requestAnimationFrame(step);
      else from.current = target;
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);
  return shown;
}

export function CountUp({ value, format = (number) => Math.round(number).toLocaleString("en-US") }) {
  return format(useCountUp(value));
}

/** Rounds the top of the scale to a tidy number, so the grid labels read well. */
function niceMax(value) {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((candidate) => candidate * power >= value);
  return step * power;
}

const compact = (value) => (value >= 1000 ? `৳${(value / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 })}k` : `৳${value}`);

/**
 * Revenue per period as columns. Each column shows its numbers on hover, focus or tap,
 * and a hidden table gives screen readers the same figures.
 */
export function RevenueChart({ points, caption }) {
  const [active, setActive] = useState(null);
  const max = niceMax(Math.max(...points.map((point) => point.revenue), 0));
  const grid = [max, max / 2, 0];
  const labelEvery = Math.ceil(points.length / 6);
  const current = active === null ? null : points[active];

  return (
    <figure className="px-4 pb-4 pt-2 sm:px-5">
      <div className="relative flex h-56 gap-2 sm:h-64">
        <div className="flex w-10 shrink-0 flex-col justify-between pb-6 text-right text-[11px] tabular-nums text-gray-400" aria-hidden="true">
          {grid.map((value) => <span key={value} className="-translate-y-1/2 first:translate-y-0 last:translate-y-0">{compact(value)}</span>)}
        </div>
        <div className="relative min-w-0 flex-1" onMouseLeave={() => setActive(null)}>
          <div className="absolute inset-x-0 bottom-6 top-0 flex flex-col justify-between" aria-hidden="true">
            {grid.map((value) => <span key={value} className={cn("border-t", value === 0 ? "border-gray-300" : "border-dashed border-gray-200")} />)}
          </div>
          <div className="absolute inset-x-0 bottom-6 top-0 flex items-end gap-[2px]" aria-hidden="true">
            {points.map((point, index) => (
              <button
                key={point.key}
                type="button"
                tabIndex={-1}
                onMouseEnter={() => setActive(index)}
                onClick={() => setActive(index === active ? null : index)}
                className="group flex h-full min-w-0 flex-1 items-end"
              >
                <span
                  className="block w-full rounded-t-[4px] transition-[height,opacity] duration-500 ease-out"
                  style={{
                    height: point.revenue ? `max(${(point.revenue / max) * 100}%, 3px)` : "0",
                    background: BAR,
                    opacity: active === null || active === index ? 1 : 0.35,
                  }}
                />
              </button>
            ))}
          </div>
          <div className="absolute inset-x-0 bottom-0 flex h-5 text-[11px] text-gray-400" aria-hidden="true">
            {points.map((point, index) => (
              <span key={point.key} className="relative min-w-0 flex-1">
                {index % labelEvery === 0 && <span className="absolute left-1/2 top-1 -translate-x-1/2 whitespace-nowrap">{point.short}</span>}
              </span>
            ))}
          </div>
          {current && (
            <div
              role="status"
              className="pointer-events-none absolute top-2 z-10 w-max -translate-x-1/2 rounded-xl bg-ht_secondary px-3 py-2 text-xs text-white shadow-xl"
              style={{ left: `clamp(4.5rem, ${((active + 0.5) / points.length) * 100}%, calc(100% - 4.5rem))` }}
            >
              <p className="font-medium text-white/70">{current.label}</p>
              <p className="mt-0.5 text-sm font-bold tabular-nums">{taka(current.revenue)}</p>
              <p className="text-white/70">{current.orders} {current.orders === 1 ? "order" : "orders"}</p>
            </div>
          )}
        </div>
      </div>
      <figcaption className="sr-only">{caption}</figcaption>
      <table className="sr-only">
        <thead><tr><th>Period</th><th>Revenue</th><th>Orders</th></tr></thead>
        <tbody>{points.map((point) => <tr key={point.key}><td>{point.label}</td><td>{taka(point.revenue)}</td><td>{point.orders}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}

const STATUS_BAR = {
  pending: "bg-amber-500",
  confirmed: "bg-blue-600",
  inProcess: "bg-indigo-600",
  inShipping: "bg-sky-600",
  delivered: "bg-green-600",
  rejected: "bg-red-600",
};

/** One labelled row per status, so the colour is never the only clue. */
export function StatusBreakdown({ counts, total }) {
  return (
    <ul className="space-y-3.5 p-4 sm:p-5">
      {counts.map(({ id, count }) => {
        const share = total ? Math.round((count / total) * 100) : 0;
        return (
          <li key={id}>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="font-medium text-gray-700">{orderStatusLabel(id)}</span>
              <span className="tabular-nums text-gray-500"><span className="font-semibold text-gray-900">{count}</span> · {share}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-gray-100">
              <div className={cn("h-full rounded-full transition-[width] duration-700 ease-out", STATUS_BAR[id] || "bg-gray-400")} style={{ width: `${share}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
