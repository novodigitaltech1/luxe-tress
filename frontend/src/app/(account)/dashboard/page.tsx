"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, ShoppingBag, Heart, ArrowRight, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/hooks/useAuth";
import { useWishlist } from "@/hooks/useWishlist";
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

export default function DashboardPage() {
  const { user } = useAuth();
  const { items: wishlistItems } = useWishlist();
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await ordersApi.getAll(1, 5);
        if (response.success && response.data) {
          const data = response.data as any;
          if (Array.isArray(data)) {
            setRecentOrders(data);
            setTotalOrders(data.length);
          } else if (data.data) {
            setRecentOrders(data.data);
            setTotalOrders(data.meta?.total || data.data.length);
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

  const totalSpent = recentOrders.reduce((sum, order) => sum + (order.total || 0), 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold">
          Welcome back, {user?.firstName}!
        </h1>
        <p className="mt-1 text-[hsl(var(--muted-foreground))]">
          Manage your account and orders
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            icon: Package,
            label: "Total Orders",
            value: totalOrders.toString(),
            href: "/orders",
          },
          {
            icon: Heart,
            label: "Wishlist Items",
            value: wishlistItems.length.toString(),
            href: "/wishlist",
          },
          {
            icon: ShoppingBag,
            label: "Total Spent",
            value: formatPrice(totalSpent),
            href: "/orders",
          },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
          >
            <Link
              href={stat.href}
              className="flex items-center gap-3 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 transition-colors hover:bg-[hsl(var(--muted))]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[hsl(var(--primary))]/10">
                <stat.icon className="h-5 w-5 text-[hsl(var(--primary))]" />
              </div>
              <div>
                <p className="text-sm text-[hsl(var(--muted-foreground))]">
                  {stat.label}
                </p>
                <p className="text-lg font-bold">{stat.value}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Recent Orders */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold">Recent Orders</h2>
          <Link
            href="/orders"
            className="flex items-center gap-1 text-sm text-[hsl(var(--primary))] hover:underline"
          >
            View All
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-lg bg-[hsl(var(--muted))]"
              />
            ))}
          </div>
        ) : recentOrders.length > 0 ? (
          <div className="space-y-3">
            {recentOrders.map((order) => (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="flex items-center justify-between rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 transition-colors hover:bg-[hsl(var(--muted))]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--primary))]/10">
                    <Package className="h-5 w-5 text-[hsl(var(--primary))]" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium truncate">#{order.orderNumber}</p>
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">
                      {formatDate(order.createdAt)} · {order.items?.length || 0} {order.items?.length === 1 ? "item" : "items"}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-4">
                  <p className="font-semibold">{formatPrice(order.total)}</p>
                  <Badge variant={statusVariant[order.status] || "default"} className="capitalize">
                    {order.status}
                  </Badge>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-8 text-center">
            <Package className="mx-auto mb-4 h-12 w-12 text-[hsl(var(--muted-foreground))]" />
            <p className="mb-4 text-[hsl(var(--muted-foreground))]">
              No orders yet
            </p>
            <Link href="/products">
              <Button variant="gold">Start Shopping</Button>
            </Link>
          </div>
        )}
      </div>

      {/* Account Info */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold">Account Information</h2>
          <Link
            href="/settings"
            className="text-sm text-[hsl(var(--primary))] hover:underline"
          >
            Edit Profile
          </Link>
        </div>
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">Name</p>
              <p className="font-medium">
                {user?.firstName} {user?.lastName}
              </p>
            </div>
            <div>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">Email</p>
              <p className="font-medium">{user?.email}</p>
            </div>
            <div>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">Phone</p>
              <p className="font-medium">{user?.phone || "Not provided"}</p>
            </div>
            <div>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                Member Since
              </p>
              <p className="font-medium">
                {user?.createdAt ? formatDate(user.createdAt) : "N/A"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
