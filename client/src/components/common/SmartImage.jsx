import { useState } from "react";
import { cn } from "@/lib/utils";
import { PLACEHOLDER, imageSrcSet, imageUrl } from "@/lib/image";

/**
 * Loads the size that fits the space, only when it is near the screen, and shows a neutral
 * placeholder instead of a broken image. `sizes` is the displayed width, as in the <img> attribute.
 */
export default function SmartImage({ src, alt = "", size = "medium", sizes, eager = false, className, ...props }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const failed = !src || failedSrc === src;
  return (
    <img
      src={failed ? PLACEHOLDER : imageUrl(src, size)}
      srcSet={failed || !sizes ? undefined : imageSrcSet(src)}
      sizes={failed ? undefined : sizes}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailedSrc(src)}
      className={cn(className)}
      {...props}
    />
  );
}
