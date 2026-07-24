"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import DataTable, { type Column } from "@/components/admin/DataTable";
import { formatCurrency, formatDate, getStatusColor } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Order } from "@/types";

const mockOrders: Order[] = [
  {
    id: "1",
    orderNumber: "LT-7K3X2A",
    customer: { id: "c1", name: "Sarah Johnson", email: "sarah@email.com", ordersCount: 5, totalSpent: 1250, addresses: [], createdAt: "2026-01-01" },
    customerId: "c1",
    items: [],
    subtotal: 299.99,
    discount: 0,
    shipping: 0,
    tax: 24.00,
    total: 323.99,
    status: "delivered",
    paymentStatus: "paid",
    paymentMethod: "Credit Card",
    shippingAddress: { id: "a1", firstName: "Sarah", lastName: "Johnson", address1: "123 Main St", city: "New York", state: "NY", zipCode: "10001", country: "US", isDefault: true },
    billingAddress: { id: "a1", firstName: "Sarah", lastName: "Johnson", address1: "123 Main St", city: "New York", state: "NY", zipCode: "10001", country: "US", isDefault: true },
    timeline: [],
    createdAt: "2026-01-15T10:30:00Z",
    updatedAt: "2026-01-18T14:00:00Z",
  },
  {
    id: "2",
    orderNumber: "LT-8M4Y1B",
    customer: { id: "c2", name: "Emily Chen", email: "emily@email.com", ordersCount: 3, totalSpent: 520, addresses: [], createdAt: "2026-01-01" },
    customerId: "c2",
    items: [],
    subtotal: 149.50,
    discount: 10,
    shipping: 5.99,
    tax: 11.96,
    total: 157.45,
    status: "processing",
    paymentStatus: "paid",
    paymentMethod: "PayPal",
    shippingAddress: { id: "a2", firstName: "Emily", lastName: "Chen", address1: "456 Oak Ave", city: "Los Angeles", state: "CA", zipCode: "90001", country: "US", isDefault: true },
    billingAddress: { id: "a2", firstName: "Emily", lastName: "Chen", address1: "456 Oak Ave", city: "Los Angeles", state: "CA", zipCode: "90001", country: "US", isDefault: true },
    timeline: [],
    createdAt: "2026-01-14T14:20:00Z",
    updatedAt: "2026-01-15T09:00:00Z",
  },
  {
    id: "3",
    orderNumber: "LT-9N5Z3C",
    customer: { id: "c3", name: "Maria Garcia", email: "maria@email.com", ordersCount: 8, totalSpent: 2100, addresses: [], createdAt: "2026-01-01" },
    customerId: "c3",
    items: [],
    subtotal: 425.00,
    discount: 25,
    shipping: 0,
    tax: 32.00,
    total: 432.00,
    status: "shipped",
    paymentStatus: "paid",
    paymentMethod: "Credit Card",
    shippingAddress: { id: "a3", firstName: "Maria", lastName: "Garcia", address1: "789 Pine Blvd", city: "Chicago", state: "IL", zipCode: "60601", country: "US", isDefault: true },
    billingAddress: { id: "a3", firstName: "Maria", lastName: "Garcia", address1: "789 Pine Blvd", city: "Chicago", state: "IL", zipCode: "60601", country: "US", isDefault: true },
    trackingNumber: "1Z999AA10123456784",
    timeline: [],
    createdAt: "2026-01-14T09:15:00Z",
    updatedAt: "2026-01-16T11:00:00Z",
  },
  {
    id: "4",
    orderNumber: "LT-10P6A4D",
    customer: { id: "c4", name: "Jessica Williams", email: "jessica@email.com", ordersCount: 1, totalSpent: 89.99, addresses: [], createdAt: "2026-01-13" },
    customerId: "c4",
    items: [],
    subtotal: 89.99,
    discount: 0,
    shipping: 7.99,
    tax: 7.20,
    total: 105.18,
    status: "pending",
    paymentStatus: "pending",
    paymentMethod: "Credit Card",
    shippingAddress: { id: "a4", firstName: "Jessica", lastName: "Williams", address1: "321 Elm St", city: "Houston", state: "TX", zipCode: "77001", country: "US", isDefault: true },
    billingAddress: { id: "a4", firstName: "Jessica", lastName: "Williams", address1: "321 Elm St", city: "Houston", state: "TX", zipCode: "77001", country: "US", isDefault: true },
    timeline: [],
    createdAt: "2026-01-13T16:45:00Z",
    updatedAt: "2026-01-13T16:45:00Z",
  },
  {
    id: "5",
    orderNumber: "LT-11Q7B5E",
    customer: { id: "c5", name: "Amanda Brown", email: "amanda@email.com", ordersCount: 12, totalSpent: 3200, addresses: [], createdAt: "2026-01-01" },
    customerId: "c5",
    items: [],
    subtotal: 349.00,
    discount: 30,
    shipping: 0,
    tax: 25.52,
    total: 344.52,
    status: "delivered",
    paymentStatus: "paid",
    paymentMethod: "Credit Card",
    shippingAddress: { id: "a5", firstName: "Amanda", lastName: "Brown", address1: "654 Maple Dr", city: "Phoenix", state: "AZ", zipCode: "85001", country: "US", isDefault: true },
    billingAddress: { id: "a5", firstName: "Amanda", lastName: "Brown", address1: "654 Maple Dr", city: "Phoenix", state: "AZ", zipCode: "85001", country: "US", isDefault: true },
    timeline: [],
    createdAt: "2026-01-13T11:00:00Z",
    updatedAt: "2026-01-17T15:00:00Z",
  },
  {
    id: "6",
    orderNumber: "LT-12R8C6F",
    customer: { id: "c6", name: "Rachel Kim", email: "rachel@email.com", ordersCount: 2, totalSpent: 420, addresses: [], createdAt: "2026-01-10" },
    customerId: "c6",
    items: [],
    subtotal: 199.99,
    discount: 0,
    shipping: 0,
    tax: 16.00,
    total: 215.99,
    status: "cancelled",
    paymentStatus: "refunded",
    paymentMethod: "PayPal",
    shippingAddress: { id: "a6", firstName: "Rachel", lastName: "Kim", address1: "987 Cedar Ln", city: "Seattle", state: "WA", zipCode: "98101", country: "US", isDefault: true },
    billingAddress: { id: "a6", firstName: "Rachel", lastName: "Kim", address1: "987 Cedar Ln", city: "Seattle", state: "WA", zipCode: "98101", country: "US", isDefault: true },
    timeline: [],
    createdAt: "2026-01-12T08:30:00Z",
    updatedAt: "2026-01-13T10:00:00Z",
  },
];

