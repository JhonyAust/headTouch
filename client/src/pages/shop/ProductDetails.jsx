import { useEffect, useMemo, useState } from "react";
import { Check, ChevronRight, Heart, Minus, Package, Plus, RotateCcw, Shield, ShoppingCart, X } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import PageLoader from "@/components/common/PageLoader";
import Reveal from "@/components/common/Reveal";
import SmartImage from "@/components/common/SmartImage";
import StarRating from "@/components/common/StarRating";
import ProductDetailsTabs from "@/components/shop/ProductDetailsTabs";
import ProductMagnifier from "@/components/shop/ProductMagnifier";
import ProductThumbnails from "@/components/shop/ProductThumbnails";
import { Button } from "@/components/ui/button";
import { LOW_STOCK, categoryLabels } from "@/config";
import { useCart } from "@/hooks/useCart";
import { useProduct } from "@/hooks/useCatalog";
import { useWishlist } from "@/hooks/useWishlist";
import { availableImages } from "@/lib/image";
import { discountPercent, plural, productPath, sellingPrice, taka } from "@/lib/format";
import { trackViewContent } from "@/lib/pixel";
import { useGetReviewsQuery } from "@/services/api";

const NO_REVIEWS = [];
const promises = [
  { icon: Shield, text: "100% Authentic Product" },
  { icon: Package, text: "Fast Delivery Across Bangladesh" },
  { icon: RotateCcw, text: "7 Days Return Policy" },
];

function Badges({ product }) {
  const percent = discountPercent(product);
  const badge = "rounded-full bg-gradient-to-r px-3 py-1 text-xs font-bold text-white shadow-lg";
  return (
    <div className="pointer-events-none absolute left-4 top-4 z-10 flex flex-col items-start gap-2">
      {product.totalStock <= 0 && <span className={`${badge} from-red-600 to-red-700`}>Out of Stock</span>}
      {product.totalStock > 0 && product.totalStock < LOW_STOCK && <span className={`${badge} animate-pulse from-orange-600 to-red-600`}>Only {product.totalStock} left</span>}
      {percent > 0 && <span className={`${badge} from-green-600 to-emerald-600`}>{percent}% OFF</span>}
    </div>
  );
}

function RelatedProducts({ products }) {
  if (!products.length) return null;
  return (
    <Reveal as="aside" delay={160} className="card-soft rounded-3xl p-5 sm:p-6 lg:self-start">
      <h2 className="mb-5 text-xl font-bold text-ink">Related Products</h2>
      <div className="space-y-3">
        {products.map((item) => (
          <Link key={item._id} to={productPath(item)} className="group flex items-center gap-4 rounded-2xl border border-slate-100 p-3 transition-all duration-300 hover:border-orange-200 hover:bg-orange-50/50 hover:shadow-md">
            <SmartImage src={item.images?.[0]} alt="" size="thumb" className="h-16 w-16 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-gray-900 group-hover:text-ht_primary">{item.title}</p>
              <p className="text-sm font-bold text-ink">{taka(sellingPrice(item))}</p>
            </div>
            <ChevronRight className="h-5 w-5 text-gray-400 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-ht_primary" />
          </Link>
        ))}
      </div>
    </Reveal>
  );
}

function NotAvailable() {
  return (
    <div className="mt-16 flex min-h-[60vh] flex-col items-center justify-center gap-4 p-6 text-center sm:mt-0">
      <Package className="h-16 w-16 text-gray-300" strokeWidth={1.5} />
      <h1 className="text-2xl font-bold text-ink">This product is not available</h1>
      <p className="text-gray-600">It may have been removed. Have a look at our other caps.</p>
      <Button asChild variant="shine" className="h-11 rounded-full px-7 font-semibold"><Link to="/products">Browse products</Link></Button>
    </div>
  );
}

export default function ProductDetails() {
  const { slug = "" } = useParams();
  const id = slug.split("-").pop();
  const { product, related: allProducts, isComplete, isMissing } = useProduct(id);
  if (isMissing && !product) return <NotAvailable />;
  if (!product) return <div className="mt-16 sm:mt-0"><PageLoader /></div>;
  // The key gives every product a fresh page: quantity, photo and review form start again.
  return <ProductView key={id} product={product} allProducts={allProducts} isComplete={isComplete} />;
}

