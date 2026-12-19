import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import SmartImage from "@/components/common/SmartImage";
import { Button } from "@/components/ui/button";

const STEP = 88; // one thumbnail and its gap

export default function ProductThumbnails({ images = [], title, selected, onSelect }) {
  const row = useRef(null);
  const scroll = (direction) => row.current?.scrollBy({ left: direction * STEP * 2, behavior: "smooth" });

  return (
    <div className="relative mt-4 w-full">
      <div ref={row} className="flex gap-2 overflow-x-auto scrollbar-hide">
        {images.map((image, index) => (
          <button
            key={`${image}-${index}`}
            onClick={() => onSelect(index)}
            aria-label={`Photo ${index + 1} of ${images.length}`}
            aria-current={index === selected}
            className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-[#F5F5F3] transition-all duration-300 ${index === selected ? "border-ink" : "border-transparent hover:border-gray-300"}`}
          >
            <SmartImage src={image} alt={`${title} photo ${index + 1}`} size="thumb" className="h-full w-full object-contain p-1 mix-blend-multiply" />
          </button>
        ))}
      </div>
      {images.length > 4 && (
        <>
          <Button size="icon" aria-label="Previous photos" onClick={() => scroll(-1)} className="absolute left-0 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full bg-white text-gray-800 shadow hover:bg-gray-100">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button size="icon" aria-label="More photos" onClick={() => scroll(1)} className="absolute right-0 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full bg-white text-gray-800 shadow hover:bg-gray-100">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </>
      )}
    </div>
  );
}
