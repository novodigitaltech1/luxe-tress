"use client";

import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { ProductGrid } from "@/components/product/ProductGrid";
import { useWishlist } from "@/hooks/useWishlist";

export default function WishlistPage() {
  const { items, isInitialized, isLoading, remove } = useWishlist();

  if (!isInitialized) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="mb-3 aspect-[3/4] rounded-lg bg-[hsl(var(--muted))]" />
              <div className="mb-2 h-4 w-2/3 rounded bg-[hsl(var(--muted))]" />
              <div className="h-4 w-1/4 rounded bg-[hsl(var(--muted))]" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-7xl flex-col items-center justify-center px-4 py-16">
        <Heart className="mb-4 h-16 w-16 text-[hsl(var(--muted-foreground))]" />
        <h1 className="mb-2 font-serif text-3xl font-bold">
          Your Wishlist is Empty
        </h1>
        <p className="mb-6 text-[hsl(var(--muted-foreground))]">
          Save your favorite items to buy them later.
        </p>
        <Link href="/products">
          <Button variant="gold">Explore Products</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Wishlist" }]}
      />

      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-serif text-3xl font-bold">My Wishlist</h1>
        <p className="text-[hsl(var(--muted-foreground))]">
          {items.length} {items.length === 1 ? "item" : "items"}
        </p>
      </div>

      <ProductGrid products={items.map((item) => item.product)} />
    </div>
  );
}
