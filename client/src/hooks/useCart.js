import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "@/components/ui/use-toast";
import { sellingPrice } from "@/lib/format";
import { trackAddToCart } from "@/lib/pixel";
import { useAddToCartMutation, useGetCartQuery, useRemoveFromCartMutation, useSetCartQuantityMutation } from "@/services/api";
import { errorMessage } from "@/services/baseQuery";
import { addGuestItem, removeGuestItem, setGuestQuantity } from "@/store/guestSlice";
import { useAuth } from "./useAuth";

const EMPTY = [];
const fail = (error) => toast({ title: errorMessage(error), variant: "destructive" });

/** One cart for everyone: stored on the server when signed in, in this browser otherwise. */
export function useCart() {
  const { user } = useAuth();
  const userId = user?.id;
  const dispatch = useDispatch();
  const guestItems = useSelector((state) => state.guest.cart);
  const { data: cart } = useGetCartQuery(userId, { skip: !userId });
  const [addToCart] = useAddToCartMutation();
  const [setCartQuantity] = useSetCartQuantityMutation();
  const [removeFromCart] = useRemoveFromCartMutation();

  const items = userId ? cart?.items ?? EMPTY : guestItems;
  const subtotal = items.reduce((sum, item) => sum + sellingPrice(item) * item.quantity, 0);

  /** Resolves to true when the product is in the cart. */
  const add = useCallback(
    async (product, quantity = 1) => {
      const inCart = items.find((item) => item.productId === product._id)?.quantity || 0;
      if (Number.isFinite(product.totalStock) && inCart + quantity > product.totalStock) {
        toast({ title: `Only ${product.totalStock} in stock`, variant: "destructive" });
        return false;
      }
      if (userId) {
        try {
          await addToCart({ userId, productId: product._id, quantity }).unwrap();
        } catch (error) {
          fail(error);
          return false;
        }
      } else {
        const { _id: productId, title, price, salePrice, totalStock, images } = product;
        dispatch(addGuestItem({ productId, title, price, salePrice, totalStock, image: images?.[0], quantity }));
      }
      trackAddToCart(product, quantity);
      toast({ title: "Product added to cart" });
      return true;
    },
    [addToCart, dispatch, items, userId]
  );

  const setQuantity = useCallback(
    (item, quantity) => {
      if (quantity < 1) return;
      if (quantity > item.quantity && Number.isFinite(item.totalStock) && quantity > item.totalStock) {
        toast({ title: `Only ${item.totalStock} in stock`, variant: "destructive" });
        return;
      }
      const change = { productId: item.productId, quantity };
      if (userId) setCartQuantity({ userId, ...change }).unwrap().catch(fail);
      else dispatch(setGuestQuantity(change));
    },
    [dispatch, setCartQuantity, userId]
  );

  const remove = useCallback(
    (item) => {
      if (userId) removeFromCart({ userId, productId: item.productId }).unwrap().catch(fail);
      else dispatch(removeGuestItem(item.productId));
    },
    [dispatch, removeFromCart, userId]
  );

  return { items, subtotal, cartId: cart?._id, add, setQuantity, remove };
}
