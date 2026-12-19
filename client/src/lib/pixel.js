/** Meta Pixel events. All amounts are in Bangladeshi Taka. */
import { sellingPrice } from "./format";

const CURRENCY = "BDT";
const send = (event, params) => window.fbq?.("track", event, params);
const productId = (item) => item.productId || item._id;

const productParams = (product) => ({
  content_name: product.title,
  content_ids: [productId(product)],
  content_type: "product",
  value: sellingPrice(product),
  currency: CURRENCY,
});
const cartParams = (items, value) => ({
  content_ids: items.map(productId),
  content_type: "product",
  value,
  currency: CURRENCY,
  num_items: items.length,
});

export const trackPageView = () => send("PageView");
export const trackViewContent = (product) => send("ViewContent", productParams(product));
export const trackAddToCart = (product, quantity = 1) =>
  send("AddToCart", { ...productParams(product), value: sellingPrice(product) * quantity, quantity });
export const trackAddToWishlist = (product) => send("AddToWishlist", productParams(product));
export const trackInitiateCheckout = (items, total) => items.length && send("InitiateCheckout", cartParams(items, total));
export const trackPurchase = (items, total) => send("Purchase", cartParams(items, total));
export const trackSearch = (query) => send("Search", { search_string: query });
export const trackCompleteRegistration = () => send("CompleteRegistration");
export const trackLogin = (method) => window.fbq?.("trackCustom", "Login", { method });
