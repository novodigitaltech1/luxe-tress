"use client";

import Link from "next/link";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Star } from "lucide-react";

const topProducts = [
  {
    id: "1",
    name: "Silk Hair Extensions - 20 inch",
    image: "/images/product-1.jpg",
    price: 149.99,
    sold: 342,
    rating: 4.8,
    stock: 45,
  },
  {
    id: "2",
    name: "Body Wave Bundle - 18 inch",
    image: "/images/product-2.jpg",
    price: 129.99,
    sold: 289,
    rating: 4.9,
    stock: 32,
  },
  {
    id: "3",
    name: "Deep Curly Frontal",
    image: "/images/product-3.jpg",
    price: 199.99,
    sold: 256,
    rating: 4.7,
    stock: 18,
  },
  {
    id: "4",
    name: "Straight Lace Closure",
    image: "/images/product-4.jpg",
    price: 89.99,
    sold: 234,
    rating: 4.6,
    stock: 67,
  },
  {
    id: "5",
    name: "Kinky Curly Clip-ins",
    image: "/images/product-5.jpg",
    price: 79.99,
    sold: 198,
    rating: 4.8,
    stock: 23,
  },
];

export default function TopProducts() {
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
          {topProducts.map((product, index) => (
            <div
              key={product.id}
              className="flex items-center gap-4 rounded-lg border p-3 transition-colors hover:bg-muted/30"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
                {index + 1}
              </span>
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://placehold.co/48x48/f3f4f6/6b7280?text=${encodeURIComponent(product.name.charAt(0))}`;
                  }}
                />
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="truncate text-sm font-medium">{product.name}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-0.5">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    {product.rating}
                  </span>
                  <span>·</span>
                  <span>{formatNumber(product.sold)} sold</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">{formatCurrency(product.price)}</p>
                <p className="text-xs text-muted-foreground">{product.stock} in stock</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
