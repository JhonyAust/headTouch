import { Heart } from "lucide-react";

export default function HeartToggle({ isActive, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      aria-label={isActive ? "Remove from wishlist" : "Add to wishlist"}
      className={`flex h-9 w-9 items-center justify-center transition-colors ${isActive ? "text-red-500" : "text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"}`}
    >
      <Heart className="w-5 h-5" fill={isActive ? "currentColor" : "none"} />
    </button>
  );
}
