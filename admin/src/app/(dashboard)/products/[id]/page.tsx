"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProductForm from "@/components/admin/ProductForm";
import { api } from "@/lib/api";

function mapBackendProduct(p: any) {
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
    category: p.category || { id: p.categoryId, name: "", slug: "", productCount: 0, isActive: true, sortOrder: 0, createdAt: "" },
    categoryId: p.categoryId,
    brand: p.brand,
    brandId: p.brandId,
    images: (p.images || []).map((img: any) => ({ id: img.id, url: img.url, alt: img.alt || "", position: img.sortOrder || 0 })),
    variants: (p.variants || []).map((v: any) => ({ id: v.id, name: v.name, sku: v.sku || "", price: v.price, stock: v.stockQuantity || 0, options: {} })),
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

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [product, setProduct] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.getProduct(id);
        if (response.success && response.data) {
          setProduct(mapBackendProduct(response.data));
        }
      } catch {
        // product not found
      } finally {
        setIsLoading(false);
      }
    };
    if (id) fetchProduct();
  }, [id]);

  const handleSubmit = async (data: any) => {
    setIsSaving(true);
    try {
      await api.updateProduct(id, {
        name: data.name,
        description: data.description,
        shortDescription: data.shortDescription,
        sku: data.sku,
        price: data.price,
        compareAtPrice: data.compareAtPrice || undefined,
        costPrice: data.costPrice || undefined,
        categoryId: data.categoryId || undefined,
        brandId: data.brandId || undefined,
        tags: typeof data.tags === "string" ? data.tags.split(",").map((t: string) => t.trim()).filter(Boolean) : data.tags,
        status: data.status?.toUpperCase(),
        metaTitle: data.seo?.title,
        metaDescription: data.seo?.description,
      });

      if (data.images) {
        for (const img of data.images) {
          if (!img.id) {
            try {
              await api.addProductImage(id, { url: img.url, alt: img.alt || "" });
            } catch {}
          }
        }
      }

      router.push("/products");
    } catch (err) {
      console.error("Failed to update product:", err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Edit Product</h1>
          <p className="text-muted-foreground">Update product information</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : product ? (
        <ProductForm
          initialData={product}
          onSubmit={handleSubmit}
          isLoading={isSaving}
        />
      ) : (
        <p className="text-center text-muted-foreground py-20">Product not found</p>
      )}
    </div>
  );
}
