"use client";

import { useMemo, useState } from "react";
import {
  useTable, type ColumnFiltersState, type ColumnVisibilityState,
  type PaginationState, type SortingState,
} from "@tanstack/react-table";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Columns3, Search, SearchX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuGroup, DropdownMenuCheckboxItem, DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { features } from "./data-table-features";
import { columnLabels, type createProductColumns } from "./columns";
import type { Product } from "./types";

export function DataTable({ columns, data }: {
  columns: ReturnType<typeof createProductColumns>; data: Product[];
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({ discount: false });
  const [rowSelection, setRowSelection] = useState({});
  const [globalFilter, setGlobalFilter] = useState("");
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });

  const categories = useMemo(() => [...new Set(data.map((p) => p.category?.name || "Uncategorized"))].sort(), [data]);
  const table = useTable({
    features, columns, data,
    getRowId: (row) => row.uuid,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    globalFilterFn: "includesString",
    state: { sorting, columnFilters, columnVisibility, rowSelection, globalFilter, pagination },
  });

  const categoryFilter = (table.getColumn("category")?.getFilterValue() as string) ?? "";
  const hasFilters = !!globalFilter || !!categoryFilter;
  const totalRows = table.getFilteredRowModel().rows.length;
  const pageCount = Math.max(1, table.getPageCount());
  const selectedRows = table.getFilteredSelectedRowModel().rows.length;

  function resetFilters() {
    setGlobalFilter("");
    setColumnFilters([]);
    table.setPageIndex(0);
  }

  return <section aria-label="Products data table" className="overflow-hidden rounded-xl border bg-white shadow-sm shadow-slate-200/30">
    <div className="flex flex-wrap items-center justify-between gap-4 border-b px-5 py-5 sm:px-6">
      <div className="flex items-center gap-2.5"><h2 className="font-semibold">All products</h2>
        <span className="rounded-md border bg-slate-50 px-2 py-0.5 text-sm font-medium text-slate-600">{data.length}</span>
      </div>
      <p className="text-sm text-muted-foreground">Select a product to explore its details.</p>
    </div>
    <div className="flex flex-wrap items-center gap-3 px-5 py-4 sm:px-6">
      <div className="relative w-full sm:max-w-80">
        <Search aria-hidden="true" className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
        <Input aria-label="Search products" placeholder="Search products, categories, brands…"
          value={globalFilter} className="h-10 pl-9 pr-8 text-sm"
          onChange={(event) => { setGlobalFilter(event.target.value); table.setPageIndex(0); }} />
        {globalFilter && <button aria-label="Clear search" className="absolute top-3 right-3 text-muted-foreground hover:text-foreground"
          onClick={() => { setGlobalFilter(""); table.setPageIndex(0); }}><X className="size-4" /></button>}
      </div>
      <div className="relative min-w-40 max-w-full flex-1 sm:max-w-56 sm:flex-none">
        <select aria-label="Filter by category" value={categoryFilter} className="native-select w-full"
          onChange={(event) => { table.getColumn("category")?.setFilterValue(event.target.value || undefined); table.setPageIndex(0); }}>
          <option value="">All categories</option>
          {categories.map((category) => <option key={category} value={category}>{category}</option>)}
        </select><ChevronDown aria-hidden="true" className="pointer-events-none absolute top-3 right-3 size-4 text-muted-foreground" />
      </div>
      {hasFilters && <Button variant="ghost" className="h-10" onClick={resetFilters}><X />Reset</Button>}
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" className="ml-auto h-10" />}><Columns3 />Columns<ChevronDown /></DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuGroup>
          <DropdownMenuLabel className="text-sm">Visible columns</DropdownMenuLabel><DropdownMenuSeparator />
          {table.getAllColumns().filter((column) => column.getCanHide()).map((column) =>
            <DropdownMenuCheckboxItem key={column.id} checked={column.getIsVisible()}
              onCheckedChange={(checked) => column.toggleVisibility(!!checked)}>{columnLabels[column.id] ?? column.id}</DropdownMenuCheckboxItem>)}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
    <Table className="min-w-230">
      <TableHeader className="bg-slate-50/80">
        {table.getHeaderGroups().map((group) => <TableRow key={group.id} className="hover:bg-transparent">
          {group.headers.map((header) => <TableHead key={header.id}
            className="h-12 px-4 first:w-12 first:pl-6 last:pr-6"
            aria-sort={header.column.getIsSorted() === "asc" ? "ascending" : header.column.getIsSorted() === "desc" ? "descending" : undefined}>
            {!header.isPlaceholder && <table.FlexRender header={header} />}
          </TableHead>)}
        </TableRow>)}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.length ? table.getRowModel().rows.map((row) =>
          <TableRow key={row.id} data-state={row.getIsSelected() ? "selected" : undefined} className="hover:bg-slate-50/70">
            {row.getVisibleCells().map((cell) => <TableCell key={cell.id} className="px-4 py-3 first:pl-6 last:pr-6"><table.FlexRender cell={cell} /></TableCell>)}
          </TableRow>) : <TableRow><TableCell colSpan={table.getVisibleLeafColumns().length} className="h-64 text-center">
            <div className="flex flex-col items-center gap-3"><SearchX className="size-8 text-slate-400" />
              <p className="font-semibold">{data.length ? "No matching products" : "No products yet"}</p>
              <p className="text-sm text-muted-foreground">{data.length ? "Try another search or clear your filters." : "The API returned an empty catalog."}</p>
              {hasFilters && <Button variant="outline" onClick={resetFilters}>Clear filters</Button>}
            </div>
          </TableCell></TableRow>}
      </TableBody>
    </Table>
    <div className="flex flex-wrap items-center justify-between gap-4 border-t px-5 py-4 text-sm sm:px-6">
      <div aria-live="polite" className="text-muted-foreground">
        {totalRows ? `Showing ${pagination.pageIndex * pagination.pageSize + 1}–${Math.min((pagination.pageIndex + 1) * pagination.pageSize, totalRows)} of ${totalRows} products` : "0 products"}
        {selectedRows > 0 && <span className="ml-2 text-primary">· {selectedRows} selected</span>}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-muted-foreground">Rows per page
          <span className="relative"><select aria-label="Rows per page" value={pagination.pageSize} className="native-select h-9 w-18 py-1"
            onChange={(event) => table.setPageSize(Number(event.target.value))}>
            {[10, 20, 50, 100].map((size) => <option key={size} value={size}>{size}</option>)}
          </select><ChevronDown aria-hidden="true" className="pointer-events-none absolute top-2.5 right-2 size-4" /></span>
        </label>
        <span className="text-muted-foreground">Page {pagination.pageIndex + 1} of {pageCount}</span>
        <div className="flex gap-1.5">
          <Button variant="outline" size="icon" aria-label="First page" disabled={!table.getCanPreviousPage()} onClick={() => table.setPageIndex(0)}><ChevronsLeft /></Button>
          <Button variant="outline" size="icon" aria-label="Previous page" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}><ChevronLeft /></Button>
          <Button variant="outline" size="icon" aria-label="Next page" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}><ChevronRight /></Button>
          <Button variant="outline" size="icon" aria-label="Last page" disabled={!table.getCanNextPage()} onClick={() => table.setPageIndex(pageCount - 1)}><ChevronsRight /></Button>
        </div>
      </div>
    </div>
  </section>;
}
