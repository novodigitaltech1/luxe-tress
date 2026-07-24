"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { categoriesApi } from "@/lib/api";
import type { Category } from "@/types";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoriesApi.getAll();
        if (response.success) {
          setCategories(response.data);
        }
      } catch {
        setCategories([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCategories();
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Categories" }]} />

      <div className="mb-8 text-center">
        <h1 className="mb-2 font-serif text-4xl font-bold">Shop by Category</h1>
        <p className="text-[hsl(var(--muted-foreground))]">
          Find the perfect style for every occasion
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[4/3] rounded-xl bg-[hsl(var(--muted))]" />
              <div className="mt-4 h-6 w-1/2 rounded bg-[hsl(var(--muted))]" />
              <div className="mt-2 h-4 w-3/4 rounded bg-[hsl(var(--muted))]" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, index) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Link
                href={`/categories/${category.slug}`}
                className="group block overflow-hidden rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] transition-all hover:shadow-lg hover:shadow-[hsl(var(--primary)/0.1)]"
              >
                <div className="relative aspect-[4/3] bg-gradient-to-br from-[hsl(var(--primary))]/10 to-[hsl(var(--accent))]/10">
                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <span className="text-6xl">{category.icon || "✨"}</span>
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <h2 className="mb-2 font-serif text-xl font-bold group-hover:text-[hsl(var(--primary))]">
                    {category.name}
                  </h2>
                  {category.description && (
                    <p className="mb-2 text-sm text-[hsl(var(--muted-foreground))]">
                      {category.description}
                    </p>
                  )}
                  {category.productCount !== undefined && (
                    <p className="text-xs font-medium text-[hsl(var(--primary))]">
                      {category.productCount} products
                    </p>
                  )}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
