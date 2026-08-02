"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, Eye } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ordersApi } from "@/lib/api";
import { formatPrice, formatDate, getImageUrl } from "@/lib/utils";
import type { Order } from "@/types";

const statusVariant: Record<string, "default" | "success" | "sale" | "secondary"> = {
  pending: "secondary",
  processing: "default",
  shipped: "default",
  delivered: "success",
  cancelled: "sale",
  refunded: "secondary",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await ordersApi.getAll();
        if (response.success && response.data) {
          const data = response.data as any;
          if (Array.isArray(data)) {
            setOrders(data);
          } else if (data.data) {
            setOrders(data.data);
          }
        }
      } catch {
        // silently fail
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getProductImage = (item: any) => {
    const product = item.product;
    if (product?.images?.[0]?.url) {
      return getImageUrl(product.images[0].url);
    }
    return null;
  };

  const getProductName = (item: any) => {
    return item.name || item.product?.name || "Product";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Order History</h1>
        <p className="mt-1 text-[hsl(var(--muted-foreground))]">
          Track and manage your orders
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-lg bg-[hsl(var(--muted))]"
            />
          ))}
        </div>
      ) : orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-medium">Order #{order.orderNumber}</p>
                  <p className="text-sm text-[hsl(var(--muted-foreground))]">
                    Placed on {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={statusVariant[order.status] || "default"} className="capitalize">
                    {order.status}
                  </Badge>
                  <Link href={`/orders/${order.id}`}>
                    <Button variant="outline" size="sm">
                      <Eye className="mr-2 h-4 w-4" />
                      View
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[hsl(var(--border))] pt-4">
                <div className="flex items-center gap-2">
                  {order.items?.slice(0, 4).map((item) => {
                    const imgSrc = getProductImage(item);
                    return (
                      <div
                        key={item.id}
                        className="relative h-12 w-12 shrink-0 overflow-hidden rounded border border-[hsl(var(--border))] bg-[hsl(var(--muted))]"
                      >
                        {imgSrc ? (
                          <img
                            src={imgSrc}
                            alt={getProductName(item)}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package className="absolute inset-0 m-auto h-5 w-5 text-[hsl(var(--muted-foreground))]/50" />
                        )}
                      </div>
                    );
                  })}
                  {order.items && order.items.length > 4 && (
                    <span className="text-sm text-[hsl(var(--muted-foreground))]">
                      +{order.items.length - 4} more
                    </span>
                  )}
                </div>
                <p className="text-lg font-bold text-[hsl(var(--primary))]">
                  {formatPrice(order.total)}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-12 text-center">
          <Package className="mx-auto mb-4 h-16 w-16 text-[hsl(var(--muted-foreground))]" />
          <h2 className="mb-2 text-xl font-semibold">No Orders Yet</h2>
          <p className="mb-6 text-[hsl(var(--muted-foreground))]">
            Start shopping to see your orders here.
          </p>
          <Link href="/products">
            <Button variant="gold">Browse Products</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
