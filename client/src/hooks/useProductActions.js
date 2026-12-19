import { useCallback, useEffect, useRef } from "react";
import { useCart } from "./useCart";
import { useWishlist } from "./useWishlist";

/** Props for product tiles. The handlers keep the same identity, so only changed tiles redraw. */
export function useProductActions() {
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const latest = useRef({ add, toggle });
  useEffect(() => {
    latest.current = { add, toggle };
  });
  const onAddToCart = useCallback((product) => latest.current.add(product), []);
  const onToggleWish = useCallback((product) => latest.current.toggle(product), []);
  return (product) => ({ product, isWishlisted: has(product._id), onAddToCart, onToggleWish });
}
