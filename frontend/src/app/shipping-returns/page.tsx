"use client";

import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { cmsApi } from "@/lib/api";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";

export default function ShippingReturnsPage() {
  const [page, setPage] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cmsApi
      .getBySlug("shipping-returns")
      .then((res) => {
        if (res.data) setPage(res.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!page) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-muted-foreground">404</h1>
          <p className="mt-2 text-muted-foreground">Page not found</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: page.title }]}
      />
      <div className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="mb-6 text-4xl font-bold">{page.title}</h1>
        {page.excerpt && (
          <p className="mb-8 text-lg text-muted-foreground">{page.excerpt}</p>
        )}
        <div
          className="prose prose-lg prose-gray max-w-none prose-headings:font-serif prose-p:text-muted-foreground prose-p:leading-relaxed"
          dangerouslySetInnerHTML={{ __html: page.content }}
        />
      </div>
    </div>
  );
}
