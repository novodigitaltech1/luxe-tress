"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import DataTable, { type Column } from "@/components/admin/DataTable";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";

interface CMSPage {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  isPublished: boolean;
  updatedAt: string;
}

export default function CMSPagesPage() {
  const router = useRouter();
  const [pages, setPages] = useState<CMSPage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    try {
      const res = await api.getCMSPages({ pageSize: 100 });
      if (res.success) {
        const pages = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setPages(pages);
      }
    } catch (err) {
      console.error("Failed to load CMS pages:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (page: CMSPage) => {
    if (!confirm(`Delete "${page.title}"?`)) return;
    try {
      await api.deleteCMSPage(page.id);
      fetchPages();
    } catch (err) {
      console.error("Failed to delete:", err);
    }
  };

  const columns: Column<CMSPage>[] = [
    { key: "title", title: "Title", sortable: true },
    { key: "slug", title: "Slug" },
    {
      key: "isPublished",
      title: "Status",
      render: (value) => (
        <Badge variant={value ? "default" : "secondary"}>
          {value ? "Published" : "Draft"}
        </Badge>
      ),
    },
    {
      key: "updatedAt",
      title: "Updated",
      sortable: true,
      render: (value) => (
        <span className="text-muted-foreground">{formatDate(value as string)}</span>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">CMS Pages</h1>
          <p className="text-muted-foreground">Manage pages like About, FAQ, Contact, Privacy Policy</p>
        </div>
        <Button onClick={() => router.push("/cms/new")}>
          <Plus className="mr-2 h-4 w-4" />
          New Page
        </Button>
      </div>

      <DataTable
        data={pages}
        columns={columns}
        searchable
        searchPlaceholder="Search pages..."
        searchKeys={["title", "slug"]}
        onView={(row) => router.push(`/cms/${row.id}`)}
        onEdit={(row) => router.push(`/cms/${row.id}`)}
        onDelete={handleDelete}
        pageSize={20}
      />
    </div>
  );
}
