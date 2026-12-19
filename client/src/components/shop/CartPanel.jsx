import { ArrowRight, Package, ShieldCheck, ShoppingCart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useCart } from "@/hooks/useCart";
import { plural, taka } from "@/lib/format";
import CapArt from "./CapArt";
import CartItem from "./CartItem";

export default function CartPanel({ onClose }) {
  const navigate = useNavigate();
  const { items, subtotal } = useCart();
  const go = (path) => {
    onClose();
    navigate(path);
  };

  return (
    <SheetContent className="flex h-dvh w-[88%] flex-col border-l border-slate-200 bg-white pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:max-w-md">
      <SheetHeader className="border-b border-slate-200 pb-4 text-left">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-pink-600 shadow-lg">
            <ShoppingCart className="w-6 h-6 text-white" />
          </div>
          <div>
            <SheetTitle className="text-lg font-bold text-ink">Shopping Cart</SheetTitle>
            <p className="mt-0.5 text-xs text-slate-500">{items.length ? plural(items.length, "item") : "Empty cart"}</p>
          </div>
        </div>
      </SheetHeader>

      {items.length ? (
        <>
          <div className="thin-scrollbar -mr-2 mt-2 flex-1 space-y-3 overflow-y-auto overscroll-contain pr-2">
            {items.map((item, index) => (
              <div key={item.productId} className="animate-in fade-in slide-in-from-right-5 fill-mode-backwards duration-500" style={{ animationDelay: `${Math.min(index, 6) * 50}ms` }}>
                <CartItem item={item} />
              </div>
            ))}
          </div>
          <div className="space-y-4 border-t border-slate-200 pt-4">
            <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-slate-100 p-4 shadow-sm">
              <div className="mb-2 flex items-center justify-between text-sm font-medium text-slate-600">
                <span className="flex items-center gap-2"><Package className="w-4 h-4" /> Subtotal</span>
                <span className="text-xs font-normal text-slate-500">{plural(items.length, "item")}</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-lg font-bold text-slate-800">Total</span>
                <span className="bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-xl font-bold text-transparent">{taka(subtotal)}</span>
              </div>
            </div>
            <Button variant="shine" onClick={() => go("/checkout")} className="h-12 w-full gap-2 rounded-xl font-semibold">
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </Button>
            <p className="flex items-center justify-center gap-2 text-xs text-slate-500"><ShieldCheck className="h-4 w-4 text-green-600" /> Cash on delivery across Bangladesh</p>
          </div>
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <CapArt className="mb-6 w-40 text-slate-300" />
          <h3 className="mb-2 text-lg font-bold text-slate-800">Your cart is empty</h3>
          <p className="mb-8 max-w-xs text-xs leading-relaxed text-slate-500">You have not added anything to your cart yet.</p>
          <Button variant="shine" onClick={() => go("/products")} className="h-11 gap-2 rounded-xl px-6 font-semibold">
            Start Shopping <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </SheetContent>
  );
}
