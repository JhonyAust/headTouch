import { useEffect, useMemo, useState } from "react";
import { Check, ChevronRight, Heart, Minus, Package, Plus, RotateCcw, Shield, ShoppingCart, Truck, Wallet, X } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import PageLoader from "@/components/common/PageLoader";
import Reveal from "@/components/common/Reveal";
import ProductDetailsTabs from "@/components/shop/ProductDetailsTabs";
import ProductMagnifier from "@/components/shop/ProductMagnifier";
import ProductRow from "@/components/shop/ProductRow";
import ProductThumbnails from "@/components/shop/ProductThumbnails";
import { Button } from "@/components/ui/button";
import { LOW_STOCK, categoryLabels, shippingOptions } from "@/config";
import { useCart } from "@/hooks/useCart";
import { useProduct } from "@/hooks/useCatalog";
import { useWishlist } from "@/hooks/useWishlist";
import { deliveryWindow } from "@/lib/delivery";
import { availableImages } from "@/lib/image";
import { discountPercent, sellingPrice, taka } from "@/lib/format";
import { trackViewContent } from "@/lib/pixel";

const promises = [
  { icon: Shield, text: "100% authentic" },
  { icon: Package, text: "Delivery across Bangladesh" },
  { icon: RotateCcw, text: "7-day returns" },
];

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
  const [quantity, setQuantity] = useState(1);
  const [photo, setPhoto] = useState(0);

  const inStock = product.totalStock > 0;
  const lowStock = inStock && product.totalStock < LOW_STOCK;
  const onSale = product.salePrice > 0;
  const percent = discountPercent(product);
  const photos = availableImages(product.images);
  const wished = has(product._id);
  const related = useMemo(
    () => allProducts.filter((item) => item.category === product.category && item._id !== product._id).slice(0, 10),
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
    <div className="mt-16 min-h-screen bg-white pb-12 pt-4 sm:mt-0 sm:pt-8">
      <div className="container mx-auto px-4 md:px-6">
        <nav aria-label="Breadcrumb" className="mb-5 flex min-w-0 items-center gap-1.5 text-sm text-gray-500 sm:mb-8">
          <Link to="/" className="shrink-0 hover:text-ink">Home</Link>
          <ChevronRight className="h-4 w-4 shrink-0" />
          <Link to="/products" className="shrink-0 hover:text-ink">Products</Link>
          <ChevronRight className="h-4 w-4 shrink-0" />
          <span className="truncate text-ink">{product.title}</span>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
          <Reveal className="min-w-0">
            <div className="relative overflow-hidden rounded-2xl">
              <ProductMagnifier src={photos[photo]} alt={product.title} />
              {percent > 0 && inStock && <span className="pointer-events-none absolute left-4 top-4 rounded-md bg-[#CC0C39] px-2.5 py-1 text-xs font-semibold text-white">{percent}% off</span>}
              {!inStock && <span className="pointer-events-none absolute left-4 top-4 rounded-md bg-ink px-2.5 py-1 text-xs font-semibold text-white">Sold out</span>}
            </div>
            {photos.length > 1 && <ProductThumbnails images={photos} title={product.title} selected={photo} onSelect={setPhoto} />}
          </Reveal>

          <Reveal delay={80} className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            {categoryLabels[product.category] && (
              <Link to={`/products?category=${product.category}`} className="text-xs font-semibold uppercase tracking-wider text-ht_primary hover:underline">
                {categoryLabels[product.category]}
              </Link>
            )}
            <h1 className="mt-2 text-2xl font-semibold leading-snug tracking-tight text-ink md:text-[2rem] md:leading-tight">{product.title}</h1>

            <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-3xl font-bold tracking-tight text-ink">{taka(sellingPrice(product))}</span>
              {onSale && <span className="text-lg text-gray-500 line-through">{taka(product.price)}</span>}
              {onSale && <span className="rounded-md bg-red-50 px-2 py-0.5 text-sm font-semibold text-[#CC0C39]">Save {taka(product.price - product.salePrice)}</span>}
            </div>
            <p className="mt-1 text-sm text-gray-500">Delivery charge is added at checkout.</p>

            <p className={`mt-5 flex items-center gap-2 text-sm font-semibold ${!inStock ? "text-red-600" : lowStock ? "text-amber-700" : "text-green-700"}`}>
              {inStock ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
              {!inStock ? "Out of stock" : lowStock ? `Only ${product.totalStock} left in stock, order soon` : "In stock, ready to ship"}
            </p>

            <div className="mt-6 border-t border-gray-200 pt-6">
              {inStock && (
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="flex h-12 shrink-0 items-center justify-between rounded-xl border border-gray-300 sm:w-36" role="group" aria-label="Quantity">
                    <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)} className="flex h-full w-12 items-center justify-center text-gray-700 disabled:text-gray-300"><Minus className="h-4 w-4" /></button>
                    <span className="min-w-[2rem] text-center text-base font-semibold text-ink" aria-live="polite">{quantity}</span>
                    <button type="button" aria-label="Increase quantity" disabled={quantity >= product.totalStock} onClick={() => setQuantity(quantity + 1)} className="flex h-full w-12 items-center justify-center text-gray-700 disabled:text-gray-300"><Plus className="h-4 w-4" /></button>
                  </div>
                  <Button variant="shine" onClick={() => add(product, quantity)} className="h-12 flex-1 gap-2 rounded-xl text-base font-semibold">
                    <ShoppingCart className="h-4 w-4" /> Add to Cart
                  </Button>
                </div>
              )}
              <div className="mt-3 flex gap-3">
                {inStock && <Button variant="navy" onClick={buyNow} className="h-12 flex-1 rounded-xl text-base font-semibold">Buy Now</Button>}
                {wished ? (
                  <Button asChild variant="outline" className={`h-12 gap-2 rounded-xl border-gray-300 font-semibold text-ink ${inStock ? "px-4" : "flex-1"}`}>
                    <Link to="/wishlist" aria-label="In your wishlist, open wishlist"><Heart className="h-5 w-5 fill-red-500 text-red-500" />{!inStock && " In your wishlist"}</Link>
                  </Button>
                ) : (
                  <Button variant="outline" onClick={() => toggle(product)} aria-label="Add to wishlist" className={`h-12 gap-2 rounded-xl border-gray-300 font-semibold text-ink ${inStock ? "px-4" : "flex-1"}`}>
                    <Heart className="h-5 w-5" />{!inStock && " Add to wishlist"}
                  </Button>
                )}
              </div>
            </div>

            <div className="mt-6 divide-y divide-gray-200 rounded-2xl border border-gray-200">
              {shippingOptions.map((option) => (
                <div key={option.id} className="flex items-start gap-3 p-4">
                  <Truck className="mt-0.5 h-5 w-5 shrink-0 text-gray-500" />
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-medium text-ink">{option.label} <span className="font-normal text-gray-500">· {taka(option.price)}</span></p>
                    {deliveryWindow(option) && <p className="text-gray-600">Arrives <span className="font-medium text-ink">{deliveryWindow(option)}</span></p>}
                  </div>
                </div>
              ))}
              <div className="flex items-start gap-3 p-4 text-sm">
                <Wallet className="mt-0.5 h-5 w-5 shrink-0 text-gray-500" />
                <p className="text-gray-600"><span className="font-medium text-ink">Cash on delivery.</span> Pay when your cap arrives.</p>
              </div>
            </div>

            <ul className="mt-5 grid grid-cols-3 gap-2 text-center">
              {promises.map(({ icon: Icon, text }) => (
                <li key={text} className="rounded-xl bg-[#FAFAF9] px-2 py-3 text-[11px] font-medium leading-tight text-gray-700 sm:text-xs">
                  <Icon className="mx-auto mb-1.5 h-5 w-5 text-ink" /> {text}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <ProductDetailsTabs product={product} isLoading={!isComplete} />

        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-5 text-2xl font-bold tracking-tight text-ink">You may also like</h2>
            <ProductRow products={related} isLoading={false} emptyMessage="" />
          </section>
        )}
      </div>
    </div>
  );
}
