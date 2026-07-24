"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Package, Calendar, CreditCard, Truck, AlertCircle, ShieldAlert } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ordersApi } from "@/lib/api";
import { formatPrice, formatDate, getImageUrl } from "@/lib/utils";
import { toast } from "@/components/ui/Toaster";
import type { Order } from "@/types";

const statusColors: Record<string, "default" | "success" | "sale" | "secondary" | "outline"> = {
  pending: "secondary",
  processing: "default",
  shipped: "outline",
  delivered: "success",
  cancelled: "destructive",
  refunded: "secondary",
};

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchOrder = async () => {
    setIsLoading(true);
    try {
      const response = await ordersApi.getById(id);
      if (response.success && response.data) {
        setOrder(response.data);
      } else {
        toast(response.message || "Failed to fetch order details", "error");
      }
    } catch (err: any) {
      toast(err.message || "Failed to fetch order details", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchOrder();
    }
  }, [id]);

  const handleCancelOrder = async () => {
    if (!order) return;
    if (!window.confirm("Are you sure you want to cancel this order?")) return;

    setIsCancelling(true);
    try {
      const response = await ordersApi.cancel(order.id);
      if (response.success) {
        toast("Order cancelled successfully", "success");
        fetchOrder();
      } else {
        toast(response.message || "Could not cancel order", "error");
      }
    } catch (err: any) {
      toast(err.message || "Error cancelling order", "error");
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-6 w-1/4 animate-pulse rounded bg-[hsl(var(--muted))]" />
        <div className="h-10 w-1/2 animate-pulse rounded bg-[hsl(var(--muted))]" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <div className="h-48 animate-pulse rounded-lg bg-[hsl(var(--muted))]" />
            <div className="h-64 animate-pulse rounded-lg bg-[hsl(var(--muted))]" />
          </div>
          <div className="h-80 animate-pulse rounded-lg bg-[hsl(var(--muted))]" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-12 text-center">
        <ShieldAlert className="mx-auto mb-4 h-16 w-16 text-[hsl(var(--destructive))]" />
        <h2 className="mb-2 text-xl font-semibold">Order Not Found</h2>
        <p className="mb-6 text-[hsl(var(--muted-foreground))]">
          The order you are looking for does not exist or you do not have permission to view it.
        </p>
        <Link href="/orders">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Orders
          </Button>
        </Link>
      </div>
    );
  }

  const isEligibleForCancellation =
    order.status === "pending" || order.status === "processing";

  return (
    <div className="space-y-6">
      {/* Top Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/orders"
          className="inline-flex items-center text-sm font-medium text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Orders
        </Link>
        {isEligibleForCancellation && (
          <Button
            variant="destructive"
            size="sm"
            onClick={handleCancelOrder}
            isLoading={isCancelling}
          >
            Cancel Order
          </Button>
        )}
      </div>

      {/* Title & General Info */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[hsl(var(--border))] pb-6">
        <div>
          <h1 className="font-serif text-3xl font-bold">Order #{order.orderNumber}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[hsl(var(--muted-foreground))]">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {formatDate(order.createdAt)}
            </span>
            <span className="h-1 w-1 rounded-full bg-[hsl(var(--muted-foreground))]/40" />
            <span className="flex items-center gap-1.5">
              <CreditCard className="h-4 w-4" />
              Payment: <span className="capitalize">{order.paymentStatus}</span>
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <Badge variant={statusColors[order.status] || "default"}>
            Order Status: {order.status}
          </Badge>
          {order.trackingNumber && (
            <span className="flex items-center gap-1.5 text-xs text-[hsl(var(--muted-foreground))]">
              <Truck className="h-3 w-3" />
              Tracking: <span className="font-mono font-medium">{order.trackingNumber}</span>
            </span>
          )}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Columns - Items and Addresses */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6">
            <h2 className="mb-4 font-serif text-xl font-bold">Items Ordered</h2>
            <div className="divide-y divide-[hsl(var(--border))]">
              {order.items?.map((item) => (
                <div key={item.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded border border-[hsl(var(--border))] bg-[hsl(var(--muted))]">
                    {item.product?.images?.[0]?.url ? (
                      <img
                        src={getImageUrl(item.product.images[0].url)}
                        alt={item.name}
                        className="h-full w-full object-cover object-center"
                      />
                    ) : (
                      <Package className="absolute inset-0 m-auto h-8 w-8 text-[hsl(var(--muted-foreground))]/50" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-[hsl(var(--foreground))] truncate">{item.name}</p>
                    {item.variant?.name && (
                      <p className="mt-0.5 text-xs text-[hsl(var(--muted-foreground))]">
                        Variant: {item.variant.name}
                      </p>
                    )}
                    <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
                      {formatPrice(item.price)} × {item.quantity}
                    </p>
                  </div>
                  <p className="font-semibold text-[hsl(var(--foreground))] shrink-0">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Addresses Grid */}
          <div className="grid gap-6 sm:grid-cols-2">
            {/* Shipping Address */}
            <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6">
              <h3 className="mb-3 font-serif text-lg font-bold">Shipping Address</h3>
              <div className="space-y-1 text-sm text-[hsl(var(--muted-foreground))]">
                <p className="font-semibold text-[hsl(var(--foreground))]">
                  {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                </p>
                <p>{order.shippingAddress.address1}</p>
                {order.shippingAddress.address2 && <p>{order.shippingAddress.address2}</p>}
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
                </p>
                <p>{order.shippingAddress.country}</p>
                <p className="mt-2 pt-2 border-t border-[hsl(var(--border))]/50">
                  Phone: {order.shippingAddress.phone}
                </p>
              </div>
            </div>

            {/* Billing Address */}
            <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6">
              <h3 className="mb-3 font-serif text-lg font-bold">Billing Address</h3>
              <div className="space-y-1 text-sm text-[hsl(var(--muted-foreground))]">
                <p className="font-semibold text-[hsl(var(--foreground))]">
                  {order.billingAddress?.firstName || order.shippingAddress.firstName}{" "}
                  {order.billingAddress?.lastName || order.shippingAddress.lastName}
                </p>
                <p>{order.billingAddress?.address1 || order.shippingAddress.address1}</p>
                {(order.billingAddress?.address2 || order.shippingAddress.address2) && (
                  <p>{order.billingAddress?.address2 || order.shippingAddress.address2}</p>
                )}
                <p>
                  {order.billingAddress?.city || order.shippingAddress.city},{" "}
                  {order.billingAddress?.state || order.shippingAddress.state}{" "}
                  {order.billingAddress?.postalCode || order.shippingAddress.postalCode}
                </p>
                <p>{order.billingAddress?.country || order.shippingAddress.country}</p>
                <p className="mt-2 pt-2 border-t border-[hsl(var(--border))]/50">
                  Phone: {order.billingAddress?.phone || order.shippingAddress.phone}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Cost Summary */}
        <div className="space-y-6">
          <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6">
            <h2 className="mb-4 font-serif text-xl font-bold">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[hsl(var(--muted-foreground))]">Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[hsl(var(--muted-foreground))]">Shipping</span>
                <span>{order.shipping === 0 ? "Free" : formatPrice(order.shipping)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[hsl(var(--muted-foreground))]">Tax</span>
                <span>{formatPrice(order.tax)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-red-500">
                  <span>Discount</span>
                  <span>-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="border-t border-[hsl(var(--border))] pt-3 flex justify-between font-bold text-base">
                <span>Total</span>
                <span className="text-[hsl(var(--primary))]">{formatPrice(order.total)}</span>
              </div>
            </div>

            <div className="mt-6 space-y-4 border-t border-[hsl(var(--border))] pt-6 text-sm">
              <div>
                <p className="font-semibold text-[hsl(var(--muted-foreground))]">Payment Method</p>
                <p className="mt-1 capitalize text-[hsl(var(--foreground))]">{order.paymentMethod || "Not specified"}</p>
              </div>
              {order.notes && (
                <div>
                  <p className="font-semibold text-[hsl(var(--muted-foreground))]">Order Notes</p>
                  <p className="mt-1 text-[hsl(var(--muted-foreground))] italic">{order.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Customer Support Helper Card */}
          <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 flex gap-3">
            <AlertCircle className="h-5 w-5 text-[hsl(var(--primary))] shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-sm">Need help with your order?</h4>
              <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">
                If you have questions about sizing, delivery, or returns, please get in touch with our{" "}
                <Link href="/contact" className="text-[hsl(var(--primary))] hover:underline">
                  support team
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
