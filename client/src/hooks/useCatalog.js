import { useMemo } from "react";
import { readSaved } from "@/lib/persist";
import { useGetBannersQuery, useGetProductQuery, useGetProductsQuery } from "@/services/api";

const EMPTY = [];
const REVALIDATE_AFTER = 60; // seconds

const byTitle = (a, b) => (a.title < b.title ? -1 : a.title > b.title ? 1 : 0);
const SORTS = {
  "price-lowtohigh": (a, b) => a.price - b.price,
  "price-hightolow": (a, b) => b.price - a.price,
  "title-atoz": byTitle,
  "title-ztoa": (a, b) => byTitle(b, a),
};

/** All products, newest first. Shows the copy saved on the last visit until the new one arrives. */
export function useProducts() {
  const query = useGetProductsQuery(undefined, { refetchOnMountOrArgChange: REVALIDATE_AFTER });
  const products = query.data ?? readSaved("products") ?? EMPTY;
  return {
    products,
    isLoading: query.isLoading && !products.length,
    isError: query.isError && !products.length,
    refetch: query.refetch,
  };
}

/** Filtering and sorting happen in the browser, so changing them is instant. */
export function useFilteredProducts({ category, sort }) {
  const { products, ...state } = useProducts();
  const filtered = useMemo(() => {
    const matching = category?.length ? products.filter((product) => category.includes(product.category)) : products;
    return SORTS[sort] ? [...matching].sort(SORTS[sort]) : matching;
  }, [products, category, sort]);
  return { products: filtered, ...state };
}

/** The product from the list is shown straight away; its description follows from the server. */
export function useProduct(id) {
  const { products } = useProducts();
  const query = useGetProductQuery(id, { skip: !id, refetchOnMountOrArgChange: REVALIDATE_AFTER });
  const details = query.currentData;
  return {
    product: details ?? products.find((product) => product._id === id) ?? null,
    isComplete: Boolean(details),
    isMissing: query.isError,
    related: products,
  };
}

export function useBanners() {
  const { data } = useGetBannersQuery(undefined, { refetchOnMountOrArgChange: REVALIDATE_AFTER });
  return data ?? readSaved("banners") ?? EMPTY;
}
