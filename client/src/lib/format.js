export const taka = (value) => `৳${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
export function formatDate(value) {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? dateFormat.format(date) : "N/A";
}

export const shortId = (id = "") => String(id).slice(-8);
export const sellingPrice = (item) => (item?.salePrice > 0 ? item.salePrice : item?.price || 0);
export const discountPercent = (item) =>
  item?.salePrice > 0 && item.price > item.salePrice ? Math.round(((item.price - item.salePrice) / item.price) * 100) : 0;
export const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** Cash on delivery is stored as "COD" on new orders and "cash_on_delivery" on older ones. */
export const paymentLabel = (method) =>
  ["cod", "cash_on_delivery"].includes(String(method).toLowerCase()) ? "Cash on Delivery" : String(method || "N/A").replace(/_/g, " ");

const slugify = (title = "") => title.toLowerCase().replace(/ /g, "-").replace(/[^\w-]+/g, "");
export const productPath = (product) => `/product/${product.category || "unknown"}/${slugify(product.title)}-${product._id}`;
