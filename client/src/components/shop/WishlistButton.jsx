import { Heart } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useWishlist } from "@/hooks/useWishlist";

export default function WishlistButton() {
  const { count } = useWishlist();
  const isActive = useLocation().pathname === "/wishlist";
  return (
    <Link
      to="/wishlist"
      aria-label={`Wishlist, ${count} items`}
      className={`relative flex h-10 w-10 items-center justify-center ${isActive ? "text-rose-500" : "text-black"}`}
    >
      <Heart className="w-6 h-6" />
      {count > 0 && (
        <span className="absolute top-0.5 right-0 min-w-[18px] rounded-full bg-red-500 px-1.5 text-center text-[10px] text-white">
          {count}
        </span>
      )}
    </Link>
  );
}
