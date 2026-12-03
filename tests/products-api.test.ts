import assert from "node:assert/strict";
import { test } from "node:test";
import { productsApi } from "../src/store/products-api";
import { makeStore } from "../src/store/store";
import { fetchAllProductPages } from "../src/features/products/fetch-all-pages";
import type { Product } from "../src/features/products/types";

const products: Product[] = Array.from({ length: 25 }, (_, index) => ({
  uuid: `product-${index}`, name: `Product ${index}`, priceOut: index + 1,
}));

function page(number: number, items = products) {
  return {
    content: items.slice(number * 12, (number + 1) * 12),
    totalElements: items.length, totalPages: Math.ceil(items.length / 12),
    number, last: (number + 1) * 12 >= items.length,
  };
}

test("RTK Query fetches every server page and shares one cached catalog", async () => {
  const originalFetch = globalThis.fetch;
  const requestedPages: number[] = [];
  const store = makeStore();
  globalThis.fetch = async (input) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    assert.equal(url.origin, "https://ishop.cheat.casa");
    assert.equal(url.pathname, "/api/v1/products");
    assert.equal(url.searchParams.get("size"), "100");
    const number = Number(url.searchParams.get("page"));
    requestedPages.push(number);
    return Response.json(page(number));
  };
  try {
    const first = store.dispatch(productsApi.endpoints.getProducts.initiate());
    const second = store.dispatch(productsApi.endpoints.getProducts.initiate());
    const [result, shared] = await Promise.all([first.unwrap(), second.unwrap()]);
    assert.deepEqual(result, products);
    assert.deepEqual(shared, products);
    await store.dispatch(productsApi.endpoints.getProducts.initiate()).unwrap();
    assert.deepEqual(requestedPages, [0, 1, 2]);
  } finally {
    store.dispatch(productsApi.util.resetApiState());
    globalThis.fetch = originalFetch;
  }
});

test("an unsuccessful later page rejects the complete query instead of showing partial products", async () => {
  const originalFetch = globalThis.fetch;
  const store = makeStore();
  globalThis.fetch = async (input) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    return url.searchParams.get("page") === "0" ? Response.json(page(0)) : Response.json({ message: "Unavailable" }, { status: 503 });
  };
  try {
    await assert.rejects(store.dispatch(productsApi.endpoints.getProducts.initiate()).unwrap(), (error: unknown) =>
      !!error && typeof error === "object" && "status" in error && error.status === 503);
    assert.equal(productsApi.endpoints.getProducts.select()(store.getState()).data, undefined);
  } finally {
    store.dispatch(productsApi.util.resetApiState());
    globalThis.fetch = originalFetch;
  }
});

test("an unsuccessful refresh preserves the previously cached complete catalog", async () => {
  const originalFetch = globalThis.fetch;
  const store = makeStore();
  let fail = false;
  globalThis.fetch = async (input) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    return fail ? Response.json({}, { status: 500 }) : Response.json(page(Number(url.searchParams.get("page"))));
  };
  try {
    await store.dispatch(productsApi.endpoints.getProducts.initiate()).unwrap();
    fail = true;
    await assert.rejects(store.dispatch(productsApi.endpoints.getProducts.initiate(undefined, { forceRefetch: true })).unwrap());
    assert.deepEqual(productsApi.endpoints.getProducts.select()(store.getState()).data, products);
  } finally {
    store.dispatch(productsApi.util.resetApiState());
    globalThis.fetch = originalFetch;
  }
});

test("an empty API catalog produces an empty table data array", async () => {
  assert.deepEqual(await fetchAllProductPages(async () => page(0, [])), []);
});

test("invalid response data and duplicate/missing products are reported", async () => {
  await assert.rejects(fetchAllProductPages(async () => ({ products: [] })), /unexpected product page/);
  await assert.rejects(fetchAllProductPages(async (number) => ({ ...page(number), content: page(0).content })), /missing/);
});

test("a changing catalog is reported so a partial result cannot be mistaken for a complete one", async () => {
  await assert.rejects(fetchAllProductPages(async (number) => ({ ...page(number), totalElements: number === 0 ? 25 : 26 })), /changed/);
});