export default function OrdersPage() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredOrders = statusFilter === "all"
    ? mockOrders
    : mockOrders.filter((o) => o.status === statusFilter);

  const columns: Column<Order>[] = [
    {
      key: "orderNumber",
      title: "Order #",
      sortable: true,
      render: (value) => (
        <span className="font-medium text-primary">{value as string}</span>
      ),
    },
    {
      key: "customer",
      title: "Customer",
      render: (_, row) => (
        <div>
          <p className="font-medium">{row.customer.name}</p>
          <p className="text-xs text-muted-foreground">{row.customer.email}</p>
        </div>
      ),
    },
    {
      key: "status",
      title: "Status",
      render: (value) => (
        <Badge variant="secondary" className={getStatusColor(value as string)}>
          {(value as string).charAt(0).toUpperCase() + (value as string).slice(1)}
        </Badge>
      ),
    },
    {
      key: "paymentStatus",
      title: "Payment",
      render: (value) => (
        <Badge variant="secondary" className={getStatusColor(value as string)}>
          {(value as string).charAt(0).toUpperCase() + (value as string).slice(1)}
        </Badge>
      ),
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
          <p className="text-muted-foreground">Manage customer orders</p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Orders</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="shipped">Shipped</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
              <SelectItem value="refunded">Refunded</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <DataTable
        data={filteredOrders}
        columns={columns}
        searchable
        searchPlaceholder="Search orders..."
        searchKeys={["orderNumber", "customer"]}
        onView={(row) => router.push(`/orders/${row.id}`)}
        onEdit={(row) => router.push(`/orders/${row.id}`)}
        pageSize={10}
      />
    </div>
  );
}