function ProductView({ product, allProducts, isComplete }) {
  const navigate = useNavigate();
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const { data: reviews = NO_REVIEWS } = useGetReviewsQuery(product._id);
  const [quantity, setQuantity] = useState(1);
  const [photo, setPhoto] = useState(0);

  const inStock = product.totalStock > 0;
  const saving = product.salePrice > 0 ? product.price - product.salePrice : 0;
  const average = reviews.length ? reviews.reduce((sum, review) => sum + review.reviewValue, 0) / reviews.length : 0;
  const related = useMemo(
    () => allProducts.filter((item) => item.category === product.category && item._id !== product._id).slice(0, 6),
    [allProducts, product]
  );

  useEffect(() => {
    document.title = `${product.title} | HeadTouch`;
    trackViewContent(product);
    return () => {
      document.title = "HeadTouch";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per product, not on every data refresh
  }, [product._id]);

  const buyNow = async () => {
    if (await add(product, quantity)) navigate("/checkout");
  };

  return (
    <div className="mt-16 min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-100 py-6 sm:mt-0 sm:py-10">
      <div className="container mx-auto px-4 md:px-6">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-sm text-gray-600">
          <Link to="/" className="hover:text-ht_primary">Home</Link>
          <ChevronRight className="h-4 w-4 shrink-0" />
          <Link to="/products" className="hover:text-ht_primary">Products</Link>
          <ChevronRight className="h-4 w-4 shrink-0" />
          <span className="font-medium text-ink">{product.title}</span>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <Reveal className="min-w-0">
            <div className="card-soft relative overflow-hidden rounded-3xl">
              <ProductMagnifier src={availableImages(product.images)[photo]} alt={product.title} />
              <Badges product={product} />
            </div>
            <ProductThumbnails images={availableImages(product.images)} title={product.title} selected={photo} onSelect={setPhoto} />
          </Reveal>

          <Reveal delay={80} className="card-soft min-w-0 rounded-3xl p-5 sm:p-6 md:p-8 lg:self-start">
            {categoryLabels[product.category] && (
              <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-orange-700">
                <Package className="h-4 w-4" /> {categoryLabels[product.category]}
              </p>
            )}
            <h1 className="mb-4 text-2xl font-semibold leading-snug tracking-tight text-ink md:text-[1.75rem]">{product.title}</h1>

            <div className="mb-6 flex flex-wrap items-center gap-3">
              <StarRating rating={Math.round(average)} />
              <span className="font-medium text-gray-600">{average.toFixed(1)} ({plural(reviews.length, "review")})</span>
            </div>

            <div className="mb-6 flex items-end gap-4 rounded-2xl bg-gradient-to-r from-orange-50 to-slate-50 p-5">
              {product.salePrice > 0 ? (
                <>
                  <div className="flex flex-col">
                    <span className="text-2xl font-bold text-ink md:text-3xl">{taka(product.salePrice)}</span>
                    <span className="text-lg text-gray-500 line-through">{taka(product.price)}</span>
                  </div>
                  {saving > 0 && <span className="mb-2 rounded-full bg-green-100 px-3 py-1 text-sm font-bold text-green-700">Save {taka(saving)}</span>}
                </>
              ) : (
                <span className="text-2xl font-bold text-gray-900 md:text-3xl">{taka(product.price)}</span>
              )}
            </div>

            <p className={`mb-6 flex items-center gap-2 font-semibold ${inStock ? "text-green-700" : "text-red-600"}`}>
              {inStock ? <><Check className="h-5 w-5" /> In Stock</> : <><X className="h-5 w-5" /> Out of Stock</>}
            </p>

            {inStock && (
              <>
                <div className="mb-6" role="group" aria-label="Quantity">
                  <p className="mb-3 text-base font-semibold text-gray-900">Quantity</p>
                  <div className="flex items-center gap-1">
                    <Button variant="outline" size="icon" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)} className="rounded-full border-2">
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="min-w-[3rem] text-center text-2xl font-bold text-gray-900" aria-live="polite">{quantity}</span>
                    <Button variant="outline" size="icon" aria-label="Increase quantity" disabled={quantity >= product.totalStock} onClick={() => setQuantity(quantity + 1)} className="rounded-full border-2">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="mb-6 space-y-3">
                  <Button variant="shine" onClick={() => add(product, quantity)} className="h-12 w-full gap-2 rounded-xl text-base font-semibold">
                    <ShoppingCart className="h-4 w-4" /> Add to Cart
                  </Button>
                  <Button variant="navy" onClick={buyNow} className="h-12 w-full rounded-xl text-base font-semibold">Buy Now</Button>
                </div>
              </>
            )}

            {has(product._id) ? (
              <Button asChild variant="outline" className="h-12 w-full gap-2 rounded-xl border-2 border-green-600 font-semibold text-green-700 hover:bg-green-50 hover:text-green-700">
                <Link to="/wishlist"><Check className="h-5 w-5" /> Browse Wishlist</Link>
              </Button>
            ) : (
              <Button variant="outline" onClick={() => toggle(product)} className="h-12 w-full gap-2 rounded-xl border-2 font-semibold">
                <Heart className="h-5 w-5" /> Add to Wishlist
              </Button>
            )}

            <ul className="mt-6 space-y-3 border-t pt-6">
              {promises.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-sm text-gray-700"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100"><Icon className="h-4 w-4 text-ink" /></span> {text}</li>
              ))}
            </ul>
          </Reveal>

          <RelatedProducts products={related} />
        </div>

        <ProductDetailsTabs product={product} reviews={reviews} isLoading={!isComplete} />
      </div>
    </div>
  );
}
