import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQuery } from "./baseQuery";
import { save } from "@/lib/persist";

const data = (response) => response.data;
const post = (url, body) => ({ url, method: "POST", body });

/** Saves a successful answer so the next visit can show it immediately. */
const remember = (key) => async (_arg, { queryFulfilled }) => {
  try {
    save(key, (await queryFulfilled).data);
  } catch {
    /* the error is shown by the component */
  }
};

/** Changes the cached cart at once, then replaces it with the server's version (or undoes it). */
const optimisticCart = (recipe) => async ({ userId, ...change }, { dispatch, queryFulfilled }) => {
  const patch = recipe && dispatch(api.util.updateQueryData("getCart", userId, (cart) => recipe(cart, change)));
  try {
    const { data: cart } = await queryFulfilled;
    dispatch(api.util.upsertQueryData("getCart", userId, cart));
  } catch {
    patch?.undo();
  }
};

export const api = createApi({
  reducerPath: "api",
  baseQuery,
  tagTypes: ["Session", "Product", "Banner", "Review", "Cart", "Wishlist", "Address", "Order", "AdminProduct", "AdminOrder", "AdminUser", "Coupon", "Settings"],
  endpoints: (build) => ({
    /* Session */
    getSession: build.query({
      async queryFn(_arg, _api, _extra, query) {
        const result = await query("/api/auth/check-auth");
        return { data: result.data?.user || null }; // signed out is a normal state, not an error
      },
      keepUnusedDataFor: 86_400,
    }),
    register: build.mutation({ query: (body) => post("/api/auth/register", body) }),
    login: build.mutation({ query: (body) => post("/api/auth/login", body) }),
    googleLogin: build.mutation({ query: (idToken) => post("/api/auth/google-login", { idToken }) }),
    logout: build.mutation({ query: () => post("/api/auth/logout", {}) }),
    forgotPassword: build.mutation({ query: (email) => post("/api/auth/forgot-password", { email }) }),
    verifyResetToken: build.query({ query: (token) => `/api/auth/verify-reset-token/${token}`, keepUnusedDataFor: 0 }),
    resetPassword: build.mutation({
      query: ({ token, newPassword }) => post(`/api/auth/reset-password/${token}`, { newPassword }),
    }),

    /* Catalogue (public, cached at the edge) */
    getProducts: build.query({
      query: () => ({ public: true, url: "/api/shop/products/get?sortBy=newest" }),
      transformResponse: data,
      onQueryStarted: remember("products"),
      providesTags: ["Product"],
      keepUnusedDataFor: 1800,
    }),
    getProduct: build.query({
      query: (id) => ({ public: true, url: `/api/shop/products/get/${id}` }),
      transformResponse: data,
      providesTags: ["Product"],
      keepUnusedDataFor: 600,
    }),
    searchProducts: build.query({
      query: (keyword) => ({ public: true, url: `/api/shop/search/${encodeURIComponent(keyword)}` }),
      transformResponse: data,
      providesTags: ["Product"],
    }),
    getBanners: build.query({
      query: () => ({ public: true, url: "/api/common/feature/get" }),
      transformResponse: data,
      onQueryStarted: remember("banners"),
      providesTags: ["Banner"],
      keepUnusedDataFor: 1800,
    }),
    getStoreSettings: build.query({
      query: () => ({ public: true, url: "/api/common/settings" }),
      transformResponse: data,
      onQueryStarted: remember("settings"),
      providesTags: ["Settings"],
      keepUnusedDataFor: 1800,
    }),
    getReviews: build.query({
      query: (productId) => ({ public: true, url: `/api/shop/review/${productId}` }),
      transformResponse: data,
    }),
    addReview: build.mutation({
      query: (body) => post("/api/shop/review/add", body),
      // The edge copy may be up to 30 seconds old, so the new review is added here directly.
      async onQueryStarted({ productId }, { dispatch, queryFulfilled }) {
        try {
          const { data: response } = await queryFulfilled;
          dispatch(api.util.updateQueryData("getReviews", productId, (reviews) => [...reviews, response.data]));
        } catch {
          /* the error is shown by the form */
        }
      },
    }),
    validateCoupon: build.mutation({ query: (code) => post("/api/coupons/validate", { code }) }),

    /* Customer */
    getCart: build.query({ query: (userId) => `/api/shop/cart/get/${userId}`, transformResponse: data, providesTags: ["Cart"] }),
    addToCart: build.mutation({
      query: (body) => post("/api/shop/cart/add", body),
      transformResponse: data,
      onQueryStarted: optimisticCart(null),
    }),
    setCartQuantity: build.mutation({
      query: (body) => ({ url: "/api/shop/cart/update-cart", method: "PUT", body }),
      transformResponse: data,
      onQueryStarted: optimisticCart((cart, { productId, quantity }) => {
        const item = cart.items.find((entry) => entry.productId === productId);
        if (item) item.quantity = quantity;
      }),
    }),
    removeFromCart: build.mutation({
      query: ({ userId, productId }) => ({ url: `/api/shop/cart/${userId}/${productId}`, method: "DELETE" }),
      transformResponse: data,
      onQueryStarted: optimisticCart((cart, { productId }) => {
        cart.items = cart.items.filter((entry) => entry.productId !== productId);
      }),
    }),
    getWishlist: build.query({
      query: (userId) => `/api/wishlist/${userId}`,
      transformResponse: (response) => response.products || [],
      providesTags: ["Wishlist"],
    }),
    toggleWishlist: build.mutation({
      query: ({ userId, product }) => post("/api/wishlist/toggle", { userId, productId: product._id }),
      async onQueryStarted({ userId, product }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          api.util.updateQueryData("getWishlist", userId, (products) =>
            products.some((entry) => entry._id === product._id)
              ? products.filter((entry) => entry._id !== product._id)
              : [...products, product]
          )
        );
        queryFulfilled.catch(patch.undo);
      },
    }),
    getAddresses: build.query({ query: (userId) => `/api/shop/address/get/${userId}`, transformResponse: data, providesTags: ["Address"] }),
    saveAddress: build.mutation({
      query: ({ userId, addressId, ...form }) =>
        addressId
          ? { url: `/api/shop/address/update/${userId}/${addressId}`, method: "PUT", body: form }
          : post("/api/shop/address/add", { userId, ...form }),
      invalidatesTags: ["Address"],
    }),
    deleteAddress: build.mutation({
      query: ({ userId, addressId }) => ({ url: `/api/shop/address/delete/${userId}/${addressId}`, method: "DELETE" }),
      invalidatesTags: ["Address"],
    }),
    createOrder: build.mutation({
      query: (body) => post("/api/shop/order/create", body),
      transformResponse: data,
      invalidatesTags: (order) => (order ? ["Cart", "Order"] : ["Cart"]),
    }),
    getMyOrders: build.query({ query: (userId) => `/api/shop/order/list/${userId}`, transformResponse: data, providesTags: ["Order"] }),
  }),
});

export const {
  useGetSessionQuery, useGetStoreSettingsQuery, useRegisterMutation, useLoginMutation, useGoogleLoginMutation, useLogoutMutation,
  useForgotPasswordMutation, useVerifyResetTokenQuery, useResetPasswordMutation,
  useGetProductsQuery, useGetProductQuery, useSearchProductsQuery, useGetBannersQuery, useGetReviewsQuery,
  useAddReviewMutation, useValidateCouponMutation, useGetCartQuery, useAddToCartMutation,
  useSetCartQuantityMutation, useRemoveFromCartMutation, useGetWishlistQuery, useToggleWishlistMutation,
  useGetAddressesQuery, useSaveAddressMutation, useDeleteAddressMutation, useCreateOrderMutation, useGetMyOrdersQuery,
} = api;
