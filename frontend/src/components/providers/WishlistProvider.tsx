"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { WishlistItem } from "@/types";

const WISHLIST_STORAGE_KEY = "luxe-tress-wishlist";

function getStoredWishlist(): WishlistItem[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return [];
}

interface WishlistContextValue {
  items: WishlistItem[];
  isLoading: boolean;
  isInitialized: boolean;
  count: number;
  add: (product: WishlistItem["product"]) => Promise<void>;
  remove: (productId: string) => Promise<void>;
  toggle: (product: WishlistItem["product"]) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
  clear: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    setItems(getStoredWishlist());
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && isInitialized) {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, isInitialized]);

  const add = useCallback(async (product: WishlistItem["product"]) => {
    setIsLoading(true);
    try {
      const newItem: WishlistItem = {
        id: `wishlist-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        product,
        productId: product.id,
        createdAt: new Date().toISOString(),
      };
      setItems((prev) => {
        if (prev.some((item) => item.productId === product.id)) return prev;
        return [...prev, newItem];
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const remove = useCallback(async (productId: string) => {
    setIsLoading(true);
    try {
      setItems((prev) => prev.filter((item) => item.productId !== productId));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const toggle = useCallback(
    async (product: WishlistItem["product"]) => {
      if (isInWishlist(product.id)) {
        await remove(product.id);
      } else {
        await add(product);
      }
    },
    [add, remove, items]
  );

  const isInWishlist = useCallback(
    (productId: string) => {
      return items.some((item) => item.productId === productId);
    },
    [items]
  );

  const clear = useCallback(async () => {
    setIsLoading(true);
    try {
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <WishlistContext.Provider
      value={{
        items,
        isLoading,
        isInitialized,
        count: items.length,
        add,
        remove,
        toggle,
        isInWishlist,
        clear,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
