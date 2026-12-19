import { useState } from "react";
import SmartImage from "@/components/common/SmartImage";
import { imageUrl } from "@/lib/image";

/** Zooms towards the mouse pointer. On touch screens it is a plain image, so scrolling stays easy. */
export default function ProductMagnifier({ src, alt, zoom = 2.5 }) {
  const [position, setPosition] = useState(null);

  const follow = (event) => {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 100;
    const y = ((event.clientY - box.top) / box.height) * 100;
    setPosition(`${x}% ${y}%`);
  };

  return (
    <div onPointerMove={follow} onPointerLeave={() => setPosition(null)} className="relative h-[320px] w-full sm:h-[420px] lg:h-[400px] cursor-zoom-in overflow-hidden bg-slate-100">
      <SmartImage src={src} alt={alt} size="medium" sizes="(min-width: 1024px) 440px, 100vw" eager fetchPriority="high" className="h-full w-full object-cover" />
      {position && src && (
        <div
          className="absolute inset-0 bg-slate-100"
          style={{ backgroundImage: `url("${imageUrl(src, "full")}")`, backgroundSize: `${zoom * 100}%`, backgroundPosition: position }}
        />
      )}
    </div>
  );
}
