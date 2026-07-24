"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { cmsApi } from "@/lib/api";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";

export default function CMSPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [page, setPage] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    cmsApi
      .getBySlug(slug)
      .then((res) => {
        if (res.data) setPage(res.data);
        else setError("Page not found");
      })
      .catch(() => setError("Page not found"))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-muted-foreground">404</h1>
          <p className="mt-2 text-muted-foreground">{error || "Page not found"}</p>
        </div>
      </div>
    );
  }

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: page.title },
  ];

  return (
    <div>
      <Breadcrumbs items={breadcrumbItems} />

      <div className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="mb-6 text-4xl font-bold">{page.title}</h1>
        {page.excerpt && (
          <p className="mb-8 text-lg text-muted-foreground">{page.excerpt}</p>
        )}
        <div
          className="prose prose-lg prose-gray max-w-none
            prose-headings:font-serif prose-headings:text-foreground
            prose-p:text-muted-foreground prose-p:leading-relaxed
            prose-a:text-primary prose-a:no-underline hover:prose-a:underline
            prose-strong:text-foreground
            prose-img:rounded-xl
            prose-blockquote:border-l-primary prose-blockquote:text-muted-foreground"
          dangerouslySetInnerHTML={{ __html: page.content }}
        />
      </div>
    </div>
  );
}
