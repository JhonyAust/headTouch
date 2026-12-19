import { useMemo, useState } from "react";
import { ArrowUpDown } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import LoadError from "@/components/common/LoadError";
import EmptyMessage from "@/components/shop/EmptyMessage";
import PageHero from "@/components/shop/PageHero";
import ProductFilter from "@/components/shop/ProductFilter";
import ProductGrid from "@/components/shop/ProductGrid";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { categoryLabels, sortOptions } from "@/config";
import { useFilteredProducts } from "@/hooks/useCatalog";
import { plural } from "@/lib/format";

export default function Listing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sort, setSort] = useState(sortOptions[0].id);
  const param = searchParams.get("category") || "";
  const selected = useMemo(() => param.split(",").filter(Boolean), [param]);
  const { products, isLoading, isError, refetch } = useFilteredProducts({ category: selected, sort });

  // One category at a time; choosing it again clears the filter.
  const toggleCategory = (id) => setSearchParams(selected.includes(id) ? {} : { category: id });

  return (
    <div className="mt-16 min-h-screen bg-slate-50 sm:mt-0">
      <PageHero eyebrow="HeadTouch Collection" title={categoryLabels[selected[0]] || "Discover Products"} text="Caps for every mood, with cash on delivery across Bangladesh." />
      <div className="mx-auto grid max-w-[1500px] grid-cols-1 gap-6 p-4 md:grid-cols-[240px_1fr] md:p-6 lg:py-10">
        <ProductFilter selected={selected} onToggle={toggleCategory} />

        <div className="min-w-0">
          <div className="mb-5 flex items-center justify-between gap-4">
            <p className="text-sm font-medium text-slate-600" aria-live="polite">{isLoading ? "Loading" : `${plural(products.length, "item")} available`}</p>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="h-11 w-fit gap-2 rounded-full border-slate-200 px-5 shadow-sm hover:border-ht_primary hover:bg-white">
                  <ArrowUpDown className="h-4 w-4 text-slate-600" /> Sort by
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[200px]">
                <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
                  {sortOptions.map(({ id, label }) => <DropdownMenuRadioItem key={id} value={id}>{label}</DropdownMenuRadioItem>)}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div>
            {isError ? (
              <LoadError onRetry={refetch} />
            ) : isLoading || products.length ? (
              <ProductGrid products={products} isLoading={isLoading} className="grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4" />
            ) : (
              <EmptyMessage title="No Products Found" text="No products match this filter.">
                <Button variant="navy" onClick={() => setSearchParams({})} className="h-11 rounded-full px-7 font-semibold">Clear Filters</Button>
              </EmptyMessage>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
