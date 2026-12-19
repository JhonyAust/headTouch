import { useEffect, useState } from "react";
import { useBanners } from "@/hooks/useCatalog";
import { availableImages, imageUrl } from "@/lib/image";

const INTERVAL = 5000;
const PHONE = "(max-width: 767px)";

/**
 * Homepage banners at their own shape (2560 × 800 on wide screens, 1170 × 750 phone version on phones),
 * so nothing is cropped. Without a phone version, phones show the wide image.
 */
export default function HeroSlider() {
  const banners = useBanners().filter((banner) => availableImages([banner.image]).length);
  const [current, setCurrent] = useState(0);
  const index = banners.length ? current % banners.length : 0;
  const anyPhone = banners.some((banner) => availableImages([banner.mobileImage]).length);

  useEffect(() => {
    if (banners.length < 2) return undefined;
    const timer = setInterval(() => setCurrent((slide) => (slide + 1) % banners.length), INTERVAL);
    return () => clearInterval(timer);
  }, [banners.length, index]);

  if (!banners.length) return <section aria-label="Featured" className="aspect-[39/25] w-full bg-slate-100 md:aspect-[16/5]" />;

  return (
    <section aria-label="Featured" className={`relative w-full overflow-hidden bg-slate-100 md:aspect-[16/5] ${anyPhone ? "aspect-[39/25]" : "aspect-[16/7]"}`}>
      {banners.map((banner, slide) => {
        const phone = availableImages([banner.mobileImage]).length ? banner.mobileImage : null;
        return (
          <picture key={banner._id}>
            {phone && <source media={PHONE} srcSet={imageUrl(phone, "full")} />}
            <img
              src={imageUrl(banner.image, "full")}
              alt={`HeadTouch banner ${slide + 1}`}
              width="2560"
              height="800"
              loading={slide === 0 ? "eager" : "lazy"}
              fetchPriority={slide === 0 ? "high" : "low"}
              decoding="async"
              aria-hidden={slide !== index}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${slide === index ? "opacity-100" : "opacity-0"}`}
            />
          </picture>
        );
      })}
      {banners.length > 1 && (
        <div className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 items-center rounded-full bg-black/20 px-1.5 md:bottom-3">
          {banners.map((banner, slide) => (
            <button key={banner._id} onClick={() => setCurrent(slide)} aria-label={`Show banner ${slide + 1}`} aria-current={slide === index} className="p-1.5">
              <span className={`block h-1.5 rounded-full transition-all ${slide === index ? "w-6 bg-white" : "w-1.5 bg-white/70"}`} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
