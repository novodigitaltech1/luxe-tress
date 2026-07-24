"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { SearchBar } from "@/components/search/SearchBar";
import { ProductGrid } from "@/components/product/ProductGrid";
import { ProductSort } from "@/components/product/ProductSort";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { searchApi } from "@/lib/api";
import type { Product, SortOption } from "@/types";

function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [totalResults, setTotalResults] = useState(0);
  const [sort, setSort] = useState<SortOption>("featured");

  useEffect(() => {
    const performSearch = async () => {
      if (!query) {
        setProducts([]);
        return;
      }
      setIsLoading(true);
      try {
        const response = await searchApi.search({ q: query, sort });
        if (response.success && response.data) {
          setProducts(response.data.products || []);
          setTotalResults(response.data.total || 0);
        }
      } catch {
        setProducts([]);
      } finally {
        setIsLoading(false);
      }
    };
    performSearch();
  }, [query, sort]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Search" }]}
      />

      <div className="mb-8">
        <h1 className="mb-4 font-serif text-3xl font-bold">Search</h1>
        <SearchBar className="max-w-xl" />
      </div>

      {query && (
        <div className="mb-6 flex items-center justify-between">
          <p className="text-[hsl(var(--muted-foreground))]">
            {isLoading
              ? "Searching..."
              : `${totalResults} results for "${query}"`}
          </p>
          <ProductSort value={sort} onChange={setSort} />
        </div>
      )}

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
      ) : products.length > 0 ? (
        <ProductGrid products={products} />
      ) : query ? (
        <div className="py-16 text-center">
          <Search className="mx-auto mb-4 h-12 w-12 text-[hsl(var(--muted-foreground))]" />
          <h2 className="mb-2 text-xl font-semibold">No results found</h2>
          <p className="text-[hsl(var(--muted-foreground))]">
            Try adjusting your search or browse our categories
          </p>
        </div>
      ) : (
        <div className="py-16 text-center">
          <Search className="mx-auto mb-4 h-12 w-12 text-[hsl(var(--muted-foreground))]" />
          <h2 className="mb-2 text-xl font-semibold">Search for products</h2>
          <p className="text-[hsl(var(--muted-foreground))]">
            Find the perfect wig for your style
          </p>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-8">
          <div className="h-8 w-1/3 animate-pulse rounded bg-[hsl(var(--muted))]" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
