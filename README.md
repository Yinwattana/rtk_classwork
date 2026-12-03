# Classwork: RTK Query with Data Table

A complete Next.js + TypeScript implementation of the assignment in the screenshot.

## Run locally

Use Node.js 22 or 24 LTS (Node.js 24 is recommended).

1. Extract the ZIP and open the `rtk-query-products` folder in VS Code.
2. Open a terminal in that folder, where `package.json` is located.
3. Run:

```bash
npm install
npm run dev
```

4. Visit **http://localhost:3000**. An internet connection is needed for the API and product images.

No account, API key, or environment file is required. See [README_KH.md](./README_KH.md) for Khmer instructions and explanations.

## Assignment requirements

- Fetch products with **Redux Toolkit Query**, using `createApi`, `fetchBaseQuery`, and the generated `useGetProductsQuery` hook.
- Use the supplied endpoint: **https://ishop.cheat.casa/api/v1/products**.
- Display the complete catalog with **shadcn/ui Table + TanStack Table**, following the supplied Data Table guide.
- Configure the API reducer and middleware in a Redux store and wrap the application in React Redux's `Provider`.

The API returns a Spring-style paginated response, with `content`, `number`, `totalPages`, and `totalElements`. Its default response contains only 12 products. The query requests pages with `size=100`, reads the returned metadata, and fetches every remaining page before exposing the complete catalog to the UI. Table pagination is separate and happens locally, after loading the complete dataset. Incomplete responses produce an error instead of silently displaying partial results.

## Table features

- Product thumbnails with a fallback for missing or broken images.
- Search by product name, category, and brand.
- Category filtering.
- Sortable product, price, stock, and discount columns.
- Pagination, first/last page buttons, and selectable rows per page.
- Column visibility controls and row selection.
- A product details dialog with description, specifications, warranty, and ID.
- Loading skeletons, empty results, retry, and manual refresh.
- Cached products remain visible if a later refresh fails.
- Responsive layout, horizontal table scrolling, and keyboard-accessible controls.

Prices display the API's `priceOut` value in USD. Discounts display the returned `discount` value; the app does not invent a discounted-price calculation. Names and other catalog values come directly from the API, including any test values the backend contains.

## Important files

| File | Purpose |
| --- | --- |
| `src/store/products-api.ts` | RTK Query API definition and generated hook |
| `src/store/store.ts` | Redux store, API reducer, and middleware |
| `src/app/providers.tsx` | Store provider and reconnect listeners |
| `src/features/products/fetch-all-pages.ts` | Fetch and validate the complete paginated catalog |
| `src/features/products/types.ts` | API types and display helpers |
| `src/features/products/products-page.tsx` | Query hook, loading/error states, and page layout |
| `src/features/products/data-table-features.ts` | TanStack Table v9 feature registration |
| `src/features/products/columns.tsx` | Product column definitions |
| `src/features/products/data-table.tsx` | shadcn/ui Data Table and its controls |
| `src/components/ui/` | Local shadcn/ui components using Base UI primitives |
| `tests/products-api.test.ts` | Pagination, caching, and error-path tests |

## Verify and build

```bash
npm run typecheck
npm test
npm run build
npm start
```

`npm start` serves the production build at http://localhost:3000. Stop the development server first if it is using that port.

The project uses TanStack Table **v9**, matching the current supplied guide (`tableFeatures`, `createColumnHelper`, and `useTable`). It uses Next.js **16**, React **19**, Tailwind CSS **4**, Redux Toolkit, React Redux, and shadcn/ui Base UI components. `package-lock.json` is included; `npm ci` can be used for a reproducible installation.

The ZIP contains source and configuration. Install dependencies after extraction; generated build output and `node_modules` are excluded.

## Optional API configuration

The teacher's API is already configured as the default. To intentionally use another compatible server, copy `.env.example` to `.env.local`, change `NEXT_PUBLIC_API_BASE_URL`, and restart the development server. That server must allow requests from your browser origin and return the same paginated response format.

## References

- Assignment API: https://ishop.cheat.casa/api/v1/products
- Supplied table guide: https://ui.shadcn.com/docs/components/base/data-table
- RTK Query documentation: https://redux.js.org/toolkit/rtk-query/overview

UI components are adapted from the official shadcn/ui Base Nova registry with local import paths and Lucide icons. See `THIRD_PARTY_NOTICES.md`.
