import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react";
import Reveal from "@/components/common/Reveal";
import { useProductActions } from "@/hooks/useProductActions";
import ProductTile from "./ProductTile";
import TileSkeleton from "./TileSkeleton";

const CARD = "w-[165px] shrink-0 sm:w-[210px] md:w-[240px]";

/** A row of products that scrolls sideways, with arrow buttons on larger screens. */
export default function ProductRow({ products, isLoading, emptyMessage }) {
  const tileProps = useProductActions();
  const row = useRef(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const { scrollLeft = 0, scrollWidth = 0, clientWidth = 0 } = row.current || {};
    setEdges({ left: scrollLeft > 4, right: scrollLeft < scrollWidth - clientWidth - 10 });
  }, []);
  // The observer reports after the browser has laid out the row, so measuring costs nothing extra.
  useEffect(() => {
    if (!row.current) return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(row.current);
    return () => observer.disconnect();
  }, [measure, products, isLoading]);

  if (!isLoading && !products.length) {
    return (
      <div className="w-full py-12 text-center">
        <ShoppingBag className="mx-auto mb-3 h-12 w-12 text-gray-300" />
        <p className="text-gray-500">{emptyMessage}</p>
      </div>
    );
  }

  const arrow = (side, Icon, label) =>
    edges[side] && (
      <button
        onClick={() => row.current.scrollBy({ left: side === "left" ? -350 : 350, behavior: "smooth" })}
        aria-label={label}
        className={`absolute top-1/2 z-30 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 opacity-0 shadow-xl transition-all duration-300 hover:scale-110 hover:shadow-2xl focus-visible:opacity-100 group-hover/row:opacity-100 md:flex ${side === "left" ? "left-0" : "right-0"}`}
      >
        <Icon className="h-6 w-6" />
      </button>
    );

  return (
    <div className="group/row relative">
      {arrow("left", ChevronLeft, "Previous products")}
      {arrow("right", ChevronRight, "More products")}
      <div ref={row} onScroll={measure} className="flex gap-3 overflow-x-auto px-1 py-2 scrollbar-hide sm:gap-5">
        {isLoading
          ? Array.from({ length: 5 }, (_, i) => <div key={i} className={CARD}><TileSkeleton /></div>)
          : products.map((product, index) => <Reveal key={product._id} from="right" delay={Math.min(index, 5) * 80} className={CARD}><ProductTile {...tileProps(product)} /></Reveal>)}
      </div>
    </div>
  );
}
