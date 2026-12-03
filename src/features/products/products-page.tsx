"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Braces, Boxes, CheckCircle2, Layers3, Package, RefreshCw, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetProductsQuery } from "@/store/products-api";
import { createProductColumns } from "./columns";
import { DataTable } from "./data-table";
import { ProductDetails } from "./product-details";
import { isInStock, type Product } from "./types";

function getErrorMessage(error: unknown) {
  if (error && typeof error === "object" && "status" in error) {
    if (error.status === "FETCH_ERROR") return "Could not reach the product API. Check your internet connection and try again.";
    if (error.status === "TIMEOUT_ERROR") return "The product API took too long to respond. Please try again.";
    if (error.status === "CUSTOM_ERROR" && "error" in error) return String(error.error);
    if (typeof error.status === "number") return `The product API returned HTTP ${error.status}. Please try again shortly.`;
  }
  return "The products could not be loaded. Please try again.";
}

export function ProductsPage() {
  const { data, isLoading, isFetching, isError, error, refetch, fulfilledTimeStamp } = useGetProductsQuery();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const columns = useMemo(() => createProductColumns(setSelectedProduct), []);
  const summary = useMemo(() => data ? [
    { label: "Total products", value: data.length, note: "Across the entire catalog", icon: Package },
    { label: "In stock", value: data.filter(isInStock).length, note: "Available to order", icon: Boxes },
    { label: "Categories", value: new Set(data.map((p) => p.category?.name || "Uncategorized")).size, note: "Product groups in the catalog", icon: Layers3 },
  ] : null, [data]);

  return <div className="min-h-screen">
    <header className="border-b bg-white">
      <div className="mx-auto flex h-19 max-w-7xl items-center justify-between px-5 sm:px-8">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-white"><ShoppingBag aria-hidden="true" className="size-5" /></span>
          <span className="text-2xl font-bold tracking-tight">iShop<span className="text-primary">.</span></span>
          <span className="mx-3 hidden h-6 border-l sm:block" />
          <span className="hidden text-sm font-medium text-muted-foreground sm:block">Product catalog</span>
        </div>
        <span className="rounded-full border bg-slate-50 px-3 py-1.5 text-sm text-slate-600">Frontend classwork</span>
      </div>
    </header>

    <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="mb-2 text-sm font-medium text-muted-foreground">Catalog / Products</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Products</h1>
          <p className="mt-3 text-base text-muted-foreground">Your entire catalog, in one place. Find the details that matter.</p>
        </div>
        <Button variant="outline" className="h-10 gap-2 bg-white px-4" disabled={isFetching} onClick={() => refetch()}>
          <RefreshCw className={isFetching ? "size-4 animate-spin" : "size-4"} />{isFetching ? "Loading…" : "Refresh products"}
        </Button>
      </div>

      <div className="mb-7 grid gap-4 sm:grid-cols-3">
        {summary ? summary.map(({ label, value, note, icon: Icon }) => <div key={label} className="flex items-start justify-between rounded-xl border bg-white p-5 sm:p-6">
          <div><p className="text-sm font-medium text-muted-foreground">{label}</p><p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{value.toLocaleString()}</p><p className="mt-2 text-sm text-muted-foreground">{note}</p></div>
          <span className="rounded-lg bg-emerald-50 p-2.5 text-primary"><Icon className="size-5" /></span>
        </div>) : [1, 2, 3].map((n) => <div key={n} className="rounded-xl border bg-white p-6" aria-hidden="true"><Skeleton className="h-4 w-28" /><Skeleton className="mt-4 h-8 w-16" /><Skeleton className="mt-3 h-4 w-40" /></div>)}
      </div>

      {isError && <div role="alert" className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-red-800">
        <AlertCircle className="size-5 shrink-0" /><div className="min-w-40 flex-1"><p className="font-semibold">{data ? "Could not refresh products" : "Could not load products"}</p><p className="mt-1 text-sm">{getErrorMessage(error)}{data ? " Your previously loaded catalog is still shown below." : ""}</p></div>
        <Button variant="outline" className="bg-white text-red-800" onClick={() => refetch()} disabled={isFetching}>Try again</Button>
      </div>}

      {isLoading ? <section role="status" aria-label="Loading all products" className="overflow-hidden rounded-xl border bg-white">
        <div className="border-b px-6 py-6"><p className="font-semibold">Loading your catalog</p><p className="mt-2 text-sm text-muted-foreground">Fetching all product pages from iShop…</p></div>
        <div className="space-y-6 px-6 py-6" aria-hidden="true">{[1, 2, 3, 4, 5].map((n) => <div key={n} className="flex items-center gap-4"><Skeleton className="size-12 shrink-0 rounded-lg" /><Skeleton className="h-5 w-1/3" /><Skeleton className="ml-auto h-5 w-1/6" /></div>)}</div>
      </section> : data ? <div aria-busy={isFetching}><DataTable columns={columns} data={data} /></div> : null}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <div className="flex items-center gap-2" role="status" aria-live="polite">
          {isFetching ? <><RefreshCw className="size-3.5 animate-spin" />{data ? "Refreshing the complete catalog…" : "Connecting to iShop…"}</> : data && !isError ? <><CheckCircle2 className="size-4 text-primary" />Catalog loaded{fulfilledTimeStamp && <span className="hidden sm:inline">· Updated {new Date(fulfilledTimeStamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>}</> : <span>Use Refresh products to try again.</span>}
        </div>
        <a href="https://ishop.cheat.casa/api/v1/products" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-primary"><Braces aria-hidden="true" className="size-3.5" />View API source</a>
      </div>
    </main>

    <footer className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-5 pb-8 text-sm text-muted-foreground sm:px-8">
      <span>iShop product catalog</span><span>RTK Query <span className="mx-1">·</span> shadcn/ui Data Table</span>
    </footer>
    <ProductDetails product={selectedProduct} onClose={() => setSelectedProduct(null)} />
  </div>;
}
