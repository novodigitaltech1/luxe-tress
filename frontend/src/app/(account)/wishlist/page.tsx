"use client";

import Link from "next/link";
import { Heart, Trash2, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useWishlist } from "@/hooks/useWishlist";
import { useCart } from "@/hooks/useCart";
import { formatPrice, getImageUrl } from "@/lib/utils";
import { toast } from "@/components/ui/Toaster";

export default function AccountWishlistPage() {
  const { items, isInitialized, remove } = useWishlist();
  const { addItem } = useCart();

  const handleAddToCart = async (product: any) => {
    try {
      await addItem(product.id, 1);
      toast(`${product.name} added to cart`, "success");
    } catch {
      toast("Failed to add to cart", "error");
    }
  };

  if (!isInitialized) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-bold">My Wishlist</h1>
          <p className="mt-1 text-[hsl(var(--muted-foreground))]">Items you&apos;ve saved for later</p>
        </div>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-lg bg-[hsl(var(--muted))]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">My Wishlist</h1>
        <p className="mt-1 text-[hsl(var(--muted-foreground))]">
          {items.length} {items.length === 1 ? "item" : "items"} saved for later
        </p>
      </div>

      {items.length > 0 ? (
        <div className="space-y-3">
          {items.map((item) => {
            const product = item.product;
            const imgSrc = product?.images?.[0]?.url
              ? getImageUrl(product.images[0].url)
              : null;

            return (
              <div
                key={item.id}
                className="flex items-center gap-4 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 transition-colors hover:bg-[hsl(var(--muted))]"
              >
                <Link
                  href={`/products/${product?.slug || product?.id}`}
                  className="relative h-16 w-16 shrink-0 overflow-hidden rounded border border-[hsl(var(--border))] bg-[hsl(var(--muted))]"
                >
                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={product?.name || "Product"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Heart className="absolute inset-0 m-auto h-6 w-6 text-[hsl(var(--muted-foreground))]/50" />
                  )}
                </Link>

                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${product?.slug || product?.id}`}
                    className="font-medium hover:text-[hsl(var(--primary))] truncate block"
                  >
                    {product?.name || "Product"}
                  </Link>
                  <p className="text-sm text-[hsl(var(--muted-foreground))]">
                    {product?.category?.name || ""}
                  </p>
                </div>

                <p className="font-semibold text-[hsl(var(--primary))] shrink-0">
                  {formatPrice(product?.price || 0)}
                </p>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="gold"
                    size="sm"
                    onClick={() => handleAddToCart(product)}
                  >
                    <ShoppingBag className="mr-1 h-3.5 w-3.5" />
                    Add to Cart
                  </Button>
                  <button
                    onClick={() => remove(product?.id)}
                    className="rounded-full p-2 text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--destructive))]"
                    aria-label="Remove from wishlist"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-12 text-center">
          <Heart className="mx-auto mb-4 h-16 w-16 text-[hsl(var(--muted-foreground))]/40" />
          <h2 className="mb-2 text-xl font-semibold">Your Wishlist is Empty</h2>
          <p className="mb-6 text-[hsl(var(--muted-foreground))]">
            Save your favorite items to buy them later.
          </p>
          <Link href="/products">
            <Button variant="gold">Explore Products</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
