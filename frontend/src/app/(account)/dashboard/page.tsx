"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, ShoppingBag, Heart, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { ordersApi } from "@/lib/api";
import { formatPrice, formatDate } from "@/lib/utils";
import type { Order } from "@/types";

export default function DashboardPage() {
  const { user } = useAuth();
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await ordersApi.getAll(1, 5);
        if (response.success && response.data) {
          setRecentOrders(response.data);
        }
      } catch {
        // silently fail
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrders();
  }, []);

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
            value: recentOrders.length.toString(),
          },
          {
            icon: Heart,
            label: "Wishlist Items",
            value: "0",
          },
          {
            icon: ShoppingBag,
            label: "Total Spent",
            value: formatPrice(
              recentOrders.reduce((sum, order) => sum + order.total, 0)
            ),
          },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[hsl(var(--primary))]/10">
                <stat.icon className="h-5 w-5 text-[hsl(var(--primary))]" />
              </div>
              <div>
                <p className="text-sm text-[hsl(var(--muted-foreground))]">
                  {stat.label}
                </p>
                <p className="text-lg font-bold">{stat.value}</p>
              </div>
            </div>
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
                <div>
                  <p className="font-medium">#{order.orderNumber}</p>
                  <p className="text-sm text-[hsl(var(--muted-foreground))]">
                    {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatPrice(order.total)}</p>
                  <span className="inline-block rounded-full bg-[hsl(var(--primary))]/10 px-2 py-0.5 text-xs font-medium text-[hsl(var(--primary))] capitalize">
                    {order.status}
                  </span>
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
        <h2 className="mb-4 font-serif text-xl font-bold">Account Information</h2>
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
