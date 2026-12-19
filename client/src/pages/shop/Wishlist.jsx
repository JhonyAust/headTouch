import { ArrowRight, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import EmptyMessage from "@/components/shop/EmptyMessage";
import PageHero from "@/components/shop/PageHero";
import ProductGrid from "@/components/shop/ProductGrid";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useProducts } from "@/hooks/useCatalog";
import { useWishlist } from "@/hooks/useWishlist";
import { plural } from "@/lib/format";
import { useGetWishlistQuery } from "@/services/api";

export default function Wishlist() {
  const { user } = useAuth();
  const { ids } = useWishlist();
  const { products } = useProducts();
  const { data: saved, isLoading } = useGetWishlistQuery(user?.id, { skip: !user });
  const items = user ? (saved || []).filter((product) => product?.title) : products.filter((product) => ids.has(product._id));

  return (
    <div className="mt-16 min-h-screen bg-slate-50 sm:mt-0">
      <PageHero eyebrow="Your Favorites" title="My Wishlist" text={items.length ? `You have ${plural(items.length, "saved item")}` : "Save your favorite items here"} />
      <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
        {!items.length && !isLoading ? (
          <EmptyMessage title="Your Wishlist is Empty" text="Tap the heart on any product to add it here.">
            <Button asChild variant="shine" className="h-12 gap-2 rounded-full px-8 font-semibold">
              <Link to="/products"><ShoppingBag className="h-5 w-5" /> Start Shopping <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </EmptyMessage>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between gap-4">
              <h2 className="text-lg font-bold text-ink">Your Collection</h2>
              <Button asChild variant="outline" className="h-11 rounded-full px-6 font-semibold hover:border-ht_primary hover:bg-white"><Link to="/products">Explore More</Link></Button>
            </div>
            <ProductGrid products={items} isLoading={isLoading} skeletons={4} className="grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4" />
          </>
        )}
      </div>
    </div>
  );
}
