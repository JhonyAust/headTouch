import { useEffect, useMemo, useState } from "react";
import { CornerDownLeft, Package, Search, ShoppingCart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { shortId, taka } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useGetAdminOrdersQuery, useGetAdminProductsQuery } from "@/services/adminApi";
import { navItems } from "./nav";

const LIMIT = 5;

/** Ctrl+K (⌘K on Mac) window to jump to any section, product or order by typing. */
export default function QuickJump({ open, onOpenChange }) {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);
  const products = useGetAdminProductsQuery(undefined, { skip: !open }).data;
  const orders = useGetAdminOrdersQuery(undefined, { skip: !open }).data;

  useEffect(() => {
    const onKey = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const results = useMemo(() => {
    const query = text.trim().toLowerCase().replace(/^#/, "");
    const sections = navItems
      .filter((item) => !query || `${item.label} ${item.hint}`.toLowerCase().includes(query))
      .map((item) => ({ id: item.path, group: "Sections", icon: item.icon, title: item.label, detail: item.hint, to: item.path }));
    if (!query) return sections;
    const productHits = (products || [])
      .filter((product) => product.title?.toLowerCase().includes(query))
      .slice(0, LIMIT)
      .map((product) => ({ id: product._id, group: "Products", icon: Package, title: product.title, detail: `${product.totalStock || 0} in stock`, to: `/admin/products?q=${encodeURIComponent(product.title)}` }));
    const orderHits = (orders || [])
      .filter((order) => `${order._id} ${order.addressInfo?.name} ${order.addressInfo?.phone}`.toLowerCase().includes(query))
      .slice(0, LIMIT)
      .map((order) => ({ id: order._id, group: "Orders", icon: ShoppingCart, title: `#${shortId(order._id)} · ${order.addressInfo?.name || "Customer"}`, detail: taka(order.totalAmount), to: `/admin/orders/${order._id}` }));
    return [...sections, ...productHits, ...orderHits];
  }, [text, products, orders]);

  const close = (next) => {
    onOpenChange(next);
    if (!next) {
      setText("");
      setActive(0);
    }
  };
  const go = (result) => {
    if (!result) return;
    close(false);
    navigate(result.to);
  };
  const onKeyDown = (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((current) => (current + step + results.length) % Math.max(results.length, 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      go(results[active]);
    }
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-lg gap-0 overflow-hidden rounded-2xl p-0 [&>button:last-child]:hidden">
        <DialogTitle className="sr-only">Quick jump</DialogTitle>
        <DialogDescription className="sr-only">Type to find a section, product or order, then press Enter.</DialogDescription>
        <div className="flex items-center gap-3 border-b border-gray-200 px-4">
          <Search className="h-5 w-5 shrink-0 text-gray-400" />
          <input
            autoFocus
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Search sections, products or orders..."
            aria-label="Search sections, products or orders"
            role="combobox"
            aria-expanded="true"
            aria-controls="quick-jump-results"
            aria-activedescendant={results[active] ? `jump-${results[active].id}` : undefined}
            className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-gray-400"
          />
          <kbd className="hidden rounded-md border border-gray-200 px-1.5 py-0.5 text-[11px] text-gray-500 sm:block">Esc</kbd>
        </div>
        <ul id="quick-jump-results" role="listbox" className="max-h-[min(60vh,24rem)] overflow-y-auto p-2">
          {results.length ? (
            results.map((result, index) => (
              <li key={`${result.group}-${result.id}`}>
                {(index === 0 || results[index - 1].group !== result.group) && (
                  <p className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400 first:pt-1">{result.group}</p>
                )}
                <button
                  id={`jump-${result.id}`}
                  role="option"
                  aria-selected={index === active}
                  onMouseMove={() => setActive(index)}
                  onClick={() => go(result)}
                  className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left", index === active ? "bg-orange-50" : "hover:bg-gray-50")}
                >
                  <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", index === active ? "bg-ht_primary text-white" : "bg-slate-100 text-ink")}>
                    <result.icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-gray-900">{result.title}</span>
                    <span className="block truncate text-xs text-gray-500">{result.detail}</span>
                  </span>
                  {index === active && <CornerDownLeft className="hidden h-4 w-4 text-gray-400 sm:block" />}
                </button>
              </li>
            ))
          ) : (
            <li className="px-4 py-10 text-center text-sm text-gray-500">Nothing matches “{text}”</li>
          )}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
