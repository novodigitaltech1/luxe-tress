"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, Package, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import DataTable, { type Column } from "@/components/admin/DataTable";
import { formatCurrency, getStatusColor, getImageUrl } from "@/lib/utils";
import { api } from "@/lib/api";
import type { Product } from "@/types";

function mapBackendProduct(p: any): Product {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    sku: p.sku || "",
    description: p.description || "",
    shortDescription: p.shortDescription || "",
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    costPrice: p.costPrice,
    category: p.category || { id: p.categoryId, name: "Unknown", slug: "unknown", productCount: 0, isActive: true, sortOrder: 0, createdAt: "" },
    categoryId: p.categoryId,
    brand: p.brand,
    brandId: p.brandId,
    images: (p.images || []).map((img: any) => ({ id: img.id, url: img.url, alt: img.alt || "", position: img.sortOrder || 0 })),
    variants: (p.variants || []).map((v: any) => ({ id: v.id, name: v.name, sku: v.sku || "", price: v.price, stock: v.stockQuantity || 0, options: {}, image: v.image })),
    stock: p.inventory?.quantity ?? 0,
    lowStockThreshold: p.inventory?.lowStockThreshold ?? 5,
    status: (p.status || "ACTIVE").toLowerCase() as "active" | "draft" | "archived",
    tags: Array.isArray(p.tags) ? p.tags : (typeof p.tags === "string" ? p.tags.split(",").map((t: string) => t.trim()) : []),
    seo: { title: p.metaTitle || "", description: p.metaDescription || "", keywords: p.keywords || [] },
    rating: p.averageRating || 0,
    reviewCount: p.reviewCount || 0,
    salesCount: p.totalSold || 0,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.getProducts({ page: 1, pageSize: 100 });
        if (response.success && response.data) {
          const paginated = response.data as any;
          const items = paginated.data || paginated;
          if (Array.isArray(items)) {
            setProducts(items.map(mapBackendProduct));
          }
        }
      } catch {
        setProducts([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const columns: Column<Product>[] = [
    {
      key: "image",
      title: "Image",
      render: (_, row) => (
        <div className="h-10 w-10 overflow-hidden rounded-lg bg-muted">
          {row.images[0]?.url ? (
            <img
              src={getImageUrl(row.images[0].url)}
              alt={row.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
              {row.name.charAt(0)}
            </div>
          )}
        </div>
      ),
      className: "w-16",
    },
    {
      key: "name",
      title: "Name",
      sortable: true,
      render: (_, row) => (
        <div>
          <p className="font-medium">{row.name}</p>
          <p className="text-xs text-muted-foreground">{row.sku}</p>
        </div>
      ),
    },
    {
      key: "price",
      title: "Price",
      sortable: true,
      render: (value) => (
        <div>
          <p className="font-medium">{formatCurrency(value as number)}</p>
          {(value as number) < 100 && (
            <p className="text-xs text-muted-foreground line-through">
              {formatCurrency((value as number) * 1.3)}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "stock",
      title: "Stock",
      sortable: true,
      render: (value) => (
        <span
          className={
            (value as number) <= 5
              ? "font-medium text-destructive"
              : "text-muted-foreground"
          }
        >
          {value as number}
        </span>
      ),
    },
    {
      key: "status",
      title: "Status",
      render: (value) => (
        <Badge variant="secondary" className={getStatusColor(value as string)}>
          {(value as string).charAt(0).toUpperCase() + (value as string).slice(1)}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="text-muted-foreground">Manage your product catalog</p>
        </div>
        <Button onClick={() => router.push("/products/new")}>
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
      <DataTable
        data={products}
        columns={columns}
        searchable
        searchPlaceholder="Search products..."
        searchKeys={["name", "sku"]}
        selectable
        onView={(row) => router.push(`/products/${row.id}`)}
        onEdit={(row) => router.push(`/products/${row.id}`)}
        onDelete={(row) => {
          setProducts(products.filter((p) => p.id !== row.id));
        }}
        onBulkDelete={(rows) => {
          const ids = rows.map((r) => r.id);
          setProducts(products.filter((p) => !ids.includes(p.id)));
        }}
        pageSize={10}
      />
      )}
    </div>
  );
}
