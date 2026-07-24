"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus, Minus, Trash2, ArrowLeft, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { useCart } from "@/hooks/useCart";
import { formatPrice, getImageUrl } from "@/lib/utils";
import { Input } from "@/components/ui/Input";
import { useState } from "react";

export default function CartPage() {
  const {
    items,
    subtotal,
    tax,
    shipping,
    total,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const [couponCode, setCouponCode] = useState("");

  if (items.length === 0) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-7xl flex-col items-center justify-center px-4 py-16">
        <ShoppingBag className="mb-4 h-16 w-16 text-[hsl(var(--muted-foreground))]" />
        <h1 className="mb-2 font-serif text-3xl font-bold">
          Your Cart is Empty
        </h1>
        <p className="mb-6 text-[hsl(var(--muted-foreground))]">
          Looks like you haven&apos;t added anything to your cart yet.
        </p>
        <Link href="/products">
          <Button variant="gold">Start Shopping</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cart" }]} />

      <h1 className="mb-8 font-serif text-3xl font-bold">Shopping Cart</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4"
              >
                <Link
                  href={`/products/${item.product.slug}`}
                  className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-md"
                >
                  <Image
                    src={getImageUrl(item.product.images?.[0]?.url)}
                    alt={item.product.name}
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                </Link>
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <div>
                      <Link
                        href={`/products/${item.product.slug}`}
                        className="font-medium hover:text-[hsl(var(--primary))]"
                      >
                        {item.product.name}
                      </Link>
                      {item.variant && (
                        <p className="text-sm text-[hsl(var(--muted-foreground))]">
                          {item.variant.name}
                        </p>
                      )}
                      <p className="text-sm text-[hsl(var(--muted-foreground))]">
                        SKU: {item.product.sku}
                      </p>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--destructive))]"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center rounded border border-[hsl(var(--border))]">
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                          className="flex h-8 w-8 items-center justify-center hover:bg-[hsl(var(--muted))] disabled:opacity-50"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-10 text-center text-sm">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className="flex h-8 w-8 items-center justify-center hover:bg-[hsl(var(--muted))]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <span className="font-semibold text-[hsl(var(--primary))]">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <Link
              href="/products"
              className="flex items-center gap-2 text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))]"
            >
              <ArrowLeft className="h-4 w-4" />
              Continue Shopping
            </Link>
            <Button variant="outline" size="sm" onClick={clearCart}>
              Clear Cart
            </Button>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6">
            <h2 className="mb-4 font-serif text-xl font-bold">
              Order Summary
            </h2>

            {/* Coupon */}
            <div className="mb-4 flex gap-2">
              <Input
                placeholder="Coupon code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className="h-9"
              />
              <Button variant="outline" size="sm">
                Apply
              </Button>
            </div>

            <div className="space-y-3 border-t border-[hsl(var(--border))] pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-[hsl(var(--muted-foreground))]">
                  Subtotal ({items.length} items)
                </span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[hsl(var(--muted-foreground))]">
                  Shipping
                </span>
                <span>
                  {shipping === 0 ? (
                    <span className="text-green-500">Free</span>
                  ) : (
                    formatPrice(shipping)
                  )}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[hsl(var(--muted-foreground))]">
                  Estimated Tax
                </span>
                <span>{formatPrice(tax)}</span>
              </div>
              <div className="flex justify-between border-t border-[hsl(var(--border))] pt-3 text-lg font-bold">
                <span>Total</span>
                <span className="text-[hsl(var(--primary))]">
                  {formatPrice(total)}
                </span>
              </div>
            </div>

            <Link href="/checkout" className="mt-6 block">
              <Button className="w-full" variant="gold" size="lg">
                Proceed to Checkout
              </Button>
            </Link>

            <p className="mt-4 text-center text-xs text-[hsl(var(--muted-foreground))]">
              Secure checkout powered by Stripe
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
