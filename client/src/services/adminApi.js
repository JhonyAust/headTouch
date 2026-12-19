import { api } from "./api";

const data = (response) => response.data;
const send = (method, url, body) => ({ url, method, body });

/** Admin endpoints live in their own file so shoppers never download them. */
export const adminApi = api.injectEndpoints({
  endpoints: (build) => ({
    getAdminProducts: build.query({ query: () => "/api/admin/products/get", transformResponse: data, providesTags: ["AdminProduct"], keepUnusedDataFor: 600 }),
    saveProduct: build.mutation({
      query: ({ id, ...form }) => (id ? send("PUT", `/api/admin/products/edit/${id}`, form) : send("POST", "/api/admin/products/add", form)),
      invalidatesTags: (result) => (result ? ["AdminProduct", "Product"] : []),
    }),
    deleteProduct: build.mutation({
      query: (id) => send("DELETE", `/api/admin/products/delete/${id}`),
      invalidatesTags: ["AdminProduct", "Product"],
    }),
    uploadImage: build.mutation({
      // Pass a file, or { file, kind: "banner" } for a homepage banner (kept sharper).
      query: (input) => {
        const { file, kind } = input instanceof Blob ? { file: input } : input;
        const form = new FormData();
        form.append("my_file", file);
        return send("POST", `/api/admin/products/upload-image${kind ? `?kind=${kind}` : ""}`, form);
      },
      transformResponse: (response) => response.result.secure_url,
    }),

    getAdminOrders: build.query({ query: () => "/api/admin/orders/get", transformResponse: data, providesTags: ["AdminOrder"], keepUnusedDataFor: 600 }),
    getAdminOrder: build.query({ query: (id) => `/api/admin/orders/details/${id}`, transformResponse: data, providesTags: ["AdminOrder"] }),
    updateOrderStatus: build.mutation({
      query: ({ id, orderStatus }) => send("PUT", `/api/admin/orders/update/${id}`, { orderStatus }),
      invalidatesTags: (result) => (result ? ["AdminOrder"] : []),
    }),

    getAdminSettings: build.query({ query: () => "/api/admin/settings", transformResponse: data, providesTags: ["Settings"] }),
    saveMaintenance: build.mutation({
      query: (body) => send("PUT", "/api/admin/settings/maintenance", body),
      invalidatesTags: (result) => (result ? ["Settings"] : []),
    }),

    getUsers: build.query({ query: () => "/api/admin/users", transformResponse: data, providesTags: ["AdminUser"], keepUnusedDataFor: 600 }),

    getCoupons: build.query({ query: () => "/api/coupons/all", transformResponse: data, providesTags: ["Coupon"], keepUnusedDataFor: 600 }),
    saveCoupon: build.mutation({
      query: ({ id, ...form }) => (id ? send("PUT", `/api/coupons/update/${id}`, form) : send("POST", "/api/coupons/create", form)),
      invalidatesTags: (result) => (result ? ["Coupon"] : []),
    }),
    deleteCoupon: build.mutation({ query: (id) => send("DELETE", `/api/coupons/delete/${id}`), invalidatesTags: ["Coupon"] }),

    // Read directly from the API, so a banner added a moment ago is always in the list.
    getAdminBanners: build.query({ query: () => `/api/common/feature/get?fresh=${Date.now()}`, transformResponse: data, providesTags: ["Banner"] }),
    addBanner: build.mutation({ query: (image) => send("POST", "/api/common/feature/add", { image }), invalidatesTags: ["Banner"] }),
    setBannerPhoneImage: build.mutation({
      query: ({ id, mobileImage }) => send("PUT", `/api/common/feature/edit/${id}`, { mobileImage }),
      invalidatesTags: ["Banner"],
    }),
    deleteBanner: build.mutation({ query: (id) => send("DELETE", `/api/common/feature/delete/${id}`), invalidatesTags: ["Banner"] }),
  }),
});

export const {
  useGetAdminProductsQuery, useSaveProductMutation, useDeleteProductMutation, useUploadImageMutation,
  useGetAdminOrdersQuery, useGetAdminOrderQuery, useUpdateOrderStatusMutation, useGetUsersQuery,
  useGetCouponsQuery, useSaveCouponMutation, useDeleteCouponMutation,
  useGetAdminBannersQuery, useAddBannerMutation, useDeleteBannerMutation, useSetBannerPhoneImageMutation, useGetAdminSettingsQuery, useSaveMaintenanceMutation,
} = adminApi;
