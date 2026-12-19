import { useState } from "react";
import { ChevronDown, Menu, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { menuItems } from "@/config";
import CartButton from "./CartButton";
import NavMenu from "./NavMenu";
import WishlistButton from "./WishlistButton";

export default function Subheader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="bg-white border-t border-gray-200 shadow-md bg-[radial-gradient(circle_at_2px_2px,rgb(147_51_234/0.03)_1px,transparent_0)] bg-[length:30px_30px] hidden sm:flex items-center justify-between px-6 py-3 mt-16 relative z-10">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setMenuOpen(true)} aria-label="Open menu" className="group rounded-full hover:bg-purple-50">
          <Menu className="h-5 w-5 text-purple-600 transition-transform duration-500 group-hover:rotate-180" />
        </Button>
        <button
          onClick={() => setMenuOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-50 to-pink-50 text-purple-600 transition-all duration-300 hover:from-purple-100 hover:to-pink-100 hover:shadow-md"
        >
          <ShoppingBag className="h-4 w-4" />
          <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-sm font-bold text-transparent">SHOP BY CATEGORIES</span>
          <ChevronDown className="h-4 w-4" />
        </button>
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetContent side="left" className="w-[280px] overflow-y-auto bg-gradient-to-br from-white to-purple-50">
            <NavMenu title="Categories" onNavigate={() => setMenuOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>

      <nav className="hidden lg:flex items-center gap-8">
        {menuItems.map((item) => (
          <Link
            key={item.id}
            to={item.path}
            className="group relative pb-1 text-sm font-semibold text-gray-700 hover:text-purple-600 transition-colors"
          >
            {item.label}
            <span className="absolute bottom-0 left-0 h-0.5 w-0 bg-gradient-to-r from-purple-600 to-pink-600 transition-all duration-300 group-hover:w-full" />
          </Link>
        ))}
      </nav>

      <div className="hidden md:flex items-center gap-4">
        <WishlistButton />
        <CartButton />
      </div>
    </div>
  );
}
