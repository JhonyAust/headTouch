import { createSlice } from "@reduxjs/toolkit";

/** Cart and wishlist of visitors who are not signed in, kept in this browser. */
const CART_KEY = "cart";
const WISHLIST_KEY = "wishlist";

function read(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value.filter(Boolean) : [];
  } catch {
    return [];
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage is optional */
  }
}

const guestSlice = createSlice({
  name: "guest",
  initialState: { cart: read(CART_KEY), wishlist: read(WISHLIST_KEY) },
  reducers: {
    addGuestItem(state, { payload }) {
      const existing = state.cart.find((item) => item.productId === payload.productId);
      if (existing) Object.assign(existing, payload, { quantity: existing.quantity + payload.quantity });
      else state.cart.push(payload);
      write(CART_KEY, state.cart);
    },
    setGuestQuantity(state, { payload: { productId, quantity } }) {
      const item = state.cart.find((entry) => entry.productId === productId);
      if (item) item.quantity = quantity;
      write(CART_KEY, state.cart);
    },
    removeGuestItem(state, { payload: productId }) {
      state.cart = state.cart.filter((item) => item.productId !== productId);
      write(CART_KEY, state.cart);
    },
    /** Applies the current prices sent by the server when they differ from the saved ones. */
    repriceGuestCart(state, { payload: items }) {
      for (const fresh of items) {
        const item = state.cart.find((entry) => entry.productId === fresh.productId);
        if (item) Object.assign(item, fresh);
      }
      write(CART_KEY, state.cart);
    },
    clearGuestCart(state) {
      state.cart = [];
      write(CART_KEY, []);
    },
    toggleGuestWish(state, { payload: productId }) {
      const index = state.wishlist.indexOf(productId);
      if (index === -1) state.wishlist.push(productId);
      else state.wishlist.splice(index, 1);
      write(WISHLIST_KEY, state.wishlist);
    },
    clearGuestWishlist(state) {
      state.wishlist = [];
      write(WISHLIST_KEY, []);
    },
  },
});

export const {
  addGuestItem, setGuestQuantity, removeGuestItem, repriceGuestCart, clearGuestCart, toggleGuestWish, clearGuestWishlist,
} = guestSlice.actions;
export default guestSlice.reducer;
