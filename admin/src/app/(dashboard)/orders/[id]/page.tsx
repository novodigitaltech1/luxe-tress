"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, Package, Truck, CreditCard, MapPin, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import OrderTimeline from "@/components/admin/OrderTimeline";
import { formatCurrency, formatDate, formatDateTime, getStatusColor } from "@/lib/utils";

const mockOrder = {
  id: "1",
  orderNumber: "LT-7K3X2A",
  customer: { id: "c1", name: "Sarah Johnson", email: "sarah@email.com", phone: "+1 555-0123", ordersCount: 5, totalSpent: 1250, addresses: [], createdAt: "2026-01-01" },
  customerId: "c1",
  items: [
    { id: "i1", product: { id: "1", name: "Silk Hair Extensions - 20 inch", slug: "", sku: "LT-SHE-020", description: "", shortDescription: "", price: 149.99, category: { id: "1", name: "Hair Extensions", slug: "", productCount: 0, isActive: true, sortOrder: 0, createdAt: "" }, categoryId: "1", images: [], variants: [], stock: 0, lowStockThreshold: 5, status: "active", tags: [], seo: { title: "", description: "", keywords: [] }, rating: 0, reviewCount: 0, salesCount: 0, createdAt: "", updatedAt: "" }, productId: "1", quantity: 2, price: 149.99, total: 299.98 },
  ],
  subtotal: 299.99,
  discount: 0,
  shipping: 0,
  tax: 24.00,
  total: 323.99,
  status: "delivered",
  paymentStatus: "paid",
  paymentMethod: "Credit Card (**** 4242)",
  shippingAddress: { id: "a1", firstName: "Sarah", lastName: "Johnson", address1: "123 Main Street", address2: "Apt 4B", city: "New York", state: "NY", zipCode: "10001", country: "United States", phone: "+1 555-0123", isDefault: true },
  billingAddress: { id: "a1", firstName: "Sarah", lastName: "Johnson", address1: "123 Main Street", address2: "Apt 4B", city: "New York", state: "NY", zipCode: "10001", country: "United States", phone: "+1 555-0123", isDefault: true },
  trackingNumber: "1Z999AA10123456784",
  notes: "Customer requested gift wrapping",
  timeline: [
    { id: "t1", status: "pending", message: "Order placed", createdAt: "2026-01-15T10:30:00Z" },
    { id: "t2", status: "processing", message: "Order confirmed and processing", createdAt: "2026-01-15T14:00:00Z" },
    { id: "t3", status: "shipped", message: "Package shipped via UPS", createdAt: "2026-01-16T09:00:00Z" },
    { id: "t4", status: "delivered", message: "Package delivered to doorstep", createdAt: "2026-01-18T14:00:00Z" },
  ],
  createdAt: "2026-01-15T10:30:00Z",
  updatedAt: "2026-01-18T14:00:00Z",
};

export default function OrderDetailPage() {
  const router = useRouter();
  const order = mockOrder;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">Order {order.orderNumber}</h1>
              <Badge variant="secondary" className={getStatusColor(order.status)}>
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </Badge>
            </div>
            <p className="text-muted-foreground">
              Placed on {formatDateTime(order.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {order.status === "processing" && (
            <Button>Mark as Shipped</Button>
          )}
          {order.status === "shipped" && (
            <Button>Mark as Delivered</Button>
          )}
          {order.status === "pending" && (
            <Button>Process Order</Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Order Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 rounded-lg border p-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                      <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                        IMG
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{item.product.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Qty: {item.quantity} × {formatCurrency(item.price)}
                      </p>
                    </div>
                    <p className="font-medium">{formatCurrency(item.total)}</p>
                  </div>
                ))}

                <Separator />

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatCurrency(order.subtotal)}</span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Discount</span>
                      <span className="text-green-600">-{formatCurrency(order.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>{order.shipping === 0 ? "Free" : formatCurrency(order.shipping)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax</span>
                    <span>{formatCurrency(order.tax)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span>{formatCurrency(order.total)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Order Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <OrderTimeline events={order.timeline} currentStatus={order.status} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payment Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Method</span>
                <span>{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Status</span>
                <Badge variant="secondary" className={getStatusColor(order.paymentStatus)}>
                  {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                </Badge>
              </div>
              {order.trackingNumber && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tracking</span>
                  <span className="font-mono text-xs">{order.trackingNumber}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Shipping Address
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground">
                <p className="font-medium text-foreground">
                  {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                </p>
                <p>{order.shippingAddress.address1}</p>
                {order.shippingAddress.address2 && <p>{order.shippingAddress.address2}</p>}
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                  {order.shippingAddress.zipCode}
                </p>
                <p>{order.shippingAddress.country}</p>
                {order.shippingAddress.phone && (
                  <p className="mt-2">{order.shippingAddress.phone}</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="font-medium">{order.customer.name}</p>
                <p className="text-sm text-muted-foreground">{order.customer.email}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => router.push(`/customers/${order.customerId}`)}
              >
                View Customer
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
