"use client";

import { createColumnHelper, type Column } from "@tanstack/react-table";
import { ChevronsUpDown, ChevronDown, ChevronUp, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { DataTableFeatures } from "./data-table-features";
import { ProductImage } from "./product-image";
import { formatPrice, isInStock, type Product } from "./types";

const helper = createColumnHelper<DataTableFeatures, Product>();

function SortHeader<TValue>({ column, label }: {
  column: Column<DataTableFeatures, Product, TValue>; label: string;
}) {
  const sorted = column.getIsSorted();
  const Icon = sorted === "asc" ? ChevronUp : sorted === "desc" ? ChevronDown : ChevronsUpDown;
  return <Button variant="ghost" className="-ml-2 gap-2 px-2 text-sm text-muted-foreground"
    onClick={() => column.toggleSorting(sorted === "asc")} aria-label={`Sort by ${label.toLowerCase()}`}>
    {label}<Icon className="size-3.5" />
  </Button>;
}

export const columnLabels: Record<string, string> = {
  name: "Product", category: "Category", brand: "Brand", priceOut: "Price",
  stockQuantity: "Stock", discount: "Discount",
};

export function createProductColumns(onView: (product: Product) => void) {
  return helper.columns([
    helper.display({
      id: "select",
      header: ({ table }) => <Checkbox aria-label="Select all products on this page"
        checked={table.getIsAllPageRowsSelected()}
        indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
        onCheckedChange={(checked) => table.toggleAllPageRowsSelected(!!checked)} />,
      cell: ({ row }) => <Checkbox aria-label={`Select ${row.original.name}`}
        checked={row.getIsSelected()} onCheckedChange={(checked) => row.toggleSelected(!!checked)} />,
      enableSorting: false, enableHiding: false,
    }),
    helper.accessor("name", {
      header: ({ column }) => <SortHeader column={column} label="Product" />,
      sortFn: "alphanumeric", enableHiding: false,
      cell: ({ row }) => <div className="flex min-w-60 items-center gap-3 py-1">
        <ProductImage src={row.original.thumbnail} name={row.original.name} />
        <div className="min-w-0">
          <button className="block max-w-72 truncate text-left font-semibold hover:text-primary hover:underline"
            title={row.original.name} onClick={() => onView(row.original)}>{row.original.name}</button>
          <span className="mt-1 block font-mono text-xs text-muted-foreground">{row.original.uuid.slice(0, 8)}</span>
        </div>
      </div>,
    }),
    helper.accessor((p) => p.category?.name || "Uncategorized", {
      id: "category", header: "Category", filterFn: "equalsString", sortFn: "text",
      cell: ({ getValue }) => <span className="block max-w-44 whitespace-normal leading-5 text-slate-600">{getValue()}</span>,
    }),
    helper.accessor((p) => p.brand?.name || "—", {
      id: "brand", header: "Brand", sortFn: "text",
      cell: ({ getValue }) => <span className="text-slate-600">{getValue()}</span>,
    }),
    helper.accessor("priceOut", {
      header: ({ column }) => <div className="text-right"><SortHeader column={column} label="Price" /></div>,
      sortFn: "basic", enableGlobalFilter: false,
      cell: ({ getValue }) => <div className="text-right font-semibold tabular-nums">{formatPrice(getValue())}</div>,
    }),
    helper.accessor("stockQuantity", {
      header: ({ column }) => <SortHeader column={column} label="Stock" />,
      sortFn: "basic", enableGlobalFilter: false,
      cell: ({ row }) => <div className="space-y-1">
        <Badge variant="secondary" className={isInStock(row.original) ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}>
          {row.original.availability === false ? "Unavailable" : isInStock(row.original) ? "In stock" : "Out of stock"}
        </Badge>
        <span className="block text-xs text-muted-foreground">{row.original.stockQuantity ?? 0} units</span>
      </div>,
    }),
    helper.accessor("discount", {
      header: ({ column }) => <SortHeader column={column} label="Discount" />,
      sortFn: "basic", enableGlobalFilter: false,
      cell: ({ getValue }) => <span className="tabular-nums">{getValue() ?? 0}%</span>,
    }),
    helper.display({
      id: "actions", header: () => <span className="sr-only">Details</span>,
      cell: ({ row }) => <Button variant="ghost" size="icon" title="View product details"
        aria-label={`View details for ${row.original.name}`} onClick={() => onView(row.original)}><Eye /></Button>,
      enableHiding: false, enableSorting: false,
    }),
  ]);
}
