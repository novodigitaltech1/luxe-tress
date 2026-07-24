"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Eye, Edit, Trash2, Calendar, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import DataTable, { type Column } from "@/components/admin/DataTable";
import { formatDate, getStatusColor } from "@/lib/utils";

const mockPosts = [
  { id: "1", title: "Top 10 Hair Care Tips for Summer", slug: "top-10-hair-care-tips", excerpt: "Discover the best tips to keep your hair healthy and beautiful during the summer months.", content: "", author: { id: "a1", name: "Admin", email: "admin@luxetress.com", role: "admin" as const, createdAt: "2026-01-01" }, category: "Hair Care", tags: ["hair care", "summer", "tips"], status: "published" as const, publishedAt: "2026-01-10T10:00:00Z", views: 1245, createdAt: "2026-01-08", updatedAt: "2026-01-10" },
  { id: "2", title: "How to Choose the Right Hair Extension", slug: "how-to-choose-hair-extension", excerpt: "A comprehensive guide to selecting the perfect hair extensions for your needs.", content: "", author: { id: "a1", name: "Admin", email: "admin@luxetress.com", role: "admin" as const, createdAt: "2026-01-01" }, category: "Guides", tags: ["extensions", "guide", "shopping"], status: "published" as const, publishedAt: "2026-01-12T10:00:00Z", views: 892, createdAt: "2026-01-11", updatedAt: "2026-01-12" },
  { id: "3", title: "New Year Sale: Up to 30% Off", slug: "new-year-sale", excerpt: "Celebrate the new year with our biggest sale of the season!", content: "", author: { id: "a1", name: "Admin", email: "admin@luxetress.com", role: "admin" as const, createdAt: "2026-01-01" }, category: "Promotions", tags: ["sale", "new year", "discount"], status: "published" as const, publishedAt: "2026-01-01T00:00:00Z", views: 3456, createdAt: "2025-12-28", updatedAt: "2026-01-01" },
  { id: "4", title: "Behind the Scenes: Our Manufacturing Process", slug: "behind-the-scenes", excerpt: "Take a look at how we create our premium hair products.", content: "", author: { id: "a1", name: "Admin", email: "admin@luxetress.com", role: "admin" as const, createdAt: "2026-01-01" }, category: "Company", tags: ["behind the scenes", "manufacturing", "quality"], status: "draft" as const, publishedAt: undefined, views: 0, createdAt: "2026-01-14", updatedAt: "2026-01-14" },
  { id: "5", title: "Styling Ideas for Body Wave Hair", slug: "styling-ideas-body-wave", excerpt: "Get inspired with these gorgeous styling ideas for body wave hair.", content: "", author: { id: "a1", name: "Admin", email: "admin@luxetress.com", role: "admin" as const, createdAt: "2026-01-01" }, category: "Styling", tags: ["styling", "body wave", "ideas"], status: "draft" as const, publishedAt: undefined, views: 0, createdAt: "2026-01-15", updatedAt: "2026-01-15" },
];

export default function BlogsPage() {
  const router = useRouter();

  const columns: Column<typeof mockPosts[0]>[] = [
    {
      key: "title",
      title: "Title",
      sortable: true,
      render: (_, row) => (
        <div>
          <p className="font-medium">{row.title}</p>
          <p className="text-xs text-muted-foreground line-clamp-1">{row.excerpt}</p>
        </div>
      ),
    },
    {
      key: "category",
      title: "Category",
      render: (value) => <Badge variant="outline">{value as string}</Badge>,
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
    {
      key: "views",
      title: "Views",
      sortable: true,
      render: (value) => <span className="text-muted-foreground">{(value as number).toLocaleString()}</span>,
    },
    {
      key: "publishedAt",
      title: "Published",
      sortable: true,
      render: (value) => (
        <span className="text-muted-foreground">
          {value ? formatDate(value as string) : "Not published"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Blog Posts</h1>
          <p className="text-muted-foreground">Manage your blog content</p>
        </div>
        <Button onClick={() => router.push("/blogs/new")}>
          <Plus className="mr-2 h-4 w-4" />
          New Post
        </Button>
      </div>

      <DataTable
        data={mockPosts}
        columns={columns}
        searchable
        searchPlaceholder="Search posts..."
        searchKeys={["title", "category"]}
        onView={(row) => router.push(`/blogs/${row.id}`)}
        onEdit={(row) => router.push(`/blogs/${row.id}`)}
        onDelete={(row) => {}}
        pageSize={10}
      />
    </div>
  );
}
