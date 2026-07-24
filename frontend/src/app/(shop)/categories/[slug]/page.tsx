"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { ProductGrid } from "@/components/product/ProductGrid";
import { ProductSort } from "@/components/product/ProductSort";
import { categoriesApi } from "@/lib/api";
import type { Category, Product, SortOption } from "@/types";

export default function CategoryDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [sort, setSort] = useState<SortOption>("featured");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [catRes, productsRes] = await Promise.all([
          categoriesApi.getBySlug(slug),
          categoriesApi.getProducts(slug, { sort }),
        ]);
        if (catRes.success) setCategory(catRes.data);
        if (productsRes.success) setProducts(productsRes.data);
      } catch {
        setCategory(null);
        setProducts([]);
      } finally {
        setIsLoading(false);
      }
    };
    if (slug) fetchData();
  }, [slug, sort]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Categories", href: "/categories" },
          ...(category ? [{ label: category.name }] : []),
        ]}
      />

      <div className="mb-8">
        {isLoading ? (
          <div className="space-y-2">
            <div className="h-8 w-1/3 animate-pulse rounded bg-[hsl(var(--muted))]" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-[hsl(var(--muted))]" />
          </div>
        ) : (
          <>
            <h1 className="mb-2 font-serif text-4xl font-bold">
              {category?.name}
            </h1>
            {category?.description && (
              <p className="text-[hsl(var(--muted-foreground))]">
                {category.description}
              </p>
            )}
          </>
        )}
      </div>

      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-[hsl(var(--muted-foreground))]">
          {products.length} products
        </p>
        <ProductSort value={sort} onChange={setSort} />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="mb-3 aspect-[3/4] rounded-lg bg-[hsl(var(--muted))]" />
              <div className="mb-2 h-4 w-2/3 rounded bg-[hsl(var(--muted))]" />
              <div className="h-4 w-1/4 rounded bg-[hsl(var(--muted))]" />
            </div>
          ))}
        </div>
      ) : (
        <ProductGrid products={products} />
      )}
    </div>
  );
}
