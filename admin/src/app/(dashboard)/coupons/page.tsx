"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Ticket, Copy, Trash2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDate, getStatusColor } from "@/lib/utils";

const mockCoupons = [
  { id: "1", code: "WELCOME20", description: "20% off first order", type: "percentage" as const, value: 20, minimumOrderAmount: 100, usageLimit: 100, usageCount: 67, isActive: true, startsAt: "2026-01-01", expiresAt: "2026-03-31", createdAt: "2026-01-01" },
  { id: "2", code: "FLAT50", description: "$50 off orders over $300", type: "fixed" as const, value: 50, minimumOrderAmount: 300, usageLimit: 50, usageCount: 32, isActive: true, startsAt: "2026-01-10", expiresAt: "2026-02-28", createdAt: "2026-01-10" },
  { id: "3", code: "FREESHIP", description: "Free shipping on all orders", type: "free_shipping" as const, value: 0, usageLimit: undefined, usageCount: 156, isActive: true, startsAt: "2026-01-01", expiresAt: undefined, createdAt: "2026-01-01" },
  { id: "4", code: "VIP30", description: "30% off for VIP members", type: "percentage" as const, value: 30, minimumOrderAmount: 200, usageLimit: 20, usageCount: 20, isActive: false, startsAt: "2025-12-01", expiresAt: "2025-12-31", createdAt: "2025-12-01" },
  { id: "5", code: "NEWYEAR15", description: "15% off New Year sale", type: "percentage" as const, value: 15, minimumOrderAmount: 50, usageLimit: 200, usageCount: 89, isActive: true, startsAt: "2026-01-01", expiresAt: "2026-01-31", createdAt: "2026-01-01" },
];

export default function CouponsPage() {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Coupons</h1>
          <p className="text-muted-foreground">Manage discount codes and promotions</p>
        </div>
        <Button onClick={() => router.push("/coupons/new")}>
          <Plus className="mr-2 h-4 w-4" />
          Create Coupon
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {mockCoupons.map((coupon) => (
          <Card key={coupon.id} className="transition-shadow hover:shadow-md">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className={getStatusColor(coupon.isActive ? "active" : "archived")}>
                      {coupon.isActive ? "Active" : "Expired"}
                    </Badge>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <Ticket className="h-5 w-5 text-primary" />
                    <span className="font-mono text-lg font-bold">{coupon.code}</span>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => navigator.clipboard.writeText(coupon.code)}>
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{coupon.description}</p>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type</span>
                  <span className="font-medium">
                    {coupon.type === "percentage"
                      ? `${coupon.value}% off`
                      : coupon.type === "fixed"
                      ? `$${coupon.value} off`
                      : "Free shipping"}
                  </span>
                </div>
                {coupon.minimumOrderAmount && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Min. order</span>
                    <span>{formatCurrency(coupon.minimumOrderAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Usage</span>
                  <span>
                    {coupon.usageCount}
                    {coupon.usageLimit ? ` / ${coupon.usageLimit}` : ""}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Valid</span>
                  <span>
                    {formatDate(coupon.startsAt)}
                    {coupon.expiresAt ? ` - ${formatDate(coupon.expiresAt)}` : " - No end"}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <Button variant="outline" size="sm" className="flex-1">
                  <Pencil className="mr-1 h-3 w-3" />
                  Edit
                </Button>
                <Button variant="outline" size="sm" className="text-destructive">
                  <Trash2 className="mr-1 h-3 w-3" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
