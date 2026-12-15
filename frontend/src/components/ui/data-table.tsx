import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import type { Pagination as PaginationMeta } from "@/lib/types";
import { cn } from "@/lib/cn";
import { EmptyState } from "./empty-state";
import { Pagination } from "./pagination";
import { Skeleton } from "./skeleton";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
  /** Hide on medium screens to keep the table readable. */
  wideOnly?: boolean;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[] | undefined;
  rowKey: (row: T) => string;
  /** Card layout used below the `md` breakpoint. */
  mobileRow: (row: T) => ReactNode;
  loading: boolean;
  /** True while a new page/filter is loading on top of existing rows. */
  refreshing?: boolean;
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
  onRowClick?: (row: T) => void;
  empty: { icon: LucideIcon; title: string; description?: string; action?: ReactNode };
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  mobileRow,
  loading,
  refreshing,
  pagination,
  onPageChange,
  onRowClick,
  empty,
}: DataTableProps<T>) {
  if (loading && !rows) {
    return (
      <div className="divide-y divide-slate-100" aria-busy="true" aria-label="Loading">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex items-center gap-4 px-5 py-4">
            <Skeleton className="h-9 w-9 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-1/3" />
              <Skeleton className="h-3 w-1/4" />
            </div>
            <Skeleton className="hidden h-3.5 w-24 sm:block" />
          </div>
        ))}
      </div>
    );
  }

  if (!rows?.length) return <EmptyState {...empty} />;

  return (
    <div className={cn("transition-opacity", refreshing && "pointer-events-none opacity-60")} aria-busy={refreshing}>
      {/* Desktop / tablet */}
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-y border-slate-100 bg-slate-50/60">
              {columns.map((col) => (
                <th
                  key={col.header}
                  scope="col"
                  className={cn(
                    "px-5 py-3 text-xs font-medium tracking-wide text-slate-500 uppercase",
                    col.wideOnly && "hidden xl:table-cell",
                    col.className,
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn("transition-colors hover:bg-slate-50/80", onRowClick && "cursor-pointer")}
              >
                {columns.map((col) => (
                  <td
                    key={col.header}
                    className={cn("px-5 py-3.5 align-middle text-slate-700", col.wideOnly && "hidden xl:table-cell", col.className)}
                  >
                    {col.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile */}
      <ul className="divide-y divide-slate-100 border-t border-slate-100 md:hidden">
        {rows.map((row) => (
          <li key={rowKey(row)} className="px-4 py-4">
            {mobileRow(row)}
          </li>
        ))}
      </ul>

      {pagination && onPageChange && pagination.totalPages > 0 && (
        <div className="border-t border-slate-100">
          <Pagination meta={pagination} onChange={onPageChange} />
        </div>
      )}
    </div>
  );
}
