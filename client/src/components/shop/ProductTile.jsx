import { memo } from "react";
import { ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import SmartImage from "@/components/common/SmartImage";
import { Button } from "@/components/ui/button";
import { LOW_STOCK, categoryLabels } from "@/config";
import { availableImages } from "@/lib/image";
import { discountPercent, productPath, taka } from "@/lib/format";
import HeartToggle from "./HeartToggle";

const IMAGE_SIZES = "(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw";

/**
 * Product card. The title link covers the whole card, so it also works with the keyboard and
 * "open in new tab". A second photo, when there is one, shows on hover.
 * `content-visibility` on the button stops its light while the card is off the screen.
 */
function ProductTile({ product, isWishlisted, onToggleWish, onAddToCart, eager }) {
  const soldOut = product.totalStock <= 0;
  const lowStock = !soldOut && product.totalStock < LOW_STOCK;
  const percent = discountPercent(product);
  const [front, back] = availableImages(product.images);
  const onSale = product.salePrice > 0;

  return (
    <article className="group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-[box-shadow,border-color] duration-300 hover:border-gray-300 hover:shadow-[0_12px_28px_-16px_rgb(15_17_17/0.35)]">
      <div className="absolute right-2 top-2 z-20">
        <HeartToggle isActive={isWishlisted} onClick={() => onToggleWish(product)} />
      </div>

      <div className="relative aspect-square w-full overflow-hidden bg-[#F5F5F3]">
        <SmartImage
          src={front}
          alt={product.title}
          size="medium"
          sizes={IMAGE_SIZES}
          eager={eager}
          className={`absolute inset-0 h-full w-full object-contain p-2 mix-blend-multiply transition-all duration-500 sm:p-3 ${back ? "group-hover:opacity-0" : "group-hover:scale-105"} ${soldOut ? "opacity-60" : ""}`}
        />
        {back && (
          <SmartImage src={back} alt="" size="medium" sizes={IMAGE_SIZES} className="absolute inset-0 h-full w-full object-contain p-2 opacity-0 mix-blend-multiply transition-opacity duration-500 group-hover:opacity-100 sm:p-3" />
        )}
        {percent > 0 && !soldOut && (
          <span className="absolute left-2 top-2 z-10 rounded-md bg-[#CC0C39] px-2 py-0.5 text-[11px] font-semibold text-white sm:left-3 sm:top-3 sm:text-xs">{percent}% off</span>
        )}
        {soldOut && (
          <span className="absolute left-2 top-2 z-10 rounded-md bg-ink px-2 py-0.5 text-[11px] font-semibold text-white sm:left-3 sm:top-3 sm:text-xs">Sold out</span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-3 pb-3 pt-2.5 sm:px-4 sm:pt-3">
        {categoryLabels[product.category] && (
          <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-gray-500">{categoryLabels[product.category]}</p>
        )}
        <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-medium leading-5 text-ink sm:text-[15px]">
          <Link to={productPath(product)} title={product.title} className="after:absolute after:inset-0 after:z-10 hover:text-ht_primary focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ht_primary">
            {product.title}
          </Link>
        </h3>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <span className="text-lg font-bold tracking-tight text-ink sm:text-xl">{taka(onSale ? product.salePrice : product.price)}</span>
          {onSale && <span className="text-xs text-gray-500 line-through sm:text-sm">{taka(product.price)}</span>}
        </div>
        <p className="mt-0.5 min-h-[1.25rem] text-xs font-medium">
          {lowStock ? <span className="text-amber-700">Only {product.totalStock} left</span> : onSale ? <span className="text-green-700">You save {taka(product.price - product.salePrice)}</span> : null}
        </p>

        <Button
          variant="shine"
          disabled={soldOut}
          onClick={() => onAddToCart(product)}
          className="relative z-20 mt-3 h-9 w-full gap-2 rounded-xl text-xs font-semibold [content-visibility:auto] sm:h-10 sm:text-sm"
        >
          {soldOut ? "Sold out" : <><ShoppingCart className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Add to cart</>}
        </Button>
      </div>
    </article>
  );
}

export default memo(ProductTile);
