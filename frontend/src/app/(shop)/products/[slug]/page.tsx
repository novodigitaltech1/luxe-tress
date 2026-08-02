"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Heart,
  ShoppingBag,
  Star,
  Minus,
  Plus,
  Truck,
  RotateCcw,
  ShieldCheck,
  ZoomIn,
} from "lucide-react";
import { cn, formatPrice, getImageUrl, calculateDiscount } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { SectionHeader } from "@/components/common/SectionHeader";
import { ProductGrid } from "@/components/product/ProductGrid";
import { productsApi } from "@/lib/api";
import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/useWishlist";
import { toast } from "@/components/ui/Toaster";
import type { Product } from "@/types";

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const [isLoading, setIsLoading] = useState(true);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const { addToCart } = useCart();
  const { toggle, isInWishlist } = useWishlist();

  useEffect(() => {
    const fetchProduct = async () => {
      setIsLoading(true);
      try {
        const response = await productsApi.getBySlug(slug);
        if (response.success && response.data) {
          setProduct(response.data);
          const related = await productsApi.getRelated(slug);
          if (related.success) setRelatedProducts(related.data);
        }
      } catch {
        setProduct(null);
      } finally {
        setIsLoading(false);
      }
    };
    if (slug) fetchProduct();
  }, [slug]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="animate-pulse">
            <div className="aspect-square rounded-lg bg-[hsl(var(--muted))]" />
          </div>
          <div className="space-y-4 animate-pulse">
            <div className="h-4 w-1/4 rounded bg-[hsl(var(--muted))]" />
            <div className="h-8 w-3/4 rounded bg-[hsl(var(--muted))]" />
            <div className="h-4 w-1/3 rounded bg-[hsl(var(--muted))]" />
            <div className="h-10 w-1/4 rounded bg-[hsl(var(--muted))]" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center">
        <h1 className="mb-4 font-serif text-3xl font-bold">Product Not Found</h1>
        <Link href="/products">
          <Button variant="outline">Back to Products</Button>
        </Link>
      </div>
    );
  }

  const discount = product.compareAtPrice
    ? calculateDiscount(product.price, product.compareAtPrice)
    : 0;
  const inWishlist = isInWishlist(product.id);
  const variant = product.variants?.find((v) => v.id === selectedVariant);

  const handleAddToCart = () => {
    addToCart(product, quantity, variant || undefined);
    toast("Added to cart!", "success");
  };

  const handleImageMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Products", href: "/products" },
          { label: product.name },
        ]}
      />

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image Gallery */}
        <div className="self-start lg:sticky lg:top-8">
          <div
            className={cn(
              "relative mb-4 aspect-square overflow-hidden rounded-lg bg-[hsl(var(--muted))]",
              product.images && product.images.length > 0 && "cursor-zoom-in"
            )}
            onMouseEnter={() => product.images && product.images.length > 0 && setIsZoomed(true)}
            onMouseLeave={() => setIsZoomed(false)}
            onMouseMove={handleImageMouseMove}
          >
            {product.images && product.images.length > 0 ? (
              <Image
                src={getImageUrl(product.images[selectedImage]?.url)}
                alt={product.images[selectedImage]?.alt || product.name}
                fill
                className={cn(
                  "object-cover object-left-top",
                  isZoomed
                    ? "scale-[2]"
                    : "transition-transform duration-300"
                )}
                style={{
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                }}
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <span className="text-[hsl(var(--muted-foreground))]">No Image</span>
              </div>
            )}
            {product.images && product.images.length > 0 && (
              <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/50 px-3 py-1.5 text-xs text-white backdrop-blur-sm">
                <ZoomIn className="h-3.5 w-3.5" />
                Hover to zoom
              </div>
            )}
            {discount > 0 && (
              <div className="absolute left-4 top-4">
                <Badge variant="sale">-{discount}%</Badge>
              </div>
            )}
          </div>
          {product.images && product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.map((image, index) => (
                <button
                  key={image.id}
                  onClick={() => setSelectedImage(index)}
                  className={cn(
                    "relative aspect-square overflow-hidden rounded-md border-2 transition-all",
                    selectedImage === index
                      ? "border-[hsl(var(--primary))]"
                      : "border-transparent hover:border-[hsl(var(--muted-foreground))]"
                  )}
                >
                  <Image
                    src={getImageUrl(image.url)}
                    alt={image.alt}
                    fill
                    className="object-cover object-left-top"
                    sizes="100px"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          <p className="mb-2 text-sm font-medium uppercase tracking-wider text-[hsl(var(--primary))]">
            {product.brand?.name}
          </p>
          <h1 className="mb-3 font-serif text-3xl font-bold">{product.name}</h1>

          {/* Rating */}
          <div className="mb-4 flex items-center gap-2">
            <div className="flex">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "h-5 w-5",
                    i < Math.floor(product.averageRating || 0)
                      ? "fill-[hsl(var(--primary))] text-[hsl(var(--primary))]"
                      : "text-[hsl(var(--muted))]"
                  )}
                />
              ))}
            </div>
            <span className="text-sm text-[hsl(var(--muted-foreground))]">
              ({product.reviewCount || 0} reviews)
            </span>
          </div>

          {/* Price */}
          <div className="mb-6 flex items-center gap-3">
            <span className="text-3xl font-bold text-[hsl(var(--primary))]">
              {formatPrice(variant?.price || product.price)}
            </span>
            {(variant?.compareAtPrice || product.compareAtPrice) && (
              <span className="text-lg text-[hsl(var(--muted-foreground))] line-through">
                {formatPrice(variant?.compareAtPrice || product.compareAtPrice!)}
              </span>
            )}
          </div>

          {/* Description */}
          <p className="mb-6 text-[hsl(var(--muted-foreground))]">
            {product.shortDescription || product.description}
          </p>

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <div className="mb-6">
              <h3 className="mb-3 text-sm font-semibold">Select Variant</h3>
              <div className="flex flex-wrap gap-2">
                {product.variants
                  .filter((v) => v.isActive)
                  .map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariant(v.id)}
                      className={cn(
                        "rounded-md border px-4 py-2 text-sm transition-all",
                        selectedVariant === v.id
                          ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))]"
                          : "border-[hsl(var(--border))] hover:border-[hsl(var(--muted-foreground))]"
                      )}
                    >
                      {v.name}
                    </button>
                  ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="mb-6">
            <h3 className="mb-3 text-sm font-semibold">Quantity</h3>
            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-md border border-[hsl(var(--border))]">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="flex h-10 w-10 items-center justify-center hover:bg-[hsl(var(--muted))]"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center text-sm font-medium">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="flex h-10 w-10 items-center justify-center hover:bg-[hsl(var(--muted))]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <span className="text-sm text-[hsl(var(--muted-foreground))]">
                {(product.inventory?.[0]?.quantity ?? 0) > 0
                  ? `${product.inventory?.[0]?.quantity} in stock`
                  : "Out of stock"}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="mb-8 flex gap-3">
            <Button
              variant="gold"
              size="lg"
              className="flex-1"
              onClick={handleAddToCart}
              disabled={(product.inventory?.[0]?.quantity ?? 0) <= 0}
            >
              <ShoppingBag className="mr-2 h-5 w-5" />
              Add to Cart
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                toggle(product);
                toast(inWishlist ? "Removed from wishlist" : "Added to wishlist", "success");
              }}
              className={cn(inWishlist && "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))])")}
            >
              <Heart
                className="h-5 w-5"
                fill={inWishlist ? "currentColor" : "none"}
              />
            </Button>
          </div>

          {/* Features */}
          <div className="grid grid-cols-3 gap-4 rounded-lg border border-[hsl(var(--border))] p-4">
            <div className="flex flex-col items-center text-center">
              <Truck className="mb-1 h-5 w-5 text-[hsl(var(--primary))]" />
              <span className="text-xs">Free Shipping</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <RotateCcw className="mb-1 h-5 w-5 text-[hsl(var(--primary))]" />
              <span className="text-xs">30-Day Returns</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <ShieldCheck className="mb-1 h-5 w-5 text-[hsl(var(--primary))]" />
              <span className="text-xs">Quality Guarantee</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-16">
        <div className="flex gap-8 border-b border-[hsl(var(--border))]">
          {["description", "reviews", "shipping"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "border-b-2 pb-4 text-sm font-medium capitalize transition-colors",
                activeTab === tab
                  ? "border-[hsl(var(--primary))] text-[hsl(var(--primary))]"
                  : "border-transparent text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="py-8">
          {activeTab === "description" && (
            <div className="prose prose-invert max-w-none">
              <p className="whitespace-pre-line text-[hsl(var(--muted-foreground))]">
                {product.description}
              </p>
            </div>
          )}

          {activeTab === "reviews" && (
            <div>
              {product.reviews && product.reviews.length > 0 ? (
                <div className="space-y-6">
                  {product.reviews.map((review) => (
                    <div
                      key={review.id}
                      className="rounded-lg border border-[hsl(var(--border))] p-4"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{review.title}</h4>
                          <div className="flex items-center gap-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={cn(
                                  "h-3 w-3",
                                  i < review.rating
                                    ? "fill-[hsl(var(--primary))] text-[hsl(var(--primary))]"
                                    : "text-[hsl(var(--muted))]"
                                )}
                              />
                            ))}
                          </div>
                        </div>
                        {review.isVerified && (
                          <Badge variant="success">Verified Purchase</Badge>
                        )}
                      </div>
                      <p className="text-sm text-[hsl(var(--muted-foreground))]">
                        {review.comment}
                      </p>
                      <p className="mt-2 text-xs text-[hsl(var(--muted-foreground))]">
                        By {review.user?.firstName} on{" "}
                        {new Date(review.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-[hsl(var(--muted-foreground))]">
                  No reviews yet. Be the first to review this product!
                </p>
              )}
            </div>
          )}

          {activeTab === "shipping" && (
            <div className="space-y-4 text-[hsl(var(--muted-foreground))]">
              <div>
                <h4 className="mb-1 font-semibold text-[hsl(var(--foreground))]">
                  Shipping Information
                </h4>
                <p>
                  Free standard shipping on orders over $100. Express shipping
                  available at checkout.
                </p>
              </div>
              <div>
                <h4 className="mb-1 font-semibold text-[hsl(var(--foreground))]">
                  Returns & Exchanges
                </h4>
                <p>
                  We offer a 30-day return policy. Items must be in original
                  condition with tags attached.
                </p>
              </div>
              <div>
                <h4 className="mb-1 font-semibold text-[hsl(var(--foreground))]">
                  Delivery Time
                </h4>
                <p>
                  Standard: 5-7 business days
                  <br />
                  Express: 2-3 business days
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16">
          <SectionHeader title="You May Also Like" />
          <ProductGrid products={relatedProducts.slice(0, 4)} />
        </section>
      )}
    </div>
  );
}
