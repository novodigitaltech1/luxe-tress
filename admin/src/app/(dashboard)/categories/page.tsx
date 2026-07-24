"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, ChevronRight, ChevronDown, Pencil, Trash2, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface CategoryNode {
  id: string;
  name: string;
  slug: string;
  productCount: number;
  isActive: boolean;
  children?: CategoryNode[];
}

const mockCategories: CategoryNode[] = [
  {
    id: "1",
    name: "Hair Extensions",
    slug: "hair-extensions",
    productCount: 45,
    isActive: true,
    children: [
      { id: "1a", name: "Silk Extensions", slug: "silk-extensions", productCount: 15, isActive: true },
      { id: "1b", name: "Synthetic Extensions", slug: "synthetic-extensions", productCount: 30, isActive: true },
    ],
  },
  {
    id: "2",
    name: "Frontals",
    slug: "frontals",
    productCount: 28,
    isActive: true,
    children: [
      { id: "2a", name: "Lace Frontals", slug: "lace-frontals", productCount: 20, isActive: true },
      { id: "2b", name: "Full Frontals", slug: "full-frontals", productCount: 8, isActive: true },
    ],
  },
  {
    id: "3",
    name: "Closures",
    slug: "closures",
    productCount: 15,
    isActive: true,
  },
  {
    id: "4",
    name: "Wigs",
    slug: "wigs",
    productCount: 35,
    isActive: true,
    children: [
      { id: "4a", name: "Full Lace Wigs", slug: "full-lace-wigs", productCount: 20, isActive: true },
      { id: "4b", name: "Lace Front Wigs", slug: "lace-front-wigs", productCount: 15, isActive: true },
    ],
  },
  {
    id: "5",
    name: "Clip-ins",
    slug: "clip-ins",
    productCount: 12,
    isActive: true,
  },
  {
    id: "6",
    name: "Accessories",
    slug: "accessories",
    productCount: 21,
    isActive: false,
  },
];

function CategoryTree({
  categories,
  level = 0,
}: {
  categories: CategoryNode[];
  level?: number;
}) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(["1", "2", "4"]));
  const router = useRouter();

  const toggleExpand = (id: string) => {
    const newSet = new Set(expandedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setExpandedIds(newSet);
  };

  return (
    <div className={level > 0 ? "ml-6 border-l pl-4" : ""}>
      {categories.map((category) => (
        <div key={category.id} className="py-2">
          <div className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-muted/50">
            <GripVertical className="h-4 w-4 text-muted-foreground/50" />
            {category.children && category.children.length > 0 ? (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => toggleExpand(category.id)}
              >
                {expandedIds.has(category.id) ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </Button>
            ) : (
              <div className="w-6" />
            )}
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{category.name}</span>
                {!category.isActive && (
                  <Badge variant="secondary" className="text-xs">
                    Hidden
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {category.productCount} products
              </p>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => router.push(`/categories/${category.id}`)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
          {expandedIds.has(category.id) && category.children && (
            <CategoryTree categories={category.children} level={level + 1} />
          )}
        </div>
      ))}
    </div>
  );
}

export default function CategoriesPage() {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Categories</h1>
          <p className="text-muted-foreground">Organize your products into categories</p>
        </div>
        <Button onClick={() => router.push("/categories/new")}>
          <Plus className="mr-2 h-4 w-4" />
          Add Category
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Category Tree</CardTitle>
        </CardHeader>
        <CardContent>
          <CategoryTree categories={mockCategories} />
        </CardContent>
      </Card>
    </div>
  );
}
