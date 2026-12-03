import {
  columnFilteringFeature, columnVisibilityFeature, globalFilteringFeature,
  createFilteredRowModel, createPaginatedRowModel, createSortedRowModel,
  filterFn_includesString, filterFn_equalsString,
  rowPaginationFeature, rowSelectionFeature, rowSortingFeature,
  sortFn_alphanumeric, sortFn_text, sortFn_basic, tableFeatures,
} from "@tanstack/react-table";

// The feature-based API used in the supplied shadcn/ui Data Table guide.
export const features = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: { includesString: filterFn_includesString, equalsString: filterFn_equalsString },
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text, basic: sortFn_basic },
});

export type DataTableFeatures = typeof features;
