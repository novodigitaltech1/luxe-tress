"use client";

import Link from "next/link";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Star } from "lucide-react";

interface TopProductItem {
  productId: string;
  totalSold: number;
  product?: {
    id: string;
    name: string;
    price: number;
    averageRating?: number;
    images?: { url: string }[];
    inventory?: { quantity: number }[];
  };
}

interface TopProductsProps {
  products: TopProductItem[];
}

export default function TopProducts({ products }: TopProductsProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base font-semibold">Top Products</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/products">
            View All
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {products.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-6">No product data yet</p>
          )}
          {products.map((item, index) => {
            const p = item.product;
            const name = p?.name || "Product";
            const image = p?.images?.[0]?.url;
            const stock = p?.inventory?.[0]?.quantity ?? 0;
            return (
              <div
                key={item.productId}
                className="flex items-center gap-4 rounded-lg border p-3 transition-colors hover:bg-muted/30"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
                  {index + 1}
                </span>
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                  {image ? (
                    <img
                      src={image}
                      alt={name}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://placehold.co/48x48/f3f4f6/6b7280?text=${encodeURIComponent(name.charAt(0))}`;
                      }}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                      {name.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="truncate text-sm font-medium">{name}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {p?.averageRating != null && (
                      <span className="flex items-center gap-0.5">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        {p.averageRating}
                      </span>
                    )}
                    <span>·</span>
                    <span>{formatNumber(item.totalSold)} sold</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{formatCurrency(p?.price || 0)}</p>
                  <p className="text-xs text-muted-foreground">{stock} in stock</p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
