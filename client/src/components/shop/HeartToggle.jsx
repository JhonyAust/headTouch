import { Heart } from "lucide-react";

export default function HeartToggle({ isActive, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      aria-label={isActive ? "Remove from wishlist" : "Add to wishlist"}
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm ring-1 ring-black/5 transition-colors hover:bg-white ${isActive ? "text-red-500" : "text-gray-600 hover:text-red-500"}`}
    >
      <Heart className="h-[18px] w-[18px]" fill={isActive ? "currentColor" : "none"} />
    </button>
  );
}
