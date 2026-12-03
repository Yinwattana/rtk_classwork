"use client";

import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ProductImage } from "./product-image";
import { formatPrice, isInStock, type Product } from "./types";

export function ProductDetails({ product, onClose }: { product: Product | null; onClose: () => void }) {
  return <Dialog open={!!product} onOpenChange={(open) => { if (!open) onClose(); }}>
    <DialogContent className="max-h-[90dvh] overflow-y-auto p-6 sm:max-w-2xl">
      {product && <>
        <DialogHeader className="pr-7">
          <p className="text-xs font-semibold tracking-widest text-primary uppercase">Product details</p>
          <DialogTitle className="text-xl leading-snug font-semibold">{product.name}</DialogTitle>
          <DialogDescription>{product.description || "No description is available for this product."}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 sm:grid-cols-[180px_1fr]">
          <ProductImage src={product.thumbnail} name={product.name} className="h-44 w-full bg-slate-50 p-5" />
          <div>
            <p className="mb-3 text-3xl font-semibold tracking-tight">{formatPrice(product.priceOut)}</p>
            <Badge variant="secondary" className={isInStock(product) ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}>
              {product.availability === false ? "Unavailable" : isInStock(product) ? "In stock" : "Out of stock"}
            </Badge>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              {[
                ["Category", product.category?.name || "Uncategorized"],
                ["Brand", product.brand?.name || "—"],
                ["Stock quantity", `${product.stockQuantity ?? 0} units`],
                ["Discount", `${product.discount ?? 0}%`],
              ].map(([label, value]) => <div key={label}><dt className="text-muted-foreground">{label}</dt><dd className="mt-1 font-medium break-words">{value}</dd></div>)}
            </dl>
          </div>
        </div>
        {product.computerSpec && Object.keys(product.computerSpec).length > 0 && <div className="rounded-lg border">
          <h3 className="border-b bg-slate-50 px-4 py-3 font-semibold">Specifications</h3>
          <dl className="divide-y">
            {Object.entries(product.computerSpec).map(([key, value]) => <div key={key} className="grid grid-cols-[100px_1fr] gap-4 px-4 py-2.5 text-sm">
              <dt className="text-muted-foreground capitalize">{key.replace(/([A-Z])/g, " $1")}</dt><dd className="break-words">{value || "—"}</dd>
            </div>)}
          </dl>
        </div>}
        <dl className="space-y-3 border-t pt-4 text-sm">
          <div><dt className="text-muted-foreground">Warranty</dt><dd className="mt-1">{product.warranty || "Not specified"}</dd></div>
          <div><dt className="text-muted-foreground">Product ID</dt><dd className="mt-1 font-mono text-xs break-all">{product.uuid}</dd></div>
        </dl>
      </>}
    </DialogContent>
  </Dialog>;
}
