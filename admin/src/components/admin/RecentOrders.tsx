"use client";

import Link from "next/link";
import { formatCurrency, formatDate, getStatusColor } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight } from "lucide-react";

const recentOrders = [
  {
    id: "LT-7K3X2A",
    customer: "Sarah Johnson",
    total: 299.99,
    status: "delivered",
    items: 3,
    date: "2026-01-15T10:30:00Z",
  },
  {
    id: "LT-8M4Y1B",
    customer: "Emily Chen",
    total: 149.50,
    status: "processing",
    items: 2,
    date: "2026-01-14T14:20:00Z",
  },
  {
    id: "LT-9N5Z3C",
    customer: "Maria Garcia",
    total: 425.00,
    status: "shipped",
    items: 5,
    date: "2026-01-14T09:15:00Z",
  },
  {
    id: "LT-10P6A4D",
    customer: "Jessica Williams",
    total: 89.99,
    status: "pending",
    items: 1,
    date: "2026-01-13T16:45:00Z",
  },
  {
    id: "LT-11Q7B5E",
    customer: "Amanda Brown",
    total: 349.00,
    status: "delivered",
    items: 4,
    date: "2026-01-13T11:00:00Z",
  },
];

export default function RecentOrders() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base font-semibold">Recent Orders</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/orders">
            View All
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentOrders.map((order) => (
            <div
              key={order.id}
              className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/30"
            >
              <div className="flex items-center gap-4">
                <div>
                  <p className="text-sm font-medium">{order.id}</p>
                  <p className="text-xs text-muted-foreground">{order.customer}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-medium">{formatCurrency(order.total)}</p>
                  <p className="text-xs text-muted-foreground">{order.items} items</p>
                </div>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(
                    order.status
                  )}`}
                >
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
