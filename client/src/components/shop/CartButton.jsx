import { useState } from "react";
import { ShoppingCartIcon } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/use-toast";
import { useCart } from "@/hooks/useCart";
import CartPanel from "./CartPanel";

export default function CartButton() {
  const [open, setOpen] = useState(false);
  const { items } = useCart();
  const { dismiss } = useToast();
  const openCart = () => {
    dismiss(); // "Added to cart" would cover the checkout button
    setOpen(true);
  };
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <button
        onClick={openCart}
        aria-label={`Cart, ${items.length} items`}
        className="relative flex h-10 w-10 items-center justify-center text-black"
      >
        <ShoppingCartIcon className="w-6 h-6" />
        <span className="absolute top-[-5px] right-[2px] font-bold text-sm">{items.length}</span>
      </button>
      <CartPanel onClose={() => setOpen(false)} />
    </Sheet>
  );
}
