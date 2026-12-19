import { memo } from "react";
import { ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import SmartImage from "@/components/common/SmartImage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { LOW_STOCK } from "@/config";
import { discountPercent, productPath, taka } from "@/lib/format";
import HeartToggle from "./HeartToggle";

function StockBadge({ product }) {
  const percent = discountPercent(product);
  const [label, color] =
    product.totalStock <= 0 ? ["Out Of Stock", "from-red-600 to-red-700"]
    : product.totalStock < LOW_STOCK ? [`Only ${product.totalStock} left`, "from-orange-600 to-red-600 animate-pulse"]
    : percent ? [`${percent}% OFF`, "from-green-600 to-emerald-600"]
    : [];
  if (!label) return null;
  return <Badge className={`absolute left-3 top-3 z-10 border-0 bg-gradient-to-r px-2.5 py-1 text-xs font-semibold text-white shadow-lg ${color}`}>{label}</Badge>;
}

/**
 * The title link covers the whole card, so it also works with the keyboard and "open in new tab".
 * `content-visibility` on the button stops its light while the card is off the screen.
 */
function ProductTile({ product, isWishlisted, onToggleWish, onAddToCart, eager }) {
  const soldOut = product.totalStock <= 0;
  const saving = product.salePrice > 0 ? product.price - product.salePrice : 0;

  return (
    <Card className="group relative flex h-full w-full flex-col overflow-hidden border border-gray-100 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-purple-200 hover:shadow-2xl">
      <div className="absolute right-2 top-2 z-20">
        <HeartToggle isActive={isWishlisted} onClick={() => onToggleWish(product)} />
      </div>

      <div className="relative h-36 w-full overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 sm:h-44 md:h-48">
        <SmartImage src={product.images?.[0]} alt={product.title} size="thumb" sizes="(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw" eager={eager} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
        <StockBadge product={product} />
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-sm font-semibold tracking-wide text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true">Quick View</div>
      </div>

      <CardContent className="flex flex-grow flex-col space-y-2 p-2 sm:p-3">
        <h3 className="truncate text-sm font-semibold leading-tight text-gray-900 sm:min-h-[2rem] sm:text-base">
          <Link to={productPath(product)} title={product.title} className="after:absolute after:inset-0 after:z-10 focus-visible:outline-none focus-visible:after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ht_primary">
            {product.title}
          </Link>
        </h3>
        <div className="flex flex-wrap items-end gap-x-2 gap-y-1">
          {product.salePrice > 0 ? (
            <>
              <div className="flex flex-col">
                <span className="text-lg font-bold text-gray-900 sm:text-xl">{taka(product.salePrice)}</span>
                <span className="text-xs text-gray-500 line-through sm:text-sm">{taka(product.price)}</span>
              </div>
              {saving > 0 && <span className="rounded bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700">Save {taka(saving)}</span>}
            </>
          ) : (
            <span className="text-lg font-bold text-gray-900 sm:text-xl">{taka(product.price)}</span>
          )}
        </div>
      </CardContent>

      <CardFooter className="relative z-20 p-3 pt-1 sm:p-4 sm:pt-1">
        <Button
          variant="shine"
          disabled={soldOut}
          onClick={() => onAddToCart(product)}
          className="h-9 w-full gap-2 [content-visibility:auto] text-[11px] font-semibold sm:h-10 sm:text-sm"
        >
          {soldOut ? "Out Of Stock" : <><ShoppingCart className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> ADD TO CART</>}
        </Button>
      </CardFooter>

      <div className="gradient-border pointer-events-none absolute inset-0 rounded-lg opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
    </Card>
  );
}

export default memo(ProductTile);
