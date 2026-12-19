import { Minus, Plus, X } from "lucide-react";
import SmartImage from "@/components/common/SmartImage";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/useCart";
import { sellingPrice, taka } from "@/lib/format";

export default function CartItem({ item }) {
  const { setQuantity, remove } = useCart();
  const change = (step) => setQuantity(item, item.quantity + step);

  return (
    <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-3 transition-shadow hover:shadow-md">
      <SmartImage src={item.image} alt={item.title} size="thumb" className="h-20 w-20 shrink-0 rounded-lg object-cover" />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate text-sm font-medium text-slate-800" title={item.title}>{item.title}</h3>
          <button onClick={() => remove(item)} aria-label={`Remove ${item.title}`} className="-m-2 p-2 text-gray-500 hover:text-black">
            <X size={18} />
          </button>
        </div>
        <div className="mt-2 flex items-center gap-3">
          <Button variant="outline" size="icon" className="h-8 w-8 rounded-full" aria-label="Decrease quantity" disabled={item.quantity <= 1} onClick={() => change(-1)}>
            <Minus className="w-3 h-3" />
          </Button>
          <span className="min-w-4 text-center text-sm" aria-live="polite">{item.quantity}</span>
          <Button variant="outline" size="icon" className="h-8 w-8 rounded-full" aria-label="Increase quantity" onClick={() => change(1)}>
            <Plus className="w-3 h-3" />
          </Button>
        </div>
        <p className="mt-2 text-sm font-semibold text-ht_primary">{taka(sellingPrice(item) * item.quantity)}</p>
      </div>
    </div>
  );
}
