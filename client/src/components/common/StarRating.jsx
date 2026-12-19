import { Star } from "lucide-react";

const STARS = [1, 2, 3, 4, 5];
const starClass = (filled) => (filled ? "fill-yellow-400 stroke-yellow-500" : "fill-none stroke-gray-400");

export default function StarRating({ rating = 0, onChange }) {
  if (!onChange) {
    return (
      <div className="flex items-center gap-1" role="img" aria-label={`${Number(rating).toFixed(1)} out of 5 stars`}>
        {STARS.map((star) => <Star key={star} className={`h-5 w-5 ${starClass(star <= rating)}`} />)}
      </div>
    );
  }
  return (
    <div className="flex items-center" role="radiogroup" aria-label="Rating">
      {STARS.map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={rating === star}
          aria-label={`${star} out of 5`}
          onClick={() => onChange(star)}
          className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-yellow-50"
        >
          <Star className={`h-6 w-6 ${starClass(star <= rating)}`} />
        </button>
      ))}
    </div>
  );
}
