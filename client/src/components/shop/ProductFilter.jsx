import { Check } from "lucide-react";
import { categories } from "@/config";

/** A list beside the products on large screens, and a row of buttons above them on phones. */
export default function ProductFilter({ selected, onToggle }) {
  return (
    <section aria-labelledby="filter-title" className="min-w-0 md:card-soft md:sticky md:top-20 md:self-start md:rounded-3xl md:p-5">
      <h2 id="filter-title" className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 md:mb-4">Category</h2>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 scrollbar-hide md:mx-0 md:flex-col md:px-0">
        {categories.map(({ id, label }) => {
          const active = selected.includes(id);
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(id)}
              className={`flex h-11 shrink-0 items-center justify-between gap-3 rounded-full border px-5 text-sm font-medium transition-all duration-300 md:rounded-xl md:px-4 ${active ? "btn-navy border-transparent" : "border-slate-200 bg-white text-slate-700 hover:border-ht_primary hover:text-ht_primary"}`}
            >
              {label} {active && <Check className="h-4 w-4 text-ht_primary" />}
            </button>
          );
        })}
      </div>
    </section>
  );
}
