"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProductForm from "@/components/admin/ProductForm";
import { api } from "@/lib/api";

export default function NewProductPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      const images = data.images || [];
      const response = await api.createProduct({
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
        status: data.status?.toUpperCase() || "ACTIVE",
        metaTitle: data.seo?.title,
        metaDescription: data.seo?.description,
      });

      if (response.success && response.data && images.length > 0) {
        const productId = (response.data as any).id;
        for (const img of images) {
          try {
            await api.addProductImage(productId, { url: img.url, alt: img.alt || "" });
          } catch {}
        }
      }

      router.push("/products");
    } catch (err) {
      console.error("Failed to create product:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Add New Product</h1>
          <p className="text-muted-foreground">Create a new product listing</p>
        </div>
      </div>

      <ProductForm onSubmit={handleSubmit} isLoading={isLoading} />
    </div>
  );
}
