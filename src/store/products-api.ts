import { createApi, fetchBaseQuery, type FetchBaseQueryError } from "@reduxjs/toolkit/query/react";
import { fetchAllProductPages } from "@/features/products/fetch-all-pages";
import type { Product } from "@/features/products/types";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://ishop.cheat.casa/api/v1/"
).replace(/\/?$/, "/");

export const productsApi = createApi({
  reducerPath: "productsApi",
  baseQuery: fetchBaseQuery({ baseUrl: API_BASE_URL, timeout: 30_000 }),
  keepUnusedDataFor: 60,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getProducts: builder.query<Product[], void>({
      // The endpoint is paginated; one GET only returns the first 12 products.
      // queryFn keeps every request inside RTK Query's fetchBaseQuery pipeline.
      async queryFn(_argument, _queryApi, _extraOptions, baseQuery) {
        let requestError: FetchBaseQueryError | undefined;
        try {
          const data = await fetchAllProductPages(async (page) => {
            const result = await baseQuery({
              url: "products",
              params: { page, size: 100 },
            });
            if (result.error) {
              requestError = result.error;
              throw new Error("Unable to load a product page.");
            }
            return result.data;
          });
          return { data };
        } catch (error) {
          return {
            error: requestError ?? {
              status: "CUSTOM_ERROR",
              error: error instanceof Error ? error.message : "Unable to load products.",
            },
          };
        }
      },
    }),
  }),
});

export const { useGetProductsQuery } = productsApi;
