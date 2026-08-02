"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ProductGrid } from "@/components/product/ProductGrid";
import { ProductFilters } from "@/components/product/ProductFilters";
import { ProductSort } from "@/components/product/ProductSort";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { productsApi, categoriesApi, brandsApi } from "@/lib/api";
import type { Product, Category, Brand, SortOption } from "@/types";

const FALLBACK_PRODUCTS: Product[] = [
  {
    id: "1", name: "Brazilian Virgin Hair Wig - Natural Straight", slug: "brazilian-virgin-hair-natural-straight",
    description: "Premium Brazilian virgin hair wig with natural straight texture.",
    shortDescription: "100% Brazilian virgin hair, natural straight",
    price: 299.99, compareAtPrice: 399.99, sku: "LT-BVH-NS-001", inventory: { quantity: 45, lowStockThreshold: 5 },
    status: 'ACTIVE', isFeatured: true, isNewArrival: true, isBestSeller: true,
    tags: ["human-hair", "brazilian", "straight"], images: [], variants: [],
    category: { id: "1", name: "Human Hair Wigs", slug: "human-hair-wigs", isActive: true, sortOrder: 1, productCount: 0, createdAt: "", updatedAt: "" },
    categoryId: "1",
    brand: { id: "1", name: "LuxeTress Original", slug: "luxetress-original", isActive: true, createdAt: "", updatedAt: "" },
    brandId: "1", reviews: [], averageRating: 4.8, reviewCount: 124, createdAt: "", updatedAt: "",
  },
  {
    id: "2", name: "HD Lace Front Wig - Body Wave", slug: "hd-lace-front-body-wave",
    description: "Invisible HD lace front wig with gorgeous body wave pattern.",
    shortDescription: "HD transparent lace, body wave pattern",
    price: 249.99, compareAtPrice: 329.99, sku: "LT-HDLF-BW-001", inventory: { quantity: 32, lowStockThreshold: 5 },
    status: 'ACTIVE', isFeatured: true, isNewArrival: false, isBestSeller: true,
    tags: ["lace-front", "hd-lace", "body-wave"], images: [], variants: [],
    category: { id: "3", name: "Lace Front Wigs", slug: "lace-front-wigs", isActive: true, sortOrder: 3, productCount: 0, createdAt: "", updatedAt: "" },
    categoryId: "3",
    brand: { id: "2", name: "Crown Glory", slug: "crown-glory", isActive: true, createdAt: "", updatedAt: "" },
    brandId: "2", reviews: [], averageRating: 4.9, reviewCount: 89, createdAt: "", updatedAt: "",
  },
  {
    id: "3", name: "Full Lace Wig - Deep Curly", slug: "full-lace-deep-curly",
    description: "Full lace construction with deep curly pattern.",
    shortDescription: "Full lace cap, deep curly texture",
    price: 349.99, compareAtPrice: 449.99, sku: "LT-FLW-DC-001", inventory: { quantity: 20, lowStockThreshold: 5 },
    status: 'ACTIVE', isFeatured: true, isNewArrival: false, isBestSeller: false,
    tags: ["full-lace", "deep-curly"], images: [], variants: [],
    category: { id: "4", name: "Full Lace Wigs", slug: "full-lace-wigs", isActive: true, sortOrder: 4, productCount: 0, createdAt: "", updatedAt: "" },
    categoryId: "4",
    brand: { id: "3", name: "Natural Beauty", slug: "natural-beauty", isActive: true, createdAt: "", updatedAt: "" },
    brandId: "3", reviews: [], averageRating: 4.7, reviewCount: 67, createdAt: "", updatedAt: "",
  },
  {
    id: "4", name: "Classic Bob Wig - Silky Straight", slug: "classic-bob-silky-straight",
    description: "Timeless bob cut with silky straight texture.",
    shortDescription: "Classic bob, silky straight texture",
    price: 179.99, compareAtPrice: 229.99, sku: "LT-CBW-SS-001", inventory: { quantity: 38, lowStockThreshold: 5 },
    status: 'ACTIVE', isFeatured: false, isNewArrival: true, isBestSeller: true,
    tags: ["bob", "straight"], images: [], variants: [],
    category: { id: "5", name: "Bob Wigs", slug: "bob-wigs", isActive: true, sortOrder: 5, productCount: 0, createdAt: "", updatedAt: "" },
    categoryId: "5",
    brand: { id: "4", name: "Style Queen", slug: "style-queen", isActive: true, createdAt: "", updatedAt: "" },
    brandId: "4", reviews: [], averageRating: 4.6, reviewCount: 203, createdAt: "", updatedAt: "",
  },
  {
    id: "5", name: "Kinky Curly Wig - Natural Texture", slug: "kinky-curly-natural-texture",
    description: "Beautiful kinky curly texture that mimics natural 4C hair.",
    shortDescription: "Kinky curly, natural 4C texture",
    price: 219.99, compareAtPrice: 279.99, sku: "LT-KCW-NT-001", inventory: { quantity: 25, lowStockThreshold: 5 },
    status: 'ACTIVE', isFeatured: true, isNewArrival: false, isBestSeller: false,
    tags: ["curly", "kinky"], images: [], variants: [],
    category: { id: "6", name: "Curly Wigs", slug: "curly-wigs", isActive: true, sortOrder: 6, productCount: 0, createdAt: "", updatedAt: "" },
    categoryId: "6",
    brand: { id: "1", name: "LuxeTress Original", slug: "luxetress-original", isActive: true, createdAt: "", updatedAt: "" },
    brandId: "1", reviews: [], averageRating: 4.8, reviewCount: 56, createdAt: "", updatedAt: "",
  },
  {
    id: "6", name: "Bone Straight Wig - 24 inch Raw Hair", slug: "bone-straight-24-raw",
    description: "Ultra-sleek bone straight texture at 24 inches.",
    shortDescription: "Bone straight 24 inch, raw hair",
    price: 389.99, compareAtPrice: 499.99, sku: "LT-BSW-24-001", inventory: { quantity: 15, lowStockThreshold: 5 },
    status: 'ACTIVE', isFeatured: true, isNewArrival: false, isBestSeller: true,
    tags: ["straight", "bone-straight", "raw"], images: [], variants: [],
    category: { id: "7", name: "Straight Wigs", slug: "straight-wigs", isActive: true, sortOrder: 7, productCount: 0, createdAt: "", updatedAt: "" },
    categoryId: "7",
    brand: { id: "5", name: "Pure Silk", slug: "pure-silk", isActive: true, createdAt: "", updatedAt: "" },
    brandId: "5", reviews: [], averageRating: 4.9, reviewCount: 78, createdAt: "", updatedAt: "",
  },
  {
    id: "7", name: "Beach Wave Wig - Sun-Kissed", slug: "beach-wave-sun-kissed",
    description: "Effortless beach wave texture with sun-kissed highlights.",
    shortDescription: "Beach waves, sun-kissed highlights",
    price: 209.99, compareAtPrice: 279.99, sku: "LT-BWSK-001", inventory: { quantity: 28, lowStockThreshold: 5 },
    status: 'ACTIVE', isFeatured: true, isNewArrival: false, isBestSeller: false,
    tags: ["wavy", "beach-wave"], images: [], variants: [],
    category: { id: "8", name: "Wavy Wigs", slug: "wavy-wigs", isActive: true, sortOrder: 8, productCount: 0, createdAt: "", updatedAt: "" },
    categoryId: "8",
    brand: { id: "4", name: "Style Queen", slug: "style-queen", isActive: true, createdAt: "", updatedAt: "" },
    brandId: "4", reviews: [], averageRating: 4.5, reviewCount: 42, createdAt: "", updatedAt: "",
  },
  {
    id: "8", name: "Ombre Color Wig - Honey Blonde", slug: "ombre-honey-blonde",
    description: "Stunning ombre color from dark roots to honey blonde ends.",
    shortDescription: "Ombre honey blonde, synthetic",
    price: 149.99, compareAtPrice: 199.99, sku: "LT-OCW-HB-001", inventory: { quantity: 40, lowStockThreshold: 5 },
    status: 'ACTIVE', isFeatured: false, isNewArrival: false, isBestSeller: true,
    tags: ["ombre", "color", "blonde"], images: [], variants: [],
    category: { id: "9", name: "Color Wigs", slug: "color-wigs", isActive: true, sortOrder: 9, productCount: 0, createdAt: "", updatedAt: "" },
    categoryId: "9",
    brand: { id: "4", name: "Style Queen", slug: "style-queen", isActive: true, createdAt: "", updatedAt: "" },
    brandId: "4", reviews: [], averageRating: 4.4, reviewCount: 95, createdAt: "", updatedAt: "",
  },
  {
    id: "9", name: "Pixie Cut Wig - Curly Top", slug: "pixie-cut-curly-top",
    description: "Chic pixie cut with curly top texture.",
    shortDescription: "Pixie cut, curly top",
    price: 119.99, compareAtPrice: 159.99, sku: "LT-PCW-CT-001", inventory: { quantity: 35, lowStockThreshold: 5 },
    status: 'ACTIVE', isFeatured: false, isNewArrival: true, isBestSeller: false,
    tags: ["short", "pixie"], images: [], variants: [],
    category: { id: "10", name: "Short Wigs", slug: "short-wigs", isActive: true, sortOrder: 10, productCount: 0, createdAt: "", updatedAt: "" },
    categoryId: "10",
    brand: { id: "4", name: "Style Queen", slug: "style-queen", isActive: true, createdAt: "", updatedAt: "" },
    brandId: "4", reviews: [], averageRating: 4.3, reviewCount: 31, createdAt: "", updatedAt: "",
  },
  {
    id: "10", name: "30 Inch Long Wig - Loose Wave", slug: "30-inch-loose-wave",
    description: "Stunning 30 inch long wig with loose wave pattern.",
    shortDescription: "30 inch, loose wave, human hair",
    price: 379.99, compareAtPrice: 479.99, sku: "LT-LW-30-LW-001", inventory: { quantity: 12, lowStockThreshold: 5 },
    status: 'ACTIVE', isFeatured: true, isNewArrival: false, isBestSeller: false,
    tags: ["long", "loose-wave"], images: [], variants: [],
    category: { id: "11", name: "Long Wigs", slug: "long-wigs", isActive: true, sortOrder: 11, productCount: 0, createdAt: "", updatedAt: "" },
    categoryId: "11",
    brand: { id: "2", name: "Crown Glory", slug: "crown-glory", isActive: true, createdAt: "", updatedAt: "" },
    brandId: "2", reviews: [], averageRating: 4.7, reviewCount: 44, createdAt: "", updatedAt: "",
  },
  {
    id: "11", name: "Peruvian Raw Hair Wig - Kinky Straight", slug: "peruvian-raw-hair-kinky-straight",
    description: "Raw Peruvian hair in a versatile kinky straight texture.",
    shortDescription: "Raw Peruvian hair, kinky straight",
    price: 329.99, compareAtPrice: 429.99, sku: "LT-PRH-KS-001", inventory: { quantity: 18, lowStockThreshold: 5 },
    status: 'ACTIVE', isFeatured: true, isNewArrival: false, isBestSeller: false,
    tags: ["human-hair", "peruvian", "kinky-straight"], images: [], variants: [],
    category: { id: "1", name: "Human Hair Wigs", slug: "human-hair-wigs", isActive: true, sortOrder: 1, productCount: 0, createdAt: "", updatedAt: "" },
    categoryId: "1",
    brand: { id: "2", name: "Crown Glory", slug: "crown-glory", isActive: true, createdAt: "", updatedAt: "" },
    brandId: "2", reviews: [], averageRating: 4.6, reviewCount: 38, createdAt: "", updatedAt: "",
  },
  {
    id: "12", name: "Water Wave Wig - Glueless", slug: "water-wave-glueless",
    description: "Popular water wave texture with glueless wear capability.",
    shortDescription: "Water wave, glueless, easy wear",
    price: 179.99, compareAtPrice: 229.99, sku: "LT-WWG-GL-001", inventory: { quantity: 50, lowStockThreshold: 5 },
    status: 'ACTIVE', isFeatured: true, isNewArrival: false, isBestSeller: true,
    tags: ["curly", "water-wave", "glueless"], images: [], variants: [],
    category: { id: "6", name: "Curly Wigs", slug: "curly-wigs", isActive: true, sortOrder: 6, productCount: 0, createdAt: "", updatedAt: "" },
    categoryId: "6",
    brand: { id: "3", name: "Natural Beauty", slug: "natural-beauty", isActive: true, createdAt: "", updatedAt: "" },
    brandId: "3", reviews: [], averageRating: 4.9, reviewCount: 342, createdAt: "", updatedAt: "",
  },
];

