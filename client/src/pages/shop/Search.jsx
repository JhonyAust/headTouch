import { ArrowRight } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import LoadError from "@/components/common/LoadError";
import EmptyMessage from "@/components/shop/EmptyMessage";
import PageHero from "@/components/shop/PageHero";
import ProductGrid from "@/components/shop/ProductGrid";
import { Button } from "@/components/ui/button";
import { plural } from "@/lib/format";
import { useSearchProductsQuery } from "@/services/api";

export default function Search() {
  const [searchParams] = useSearchParams();
  const keyword = (searchParams.get("keyword") || "").trim();
  const { currentData: results = [], isFetching, isError, refetch } = useSearchProductsQuery(keyword.toLowerCase(), { skip: !keyword });
  const isLoading = isFetching && !results.length;

  return (
    <div className="mt-16 min-h-screen bg-slate-50 sm:mt-0">
      <PageHero eyebrow="Search Results" title={keyword ? <>Results for &ldquo;{keyword}&rdquo;</> : "Search"} text={results.length > 0 && `Found ${plural(results.length, "product")}`} />
      <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
        {isError ? (
          <LoadError onRetry={refetch} />
        ) : isLoading || results.length ? (
          <ProductGrid products={results} isLoading={isLoading} className="grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4" />
        ) : (
          <EmptyMessage title="No products found" text="Try a different word, or look through all of our caps.">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="shine" className="h-12 gap-2 rounded-full px-8 font-semibold"><Link to="/products">Browse All Products <ArrowRight className="h-5 w-5" /></Link></Button>
              <Button asChild variant="outline" className="h-12 rounded-full px-8"><Link to="/">Go to Homepage</Link></Button>
            </div>
          </EmptyMessage>
        )}
      </div>
    </div>
  );
}
