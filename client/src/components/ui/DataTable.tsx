"use client";
import React, { useState, useEffect } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";

import { useSearchParams, useRouter, usePathname } from "next/navigation";

export interface Column<T> {
  header: string;
  accessorKey?: keyof T;
  cell?: (item: T, index: number) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  data: T[];
  totalCount?: number;
  columns: Column<T>[];
  isLoading: boolean;
  emptyState: React.ReactNode;
}

export default function DataTable<T extends { id: string | number }>({
  data,
  totalCount,
  columns,
  isLoading,
  emptyState,
}: DataTableProps<T>) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const urlSearchTerm = searchParams.get("search") || "";
  const urlPage = parseInt(searchParams.get("p") || "1", 10) || 1;
  const urlPageSize = parseInt(searchParams.get("limit") || "10", 10) || 10;

  const [searchTerm, setSearchTerm] = useState(urlSearchTerm);
  const [currentPage, setCurrentPage] = useState(urlPage);
  const [pageSize, setPageSize] = useState(urlPageSize);

  const updateUrlParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    router.replace(`${pathname}?${params.toString()}`);
  };

  const debouncedSearchTerm = useDebounce(searchTerm, 400);

  useEffect(() => {
    // Prevent redundant URL updates if the search term hasn't changed from URL
    if (debouncedSearchTerm !== urlSearchTerm) {
      setCurrentPage(1);
      updateUrlParams({ search: debouncedSearchTerm || null, p: "1" });
    }
    // We intentionally don't want to re-run this if urlSearchTerm changes externally
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearchTerm]);

  const handleSearchChange = (term: string) => {
    setSearchTerm(term);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    updateUrlParams({ p: String(page) });
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
    updateUrlParams({ limit: String(size), p: "1" });
  };

  const actualTotalCount = totalCount !== undefined ? totalCount : data.length;
  const totalPages = Math.ceil(actualTotalCount / pageSize) || 1;
  const safeCurrentPage = Math.min(currentPage, totalPages);
  
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const endIndex = startIndex + data.length;

  if (data.length === 0 && !searchTerm && !isLoading && actualTotalCount === 0) {
    return <div className="border border-border rounded-3xl p-8">{emptyState}</div>;
  }

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-sm text-slate-400 font-medium">
          Showing {actualTotalCount === 0 ? 0 : startIndex + 1} to {endIndex} of {actualTotalCount} entries
        </div>
        <div className="flex items-center gap-3">
          {/* Example Dropdown placeholder (like Select Employee Type) */}
          <div className="relative">
            <select className="appearance-none bg-card border border-border text-slate-300 text-sm rounded-lg px-4 py-2 pr-8 focus:outline-none focus:ring-1 focus:ring-primary/50">
              <option value="">Select Type</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
              <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-9 pr-4 py-2 bg-card border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 w-full sm:w-64"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden relative min-h-[200px]">
        {isLoading && (
          <div className="absolute inset-0 z-10 bg-card/50 backdrop-blur-[1px] flex items-center justify-center">
            <div className="flex flex-col items-center">
               <svg className="w-8 h-8 text-primary animate-spin mb-2" fill="none" viewBox="0 0 24 24">
                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
               </svg>
               <span className="text-sm font-medium text-slate-500">Querying records...</span>
            </div>
          </div>
        )}
        <div className="overflow-x-auto">
          <Table className="w-full text-left border-collapse min-w-max">
            <TableHeader>
              <TableRow className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-border hover:bg-transparent">
                {columns.map((col, idx) => (
                  <TableHead 
                    key={idx} 
                    className={cn(
                      "px-3 py-2 text-foreground uppercase text-[11px] tracking-wider font-bold whitespace-nowrap text-left",
                      col.className
                    )}
                  >
                    {col.header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-border text-sm font-semibold text-slate-600 dark:text-slate-300">
              {data.length > 0 ? (
                data.map((item, index) => (
                  <TableRow key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                    {columns.map((col, idx) => (
                      <TableCell key={idx} className={cn("px-3 py-2 ", col.className)}>
                        {col.cell ? col.cell(item, startIndex + index) : col.accessorKey ? String(item[col.accessorKey] ?? "") : null}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    No results found matching your criteria.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-400 font-medium">Show</span>
          <select 
            value={pageSize}
            onChange={(e) => handlePageSizeChange(Number(e.target.value))}
            className="bg-card border border-border text-slate-300 text-sm rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary/50"
          >
            {[5, 10, 25, 50].map((size) => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => handlePageChange(Math.max(1, safeCurrentPage - 1))}
            disabled={safeCurrentPage === 1}
            className="px-3 py-1.5 rounded-lg border border-border text-sm font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50 disabled:pointer-events-none transition-colors"
          >
            Previous
          </button>
          
          <div className="flex items-center">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={cn(
                  "w-8 h-8 flex items-center justify-center rounded-lg text-sm font-bold transition-colors mx-0.5",
                  safeCurrentPage === page 
                    ? "bg-indigo-600 text-white border border-indigo-500 shadow-sm"
                    : "text-slate-400 hover:bg-slate-800 border border-transparent hover:border-border"
                )}
              >
                {page}
              </button>
            ))}
          </div>

          <button
            onClick={() => handlePageChange(Math.min(totalPages, safeCurrentPage + 1))}
            disabled={safeCurrentPage === totalPages}
            className="px-3 py-1.5 rounded-lg border border-border text-sm font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50 disabled:pointer-events-none transition-colors"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}