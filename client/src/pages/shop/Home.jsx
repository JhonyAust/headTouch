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
  blue: { bar: "from-blue-600 to-indigo-600", text: "text-blue-600", title: "from-blue-900 via-blue-600 to-indigo-600", button: "border-blue-200 hover:border-blue-400 hover:bg-blue-50", dots: "#3b82f6" },
  amber: { bar: "from-amber-600 to-orange-600", text: "text-amber-600", title: "from-amber-900 via-amber-600 to-orange-600", button: "border-amber-200 hover:border-amber-400 hover:bg-amber-50", dots: "#f59e0b" },
  purple: { bar: "from-purple-600 to-pink-600", text: "text-purple-600", title: "from-purple-900 via-purple-600 to-pink-600" },
};

const Dots = ({ color }) => (
  <div className="pointer-events-none absolute inset-0 opacity-5" style={{ backgroundImage: `radial-gradient(circle at 2px 2px, ${color} 1px, transparent 0)`, backgroundSize: "40px 40px" }} />
);

function SectionTitle({ icon: Icon, eyebrow, title, link, tone }) {
  const color = TONES[tone];
  return (
    <Reveal from="left" className="mb-6 flex items-center justify-between">
      <div>
        <p className={`mb-2 flex items-center gap-3 text-sm font-semibold uppercase tracking-wider ${color.text}`}>
          <span className={`h-8 w-1 rounded-full bg-gradient-to-b ${color.bar}`} />
          <Icon className="h-6 w-6" /> {eyebrow}
        </p>
        <h2 className={`inline-block bg-gradient-to-r bg-clip-text text-3xl font-bold text-transparent sm:text-4xl ${color.title}`}>{title}</h2>
      </div>
      {link && (
        <Button asChild variant="outline" className={`hidden gap-2 border-2 lg:inline-flex ${color.button}`}>
          <Link to={link}>View All <ChevronRight className="h-4 w-4" /></Link>
        </Button>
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
    { id: "new", label: "New Arrival", icon: Clock, color: "text-blue-400 data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600", empty: "No new arrivals found." },
    { id: "best", label: "Best Sellers", icon: Trophy, color: "text-amber-400 data-[state=active]:from-amber-600 data-[state=active]:to-orange-600", empty: "No best sellers available." },
    { id: "discount", label: "Discount", icon: Tag, color: "text-rose-400 data-[state=active]:from-rose-600 data-[state=active]:to-pink-600", empty: "No discount products available." },
  ];
  const container = "container mx-auto px-4 sm:px-6 lg:px-12";

  return (
    <div className="mt-14 flex min-h-screen flex-col bg-gradient-to-br from-slate-50 via-white to-purple-50/30 sm:mt-0">
      <h1 className="sr-only">HeadTouch caps</h1>
      <HeroSlider />

      {isWide ? (
        <>
          <section className="relative mt-4 bg-white py-4">
            <Dots color={TONES.blue.dots} />
            <div className={`${container} relative`}>
              <SectionTitle icon={Clock} eyebrow="Just Arrived" title="New Arrivals" tone="blue" link="/products?category=new" />
              <ProductRow products={rows.new} isLoading={isLoading} emptyMessage="No new arrivals available." />
            </div>
          </section>

          <section className="relative bg-gradient-to-br from-blue-50/50 to-indigo-50/50 py-4">
            <Dots color={TONES.amber.dots} />
            <div className={`${container} relative`}>
              <SectionTitle icon={Trophy} eyebrow="Top Picks" title="Best Sellers" tone="amber" link="/products?category=best" />
              <ProductRow products={rows.best} isLoading={isLoading} emptyMessage="No best sellers available." />
            </div>
          </section>
        </>
      ) : (
        <section>
          <Tabs defaultValue="best" className="w-full">
            <TabsList className="flex h-auto w-full rounded-none bg-gradient-to-r from-slate-800 to-slate-900 p-0 shadow-lg">
              {tabs.map(({ id, label, icon: Icon, color }) => (
                <TabsTrigger
                  key={id}
                  value={id}
                  className={`flex-1 gap-1 rounded-none px-1 py-3 text-[13px] font-semibold data-[state=active]:bg-gradient-to-r data-[state=active]:text-white ${color}`}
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

      <section className="bg-white py-4">
        <div className={container}>
          <SectionTitle icon={ShoppingBag} eyebrow="Complete Collection" title="All Products" tone="purple" />
          {isError ? (
            <LoadError onRetry={refetch} />
          ) : (
            <ProductGrid
              products={showAll ? products : products.slice(0, FIRST_PAGE)}
              isLoading={isLoading}
              className="grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4"
            />
          )}
          {products.length > FIRST_PAGE && !showAll && (
            <div className="mt-12 flex justify-center">
              <Button onClick={() => setShowAll(true)} className="h-11 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 px-8 font-semibold text-white shadow-lg transition-all duration-300 hover:scale-105 hover:from-purple-700 hover:to-pink-700 hover:shadow-xl">
                Load More Products
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
