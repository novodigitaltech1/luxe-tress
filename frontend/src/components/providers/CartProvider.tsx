"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { CartItem, Cart } from "@/types";

const CART_STORAGE_KEY = "luxe-tress-cart";

function getStoredCart(): Cart {
  if (typeof window === "undefined") {
    return { id: "guest", items: [], subtotal: 0, tax: 0, shipping: 0, total: 0 };
  }
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return { id: "guest", items: [], subtotal: 0, tax: 0, shipping: 0, total: 0 };
}

function calculateCartTotals(items: CartItem[]): Omit<Cart, "id" | "items"> {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.08;
  const shipping = subtotal > 100 ? 0 : 9.99;
  const total = subtotal + tax + shipping;
  return { subtotal, tax, shipping, total };
}

interface CartContextValue {
  cart: Cart;
  items: CartItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  isLoading: boolean;
  addToCart: (product: CartItem["product"], quantity?: number, variant?: CartItem["variant"]) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  getCartTotal: () => number;
  getCartCount: () => number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart>(getStoredCart);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    }
  }, [cart]);

  const addToCart = useCallback(
    async (product: CartItem["product"], quantity: number = 1, variant?: CartItem["variant"]) => {
      setIsLoading(true);
      try {
        setCart((prev) => {
          const existingIndex = prev.items.findIndex(
            (item) => item.productId === product.id && item.variantId === variant?.id
          );

          let newItems: CartItem[];
          if (existingIndex >= 0) {
            newItems = prev.items.map((item, index) =>
              index === existingIndex
                ? { ...item, quantity: item.quantity + quantity }
                : item
            );
          } else {
            const newItem: CartItem = {
              id: `cart-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              productId: product.id,
              product,
              variantId: variant?.id,
              variant,
              quantity,
              price: variant?.price || product.price,
            };
            newItems = [...prev.items, newItem];
          }

          const totals = calculateCartTotals(newItems);
          return { ...prev, items: newItems, ...totals };
        });
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const removeFromCart = useCallback(async (itemId: string) => {
    setIsLoading(true);
    try {
      setCart((prev) => {
        const newItems = prev.items.filter((item) => item.id !== itemId);
        const totals = calculateCartTotals(newItems);
        return { ...prev, items: newItems, ...totals };
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateQuantity = useCallback(async (itemId: string, quantity: number) => {
    if (quantity < 1) return;
    setIsLoading(true);
    try {
      setCart((prev) => {
        const newItems = prev.items.map((item) =>
          item.id === itemId ? { ...item, quantity } : item
        );
        const totals = calculateCartTotals(newItems);
        return { ...prev, items: newItems, ...totals };
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearCart = useCallback(async () => {
    setIsLoading(true);
    try {
      setCart({
        id: "guest",
        items: [],
        subtotal: 0,
        tax: 0,
        shipping: 0,
        total: 0,
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getCartTotal = useCallback(() => cart.total, [cart.total]);

  const getCartCount = useCallback(
    () => cart.items.reduce((sum, item) => sum + item.quantity, 0),
    [cart.items]
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        items: cart.items,
        subtotal: cart.subtotal,
        tax: cart.tax,
        shipping: cart.shipping,
        total: cart.total,
        isLoading,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getCartTotal,
        getCartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
