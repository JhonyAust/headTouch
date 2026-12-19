import { useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "@/components/ui/use-toast";
import { trackAddToWishlist } from "@/lib/pixel";
import { useGetWishlistQuery, useToggleWishlistMutation } from "@/services/api";
import { errorMessage } from "@/services/baseQuery";
import { toggleGuestWish } from "@/store/guestSlice";
import { useAuth } from "./useAuth";

export function useWishlist() {
  const { user } = useAuth();
  const userId = user?.id;
  const dispatch = useDispatch();
  const guestIds = useSelector((state) => state.guest.wishlist);
  const { data: saved } = useGetWishlistQuery(userId, { skip: !userId });
  const [toggleWishlist] = useToggleWishlistMutation();

  const ids = useMemo(
    () => new Set(userId ? (saved || []).filter(Boolean).map((product) => product._id) : guestIds),
    [guestIds, saved, userId]
  );

  const toggle = useCallback(
    async (product) => {
      const removing = ids.has(product._id);
      try {
        if (userId) await toggleWishlist({ userId, product }).unwrap();
        else dispatch(toggleGuestWish(product._id));
      } catch (error) {
        toast({ title: errorMessage(error), variant: "destructive" });
        return;
      }
      if (!removing) trackAddToWishlist(product);
      toast({ title: removing ? "Removed from Wishlist" : "Added to Wishlist" });
    },
    [dispatch, ids, toggleWishlist, userId]
  );

  return { ids, count: ids.size, has: (id) => ids.has(id), toggle };
}
