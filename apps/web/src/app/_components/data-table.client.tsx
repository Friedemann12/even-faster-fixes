"use client";

import type {
  ColumnDef,
  Row,
  RowData,
  SortingState,
  Updater,
} from "@tanstack/react-table";
import {
  flexRender,
  rowSortingFeature,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import * as React from "react";

import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Skeleton } from "@workspace/ui/components/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { cn } from "@workspace/ui/lib/utils";
import { AlertCircle, Search } from "lucide-react";
import { DataTableExportButton } from "./data-table-export-button.client";

// Sorting is the only table feature in use; search and pagination are server-side
// and driven by the props below, so no client row models are registered.
export const dataTableFeatures = tableFeatures({ rowSortingFeature });
export type DataTableFeatures = typeof dataTableFeatures;

type DataTableProps<TData extends RowData> = {
  columns: ColumnDef<DataTableFeatures, TData>[];
  data: TData[];
  pageCount: number;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  search: string;
  setSearch: (search: string) => void;
  isLoading?: boolean;
  errorMessage?: string;
  isError?: boolean;
  searchInputPlaceholder?: string;
  filterComponents?: React.ReactNode;
  exportConfig?: {
    enabled: boolean;
    filename?: string;
    data: Array<Record<string, unknown>>;
  };
  onSortingChange?: (sorting: Array<{ id: string; desc: boolean }>) => void;
  /** Replaces the column headers after the first one while set, GitHub style. */
  selectionActions?: React.ReactNode;
};

type DataTableBodyProps<TData extends RowData> = {
  rows: Row<DataTableFeatures, TData>[];
  columnCount: number;
  isLoading: boolean;
  isError: boolean;
  errorMessage: string;
};

function DataTableBody<TData extends RowData>({
  rows,
  columnCount,
  isLoading,
  isError,
  errorMessage,
}: DataTableBodyProps<TData>) {
  if (isLoading) {
    return (
      <>
        {Array.from({ length: 10 }).map((_, index) => (
          <TableRow key={index}>
            {Array.from({ length: columnCount }).map((_, cellIndex) => (
              <TableCell key={cellIndex}>
                <Skeleton className="h-6 w-full" />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </>
    );
  }

  if (isError) {
    return (
      <TableRow>
        <TableCell colSpan={columnCount} className="h-24 text-center">
          <div className="flex items-center justify-center text-destructive">
            <AlertCircle className="mr-2 size-4" />
            <span>{errorMessage}</span>
          </div>
        </TableCell>
      </TableRow>
    );
  }

  if (rows.length === 0) {
    return (
      <TableRow>
        <TableCell colSpan={columnCount} className="h-24 text-center">
          No results.
        </TableCell>
      </TableRow>
    );
  }

  return (
    <>
      {rows.map((row) => (
        <TableRow key={row.id}>
          {row.getAllCells().map((cell) => (
            <TableCell key={cell.id}>
              {flexRender(cell.column.columnDef.cell, cell.getContext())}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

export function DataTable<TData extends RowData>({
  columns,
  data,
  pageCount,
  currentPage,
  setCurrentPage,
  search,
  setSearch,
  isLoading = false,
  errorMessage = "An error occurred while loading data.",
  isError = false,
  searchInputPlaceholder = "Search...",
  filterComponents,
  exportConfig,
  onSortingChange,
  selectionActions,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);

  // Handle sorting changes and call the callback
  const handleSortingChange = (updaterOrValue: Updater<SortingState>) => {
    const newSorting =
      typeof updaterOrValue === "function"
        ? updaterOrValue(sorting)
        : updaterOrValue;
    setSorting(newSorting);
    if (onSortingChange) {
      onSortingChange(newSorting);
    }
  };

  const table = useTable({
    features: dataTableFeatures,
    data,
    columns,
    state: { sorting },
    onSortingChange: handleSortingChange,
    manualSorting: true,
  });

  return (
    <div>
      {/* Search Bar and Filters */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={searchInputPlaceholder}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="min-w-64 pl-12"
            />
          </div>
          {filterComponents}
        </div>
        {exportConfig?.enabled && (
          <DataTableExportButton
            filename={exportConfig.filename}
            data={exportConfig.data}
            disabled={isLoading}
          />
        )}
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className={cn(selectionActions && "relative")}
              >
                {headerGroup.headers.map((header, index) => (
                  <TableHead
                    key={header.id}
                    // Hidden rather than removed so the columns keep their width
                    // and the rows below do not shift.
                    className={cn(selectionActions && index > 0 && "invisible")}
                  >
                    {selectionActions && index === 1 && (
                      // No left offset: the box starts where this cell's
                      // content would, and stretches to the end of the row.
                      <div className="visible absolute inset-y-0 right-0 flex animate-in items-center gap-2 pr-2 duration-150 fade-in">
                        {selectionActions}
                      </div>
                    )}
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            <DataTableBody
              rows={table.getRowModel().rows}
              columnCount={columns.length}
              isLoading={isLoading}
              isError={isError}
              errorMessage={errorMessage}
            />
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between px-2 py-4">
        <div className="flex-1 text-sm text-muted-foreground">
          Page {currentPage} of {pageCount}
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === pageCount}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
