"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Award, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getStatusColor } from "@/lib/utils";

const mockBrands = [
  { id: "1", name: "Luxe Tress", slug: "luxe-tress", description: "Premium quality hair products", logo: "https://placehold.co/48x48/6366f1/ffffff?text=LT", website: "https://luxetress.com", productCount: 60, isActive: true, createdAt: "2026-01-01" },
  { id: "2", name: "Pure Silk", slug: "pure-silk", description: "Natural silk hair products", logo: "https://placehold.co/48x48/10b981/ffffff?text=PS", website: "https://puresilk.com", productCount: 35, isActive: true, createdAt: "2026-01-01" },
  { id: "3", name: "Natural Glow", slug: "natural-glow", description: "Organic hair care line", logo: "https://placehold.co/48x48/f59e0b/ffffff?text=NG", website: "https://naturalglow.com", productCount: 22, isActive: true, createdAt: "2026-01-01" },
  { id: "4", name: "Elite Hair", slug: "elite-hair", description: "Professional grade extensions", logo: "https://placehold.co/48x48/ec4899/ffffff?text=EH", website: "https://elitehair.com", productCount: 18, isActive: false, createdAt: "2026-01-01" },
];

export default function BrandsPage() {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Brands</h1>
          <p className="text-muted-foreground">Manage your product brands</p>
        </div>
        <Button onClick={() => router.push("/brands/new")}>
          <Plus className="mr-2 h-4 w-4" />
          Add Brand
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {mockBrands.map((brand) => (
          <Card key={brand.id} className="transition-shadow hover:shadow-md">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg">
                  <img
                    src={brand.logo}
                    alt={brand.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{brand.name}</h3>
                    <Badge variant="secondary" className={getStatusColor(brand.isActive ? "active" : "archived")}>
                      {brand.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{brand.description}</p>
                  <div className="mt-3 flex items-center gap-4 text-sm">
                    <span className="text-muted-foreground">{brand.productCount} products</span>
                    {brand.website && (
                      <a
                        href={brand.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-primary hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Website
                      </a>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => router.push(`/brands/${brand.id}`)}
                >
                  Edit
                </Button>
                <Button variant="outline" size="sm" className="text-destructive">
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
