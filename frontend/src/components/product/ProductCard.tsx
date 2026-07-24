"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, Eye, Star } from "lucide-react";
import { motion } from "framer-motion";
import { cn, formatPrice, getImageUrl, calculateDiscount } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { toast } from "@/components/ui/Toaster";
import { useWishlist } from "@/hooks/useWishlist";
import { useCart } from "@/hooks/useCart";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const { toggle, isInWishlist } = useWishlist();
  const { addToCart } = useCart();
  const discount = product.compareAtPrice
    ? calculateDiscount(product.price, product.compareAtPrice)
    : 0;
  const inWishlist = isInWishlist(product.id);
  const primaryImage =
    product.images?.find((img) => img.isPrimary) || product.images?.[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative overflow-hidden rounded-lg bg-[hsl(var(--card))] transition-all duration-300 group-hover:shadow-lg group-hover:shadow-[hsl(var(--primary)/0.1)]">
        {/* Image */}
        <Link href={`/products/${product.slug}`} className="block aspect-[3/4] overflow-hidden">
          <div className="relative h-full w-full">
            {primaryImage ? (
              <Image
                src={getImageUrl(primaryImage.url)}
                alt={primaryImage.alt || product.name}
                fill
                className={cn(
                  "object-cover transition-transform duration-500",
                  isHovered && "scale-110"
                )}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[hsl(var(--muted))]">
                <span className="text-[hsl(var(--muted-foreground))]">No Image</span>
              </div>
            )}
          </div>
        </Link>

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1">
          {discount > 0 && <Badge variant="sale">-{discount}%</Badge>}
          {product.isNewArrival && <Badge variant="new">New</Badge>}
        </div>

        {/* Actions */}
        <div
          className={cn(
            "absolute right-3 top-3 flex flex-col gap-2 transition-opacity duration-300",
            isHovered ? "opacity-100" : "opacity-0"
          )}
        >
          <button
            onClick={(e) => {
              e.preventDefault();
              toggle(product);
              toast(inWishlist ? "Removed from wishlist" : "Added to wishlist", "success");
            }}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-md transition-all hover:bg-[hsl(var(--primary))] hover:text-white",
              inWishlist
                ? "bg-[hsl(var(--primary))] text-white"
                : "text-[hsl(var(--foreground))]"
            )}
            aria-label="Add to wishlist"
          >
            <Heart className="h-4 w-4" fill={inWishlist ? "currentColor" : "none"} />
          </button>
          <Link
            href={`/products/${product.slug}`}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[hsl(var(--foreground))] shadow-md transition-all hover:bg-[hsl(var(--primary))] hover:text-white"
            aria-label="Quick view"
          >
            <Eye className="h-4 w-4" />
          </Link>
          <button
            onClick={(e) => {
              e.preventDefault();
              addToCart(product, 1);
              toast("Added to cart!", "success");
            }}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[hsl(var(--foreground))] shadow-md transition-all hover:bg-[hsl(var(--primary))] hover:text-white"
            aria-label="Add to cart"
          >
            <ShoppingBag className="h-4 w-4" />
          </button>
        </div>

        {/* Product Info */}
        <div className="p-4">
          <Link href={`/products/${product.slug}`}>
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-[hsl(var(--primary))]">
              {product.brand?.name}
            </p>
            <h3 className="mb-2 line-clamp-2 text-sm font-medium text-[hsl(var(--foreground))] group-hover:text-[hsl(var(--primary))]">
              {product.name}
            </h3>
          </Link>

          {/* Rating */}
          <div className="mb-2 flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "h-3 w-3",
                  i < Math.floor(product.averageRating || 0)
                    ? "fill-[hsl(var(--primary))] text-[hsl(var(--primary))]"
                    : "text-[hsl(var(--muted))]"
                )}
              />
            ))}
            <span className="ml-1 text-xs text-[hsl(var(--muted-foreground))]">
              ({product.reviewCount || 0})
            </span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-[hsl(var(--primary))]">
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-sm text-[hsl(var(--muted-foreground))] line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
