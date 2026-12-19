import { useCallback } from "react";
import { useDispatch, useStore } from "react-redux";
import { api, useGetSessionQuery, useLogoutMutation } from "@/services/api";
import { clearGuestCart, clearGuestWishlist } from "@/store/guestSlice";

export function useAuth() {
  const { data: user = null, isLoading, isUninitialized } = useGetSessionQuery();
  return { user, isAuthenticated: Boolean(user), isLoading: isLoading || isUninitialized };
}

/** Stores the signed-in user and moves whatever they collected as a guest into their account. */
export function useCompleteSignIn() {
  const dispatch = useDispatch();
  const store = useStore();

  return useCallback(
    async (user) => {
      const { cart, wishlist } = store.getState().guest;
      const userId = user.id;
      const run = (action) => dispatch(action).unwrap();

      for (const { productId, quantity } of cart) {
        // One after another, so two requests never create the same cart. A deleted product is skipped.
        await run(api.endpoints.addToCart.initiate({ userId, productId, quantity })).catch(() => {});
      }
      if (cart.length) dispatch(clearGuestCart());

      if (wishlist.length) {
        const saved = await run(api.endpoints.getWishlist.initiate(userId, { forceRefetch: true, subscribe: false })).catch(() => []);
        const missing = wishlist.filter((id) => !saved.some((product) => product._id === id));
        for (const _id of missing) {
          await run(api.endpoints.toggleWishlist.initiate({ userId, product: { _id } })).catch(() => {});
        }
        dispatch(clearGuestWishlist());
        dispatch(api.util.invalidateTags(["Wishlist"]));
      }
      await dispatch(api.util.upsertQueryData("getSession", undefined, user));
    },
    [dispatch, store]
  );
}

export function useSignOut() {
  const dispatch = useDispatch();
  const [logout, { isLoading }] = useLogoutMutation();
  const signOut = useCallback(async () => {
    await logout().unwrap();
    dispatch(api.util.resetApiState()); // removes every private record from memory
  }, [dispatch, logout]);
  return [signOut, isLoading];
}
