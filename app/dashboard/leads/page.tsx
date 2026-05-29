"use client";

import { useState, useMemo } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { ChevronLeft, ChevronRight, ExternalLink, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { useLeads, useUpdateLeadStatus } from "@/hooks/use-data";
import type { Lead, LeadStatus } from "@/types";
import { toast } from "sonner";

const PAGE_SIZE = 10;

const statusOptions: { value: LeadStatus; label: string }[] = [
  { value: "NEW", label: "Mới" },
  { value: "CONTACTED", label: "Đã liên hệ" },
  { value: "CLOSING", label: "Đang đóng" },
  { value: "DONE", label: "Hoàn thành" },
  { value: "REJECTED", label: "Từ chối" },
];

export default function LeadsPage() {
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "all">("all");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading, error } = useLeads(
    page,
    PAGE_SIZE,
    statusFilter === "all" ? undefined : statusFilter,
    undefined,
    debouncedSearch || undefined
  );

  const updateStatus = useUpdateLeadStatus();

  const columns = useMemo<ColumnDef<Lead>[]>(
    () => [
      {
        accessorKey: "customer_name",
        header: "Khách hàng",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9 border-2 border-primary/20">
              <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                {row.original.customer_name?.charAt(0)?.toUpperCase() || "?"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="font-medium truncate max-w-[150px]">
                {row.original.customer_name}
              </p>
              <a
                href={row.original.customer_facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary hover:underline flex items-center gap-1"
              >
                Facebook <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "content",
        header: "Nội dung",
        cell: ({ row }) => (
          <p className="max-w-[250px] truncate" title={row.original.content}>
            {row.original.content}
          </p>
        ),
      },
      {
        accessorKey: "source_group",
        header: "Nhóm nguồn",
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground truncate max-w-[120px] block">
            {row.original.source_group}
          </span>
        ),
      },
      {
        accessorKey: "matched_keyword",
        header: "Từ khóa",
        cell: ({ row }) => (
          <span className="inline-flex items-center px-2 py-1 rounded-md bg-primary/10 text-primary text-xs font-medium">
            {row.original.matched_keyword}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        cell: ({ row }) => (
          <Select
            value={row.original.status}
            onValueChange={async (newStatus) => {
              try {
                await updateStatus.mutateAsync({
                  leadId: row.original.id,
                  status: newStatus as LeadStatus,
                });
                toast.success("Cập nhật trạng thái thành công");
              } catch {
                toast.error("Lỗi khi cập nhật trạng thái");
              }
            }}
            disabled={updateStatus.isPending}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ),
      },
      {
        accessorKey: "created_at",
        header: "Thời gian",
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {format(new Date(row.original.created_at), "dd/MM/yyyy HH:mm", {
              locale: vi,
            })}
          </span>
        ),
      },
    ],
    [updateStatus]
  );

  const table = useReactTable({
    data: data?.leads || [],
    columns,
    pageCount: Math.ceil((data?.total || 0) / PAGE_SIZE) - 1,
    state: {
      pagination: { pageIndex: page, pageSize: PAGE_SIZE },
    },
    onPaginationChange: () => {},
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: true,
  });

  if (error) {
    return (
      <EmptyState
        title="Lỗi khi tải dữ liệu"
        description="Vui lòng thử lại sau"
        action={{ label: "Thử lại", onClick: () => window.location.reload() }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quản lý Lead"
        description={`${data?.total || 0} lead trong hệ thống`}
        icon={ExternalLink}
      />

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <Input
          placeholder="Tìm kiếm tên, nội dung, từ khóa..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:max-w-[300px]"
        />
        <Select
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(value as LeadStatus | "all");
            setPage(0);
          }}
        >
          <SelectTrigger className="sm:w-[180px]">
            <SelectValue placeholder="Lọc theo trạng thái" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả trạng thái</SelectItem>
            {statusOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </motion.div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="border rounded-lg"
      >
        <Table>
          <TableHeader>
            <TableRow>
              {table.getHeaderGroups().map((headerGroup) =>
                headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: PAGE_SIZE }).map((_, i) => (
                <TableRow key={i}>
                  {columns.map((_, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-8 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row, index) => (
                <TableRow
                  key={row.id}
                  className="group animate-in fade-in-0 slide-in-from-left-2"
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-32 text-center">
                  <EmptyState
                    title="Không tìm thấy lead nào"
                    description="Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm"
                  />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </motion.div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Trang {page + 1} / {Math.max(1, Math.ceil((data?.total || 0) / PAGE_SIZE))}
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0 || isLoading}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Trước
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => p + 1)}
            disabled={
              page >= Math.ceil((data?.total || 0) / PAGE_SIZE) - 1 ||
              isLoading
            }
          >
            Sau
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}