export const dynamic = "force-dynamic";

function ProductsPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [totalProducts, setTotalProducts] = useState(0);

  const [filters, setFilters] = useState<Record<string, string | number | string[] | boolean | undefined>>({
    category: searchParams.get("category") || undefined,
    brand: searchParams.get("brand") || undefined,
    minPrice: searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined,
    maxPrice: searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined,
    color: searchParams.get("color") || undefined,
    rating: searchParams.get("rating") ? Number(searchParams.get("rating")) : undefined,
    inStock: searchParams.get("inStock") === "true" ? true : undefined,
    isBestSeller: searchParams.get("isBestSeller") === "true" ? true : undefined,
    isNew: searchParams.get("isNew") === "true" ? true : undefined,
  });

  const [sort, setSort] = useState<SortOption>(
    (searchParams.get("sort") as SortOption) || "featured"
  );

  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const [cats, brs] = await Promise.all([
          categoriesApi.getAll(),
          brandsApi.getAll(),
        ]);
        if (cats.success) setCategories(cats.data);
        if (brs.success) setBrands(brs.data);
      } catch {
        // fallback
      }
    };
    fetchFilters();
  }, []);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await productsApi.getAll({
        ...filters,
        sort,
        page: 1,
        limit: 24,
      });
      if (response.success && response.data.length > 0) {
        setProducts(response.data);
        setTotalProducts(response.pagination?.total || response.data.length);
      } else {
        setProducts(FALLBACK_PRODUCTS);
        setTotalProducts(FALLBACK_PRODUCTS.length);
      }
    } catch {
      setProducts(FALLBACK_PRODUCTS);
      setTotalProducts(FALLBACK_PRODUCTS.length);
    } finally {
      setIsLoading(false);
    }
  }, [filters, sort]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleFilterChange = (key: string, value: string | number | string[] | boolean | undefined) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleClearAll = () => {
    setFilters({});
    setSort("featured");
    router.push("/products");
  };

  const categoryOptions = categories.map((c) => ({
    label: c.name,
    value: c.slug,
    count: c.productCount,
  }));

  const brandOptions = brands.map((b) => ({
    label: b.name,
    value: b.slug,
    count: b.productCount,
  }));

  const colorOptions = [
    { name: "Black", value: "#000000" },
    { name: "Brown", value: "#6B4423" },
    { name: "Blonde", value: "#D4A574" },
    { name: "Red", value: "#8B0000" },
    { name: "Grey", value: "#808080" },
    { name: "White", value: "#F5F5F5" },
    { name: "Burgundy", value: "#800020" },
    { name: "Auburn", value: "#A52A2A" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Products" }]} />

      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold">All Products</h1>
          <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
            {totalProducts} products found
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            className="md:hidden"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal className="mr-2 h-4 w-4" />
            Filters
          </Button>
          <ProductSort value={sort} onChange={setSort} />
        </div>
      </div>

      <div className="flex gap-8">
        {/* Filters Sidebar */}
        <aside
          className={`${
            showFilters ? "fixed inset-0 z-40 bg-black/50 md:relative md:bg-transparent" : "hidden"
          } md:block md:w-64 md:flex-shrink-0`}
        >
          <div className="relative h-full overflow-y-auto md:static">
            {showFilters && (
              <button
                onClick={() => setShowFilters(false)}
                className="absolute right-4 top-4 z-50 md:hidden"
              >
                <X className="h-5 w-5" />
              </button>
            )}
            <div className={`${showFilters ? "bg-[hsl(var(--background))] p-4 md:p-0" : ""}`}>
              <ProductFilters
                categories={categoryOptions}
                brands={brandOptions}
                colors={colorOptions}
                selectedFilters={filters}
                onFilterChange={handleFilterChange}
                onClearAll={handleClearAll}
              />
            </div>
          </div>
        </aside>

        {/* Products Grid */}
        <div className="flex-1">
          {isLoading ? (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="mb-3 aspect-[3/4] rounded-lg bg-[hsl(var(--muted))]" />
                  <div className="mb-2 h-4 w-2/3 rounded bg-[hsl(var(--muted))]" />
                  <div className="mb-2 h-3 w-1/2 rounded bg-[hsl(var(--muted))]" />
                  <div className="h-4 w-1/4 rounded bg-[hsl(var(--muted))]" />
                </div>
              ))}
            </div>
          ) : (
            <ProductGrid products={products} />
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-8 text-sm text-[hsl(var(--muted-foreground))]">Loading products...</div>}>
      <ProductsPageContent />
    </Suspense>
  );
}
