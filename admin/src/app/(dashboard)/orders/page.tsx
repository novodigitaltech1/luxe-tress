"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import DataTable, { type Column } from "@/components/admin/DataTable";
import { formatCurrency, formatDate, getStatusColor } from "@/lib/utils";
import { api } from "@/lib/api";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Loader2, Download, MoreHorizontal } from "lucide-react";

interface OrderRow {
  id: string;
  orderNumber: string;
  user?: { firstName: string; lastName: string; email: string } | null;
  total: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  _count?: { items: number };
}

export default function OrdersPage() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkUpdating, setBulkUpdating] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const params: any = { page, limit: 10 };
      if (statusFilter !== "all") params.status = statusFilter.toUpperCase();
      const res = await api.getOrders(params);
      const raw = (res as any);
      const ordersList = Array.isArray(raw.data) ? raw.data : raw.data?.data || raw.data?.orders || [];
      setOrders(ordersList);
      setTotalPages(raw.pagination?.totalPages || raw.data?.meta?.totalPages || 1);
      setTotal(raw.pagination?.total || raw.data?.meta?.total || 0);
    } catch {
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleBulkStatus = async (status: string) => {
    if (selectedIds.length === 0) return;
    try {
      setBulkUpdating(true);
      await api.bulkUpdateOrderStatus(selectedIds, status);
      setSelectedIds([]);
      fetchOrders();
    } catch {
    } finally {
      setBulkUpdating(false);
    }
  };

  const handleExport = async () => {
    const csv = await api.exportOrders();
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "orders.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === orders.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(orders.map((o) => o.id));
    }
  };

  const columns: Column<OrderRow>[] = [
    {
      key: "select",
      title: "",
      render: (_, row) => (
        <Checkbox
          checked={selectedIds.includes(row.id)}
          onCheckedChange={() => toggleSelect(row.id)}
          onClick={(e) => e.stopPropagation()}
        />
      ),
    },
    {
      key: "orderNumber",
      title: "Order #",
      sortable: true,
      render: (value, row) => (
        <span
          className="font-medium text-primary underline underline-offset-2 cursor-pointer hover:text-primary/80"
          onClick={() => router.push(`/orders/${row.id}`)}
        >
          {value as string}
        </span>
      ),
    },
    {
      key: "user",
      title: "Customer",
      render: (_, row) => {
        const user = row.user;
        const name = user ? `${user.firstName} ${user.lastName}` : "Customer";
        return (
          <div>
            <p className="font-medium">{name}</p>
            <p className="text-xs text-muted-foreground">{user?.email || ""}</p>
          </div>
        );
      },
    },
    {
      key: "status",
      title: "Status",
      render: (value) => {
        const s = (value as string) || "";
        const label = s.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c: string) => c.toUpperCase());
        return (
          <Badge variant="secondary" className={getStatusColor(s)}>
            {label}
          </Badge>
        );
      },
    },
    {
      key: "paymentStatus",
      title: "Payment",
      render: (value) => {
        const s = (value as string) || "";
        const label = s.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c: string) => c.toUpperCase());
        return (
          <Badge variant="secondary" className={getStatusColor(s)}>
            {label}
          </Badge>
        );
      },
    },
    {
      key: "total",
      title: "Total",
      sortable: true,
      render: (value) => (
        <span className="font-medium">{formatCurrency(value as number)}</span>
      ),
    },
    {
      key: "createdAt",
      title: "Date",
      sortable: true,
      render: (value) => (
        <span className="text-muted-foreground">{formatDate(value as string)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
          <p className="text-muted-foreground">
            {loading ? "Loading..." : `${total} total orders`}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          {selectedIds.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" disabled={bulkUpdating}>
                  {bulkUpdating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <MoreHorizontal className="mr-2 h-4 w-4" />}
                  Bulk Actions ({selectedIds.length})
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => handleBulkStatus("CONFIRMED")}>Mark Confirmed</DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkStatus("PROCESSING")}>Mark Processing</DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkStatus("SHIPPED")}>Mark Shipped</DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkStatus("DELIVERED")}>Mark Delivered</DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleBulkStatus("CANCELLED")} className="text-red-600">Cancel Orders</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <Select
            value={statusFilter}
            onValueChange={(v) => { setStatusFilter(v); setPage(1); }}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Orders</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="CONFIRMED">Confirmed</SelectItem>
              <SelectItem value="PROCESSING">Processing</SelectItem>
              <SelectItem value="SHIPPED">Shipped</SelectItem>
              <SelectItem value="DELIVERED">Delivered</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="flex h-[40vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <DataTable
          data={orders}
          columns={columns}
          searchable
          searchPlaceholder="Search orders..."
          searchKeys={["orderNumber"]}
          onView={(row) => router.push(`/orders/${row.id}`)}
          onEdit={(row) => router.push(`/orders/${row.id}`)}
          pageSize={10}
        />
      )}
    </div>
  );
}
