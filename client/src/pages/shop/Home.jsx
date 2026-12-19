import { useMemo, useState } from "react";
import { ChevronRight, Clock, ShoppingBag, Tag, Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import HeroSlider from "@/components/shop/HeroSlider";
import ProductGrid from "@/components/shop/ProductGrid";
import ProductRow from "@/components/shop/ProductRow";
import LoadError from "@/components/common/LoadError";
import Reveal from "@/components/common/Reveal";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProducts } from "@/hooks/useCatalog";
import { useMediaQuery } from "@/hooks/useMediaQuery";

const ROW_SIZE = 10;
const FIRST_PAGE = 8;

/** Each section keeps its own colour: blue for new, amber for best sellers, purple for everything. */
const TONES = {
  blue: { text: "text-blue-700", chip: "bg-blue-50" },
  amber: { text: "text-amber-700", chip: "bg-amber-50" },
  purple: { text: "text-purple-700", chip: "bg-purple-50" },
};

function SectionTitle({ icon: Icon, eyebrow, title, link, tone }) {
  const color = TONES[tone];
  return (
    <Reveal from="left" className="mb-5 flex items-end justify-between gap-4 sm:mb-6">
      <div>
        <p className={`mb-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wider ${color.text} ${color.chip}`}>
          <Icon className="h-3.5 w-3.5" /> {eyebrow}
        </p>
        <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h2>
      </div>
      {link && (
        <Link to={link} className="group/link flex shrink-0 items-center gap-1 text-sm font-semibold text-ink hover:text-ht_primary">
          View all <ChevronRight className="h-4 w-4 transition-transform group-hover/link:translate-x-0.5" />
        </Link>
      )}
    </Reveal>
  );
}

export default function Home() {
  const { products, isLoading, isError, refetch } = useProducts();
  const [showAll, setShowAll] = useState(false);
  const isWide = useMediaQuery("(min-width: 768px)"); // only one of the two layouts is built

  const rows = useMemo(() => {
    const first = (test) => products.filter(test).slice(0, ROW_SIZE);
    return {
      new: first((product) => product.category === "new"),
      best: first((product) => product.category === "best"),
      discount: first((product) => product.salePrice > 0),
    };
  }, [products]);

  const tabs = [
    { id: "new", label: "New Arrival", icon: Clock, color: "[&>svg]:text-blue-600", empty: "No new arrivals found." },
    { id: "best", label: "Best Sellers", icon: Trophy, color: "[&>svg]:text-amber-600", empty: "No best sellers available." },
    { id: "discount", label: "Discount", icon: Tag, color: "[&>svg]:text-rose-600", empty: "No discount products available." },
  ];
  const container = "container mx-auto px-4 sm:px-6 lg:px-12";

  return (
    <div className="mt-14 flex min-h-screen flex-col bg-white sm:mt-0">
      <h1 className="sr-only">HeadTouch caps</h1>
      <HeroSlider />

      {isWide ? (
        <>
          <section className="relative bg-white py-8">
            <div className={`${container} relative`}>
              <SectionTitle icon={Clock} eyebrow="Just Arrived" title="New Arrivals" tone="blue" link="/products?category=new" />
              <ProductRow products={rows.new} isLoading={isLoading} emptyMessage="No new arrivals available." />
            </div>
          </section>

          <section className="relative border-y border-gray-100 bg-[#FAFAF9] py-8">
            <div className={`${container} relative`}>
              <SectionTitle icon={Trophy} eyebrow="Top Picks" title="Best Sellers" tone="amber" link="/products?category=best" />
              <ProductRow products={rows.best} isLoading={isLoading} emptyMessage="No best sellers available." />
            </div>
          </section>
        </>
      ) : (
        <section>
          <Tabs defaultValue="best" className="w-full">
            <TabsList className="flex h-auto w-full rounded-none border-b border-gray-200 bg-white p-0">
              {tabs.map(({ id, label, icon: Icon, color }) => (
                <TabsTrigger
                  key={id}
                  value={id}
                  className={`-mb-px flex-1 gap-1.5 rounded-none border-b-2 border-transparent px-1 py-3.5 text-[13px] font-semibold text-gray-500 data-[state=active]:border-ht_primary data-[state=active]:bg-transparent data-[state=active]:text-ink data-[state=active]:shadow-none ${color}`}
                >
                  <Icon className="h-4 w-4 shrink-0" /> {label}
                </TabsTrigger>
              ))}
            </TabsList>
            {tabs.map(({ id, empty }) => (
              <TabsContent key={id} value={id} className="mt-4 px-4">
                <ProductRow products={rows[id]} isLoading={isLoading} emptyMessage={empty} />
              </TabsContent>
            ))}
          </Tabs>
        </section>
      )}

      <section className="bg-white py-8 sm:py-10">
        <div className={container}>
          <SectionTitle icon={ShoppingBag} eyebrow="Complete Collection" title="All Products" tone="purple" />
          {isError ? (
            <LoadError onRetry={refetch} />
          ) : (
            <ProductGrid
              products={showAll ? products : products.slice(0, FIRST_PAGE)}
              isLoading={isLoading}
              className="grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4"
            />
          )}
          {products.length > FIRST_PAGE && !showAll && (
            <div className="mt-10 flex justify-center">
              <Button onClick={() => setShowAll(true)} variant="outline" className="h-11 rounded-full border-gray-300 px-8 font-semibold text-ink hover:border-ink hover:bg-white">
                Show all {products.length} products
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
