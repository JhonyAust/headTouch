import { useEffect, useState } from "react";
import SmartImage from "@/components/common/SmartImage";
import { useBanners } from "@/hooks/useCatalog";
import { availableImages } from "@/lib/image";

const INTERVAL = 4000;

export default function HeroSlider() {
  const banners = useBanners().filter((banner) => availableImages([banner.image]).length);
  const [current, setCurrent] = useState(0);
  const index = banners.length ? current % banners.length : 0;

  useEffect(() => {
    if (banners.length < 2) return undefined;
    const timer = setInterval(() => setCurrent((slide) => (slide + 1) % banners.length), INTERVAL);
    return () => clearInterval(timer);
  }, [banners.length, index]);

  return (
    <section aria-label="Featured" className="relative h-[250px] w-full overflow-hidden bg-slate-100 md:h-[600px]">
      {banners.map((banner, slide) => (
        <SmartImage
          key={banner._id}
          src={banner.image}
          alt={`HeadTouch banner ${slide + 1}`}
          size="full"
          sizes="100vw"
          eager={slide === 0}
          fetchPriority={slide === 0 ? "high" : "low"}
          className={`hero-drift absolute inset-0 h-full w-full object-cover transition-all duration-1000 ease-out ${slide === index ? "scale-100 opacity-100" : "scale-110 opacity-0"}`}
        />
      ))}
      {banners.length > 0 && <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />}
      {banners.length > 1 && (
        <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2">
          {banners.map((banner, slide) => (
            <button key={banner._id} onClick={() => setCurrent(slide)} aria-label={`Show banner ${slide + 1}`} aria-current={slide === index} className="p-2">
              <span className={`block h-3 rounded-full transition-all ${slide === index ? "w-12 bg-white" : "w-3 bg-white/60"}`} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
