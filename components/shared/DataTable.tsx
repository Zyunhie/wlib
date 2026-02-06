"use client"

import React from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, ChevronLeft, ChevronRight, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

/* =======================
   TYPES (EXPORT AMAN)
======================= */
export type Column<T> = {
  header: string;
  accessor?: keyof T;
  cell?: (row: T) => React.ReactNode;
  width?: string | number;
  className?: string;
  cellClassName?: string; // Add cellClassName
}

interface DataTableProps<T = any> {
  columns: Column<T>[]
  data: T[]
  isLoading?: boolean

  searchPlaceholder?: string
  searchValue?: string
  onSearchChange?: (value: string) => void

  currentPage?: number
  totalPages?: number
  onPageChange?: (page: number) => void

  emptyMessage?: string
  className?: string
}

/* =======================
   COMPONENT
======================= */
export default function DataTable<T extends { id?: number | string }>({
  columns,
  data,
  searchPlaceholder = "Cari...",
  searchValue,
  onSearchChange,
  isLoading = false,
  emptyMessage = "Tidak ada data",
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  className,
}: DataTableProps<T>) {
  return (
    <div
      className={cn(
        "bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden",
        className
      )}
    >
      {/* SEARCH */}
      {onSearchChange && (
        <div className="p-4 border-b border-slate-100">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder={searchPlaceholder}
              value={searchValue ?? ""}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10 bg-slate-50 border-slate-200 focus:bg-white"
            />
          </div>
        </div>
      )}

      {/* TABLE */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/50">
              {columns.map((column, idx) => (
                <TableHead
                  key={idx}
                  className={cn(
                    "text-slate-600 font-semibold",
                    column.className
                  )}
                  style={{ width: column.width || "auto" }}
                >
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-32 text-center">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-400" />
                </TableCell>
              </TableRow>
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-32 text-center text-slate-500"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              data.map((row, rowIdx) => (
                <TableRow
                  key={row.id ?? rowIdx}
                  className="hover:bg-slate-50/50 transition-colors"
                >
                  {columns.map((column, colIdx) => (
                    <TableCell
                      key={colIdx}
                      className={cn(
                        column.cellClassName
                      )}
                      style={{ width: column.width || "auto" }}
                    >
                      {column.cell
                        ? column.cell(row)
                        : column.accessor
                        ? String(row[column.accessor])
                        : null}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between p-4 border-t border-slate-100">
          <p className="text-sm text-slate-500">
            Halaman {currentPage} dari {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange?.(currentPage - 1)}
              disabled={currentPage <= 1}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange?.(currentPage + 1)}
              disabled={currentPage >= totalPages}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}