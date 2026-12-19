const PLACEHOLDER = "/placeholder.svg";
/** The old Cloudinary account is closed, so its addresses still saved in the database lead nowhere. */
const isLost = (url) => typeof url === "string" && url.includes("res.cloudinary.com");
export const availableImages = (images) => (images || []).filter((url) => url && !isLost(url));

const WIDTHS = { thumb: 400, medium: 800, full: 1600 };

/**
 * Address of an image at the size it is shown. Uploaded images exist in three sizes that differ by
 * suffix (see server/src/storage/images.js).
 */
export function imageUrl(url, size = "full") {
  if (!url || typeof url !== "string" || isLost(url)) return PLACEHOLDER;
  const secure = url.replace(/^http:\/\/(?!localhost)/, "https://");
  if (/-full\.webp$/.test(secure)) return secure.replace(/-full\.webp$/, `-${size}.webp`);
  return secure;
}

export function imageSrcSet(url) {
  const sizes = Object.entries(WIDTHS).map(([size, width]) => [imageUrl(url, size), width]);
  return sizes[0][0] === sizes[2][0] ? undefined : sizes.map(([src, width]) => `${src} ${width}w`).join(", ");
}

export { PLACEHOLDER };
