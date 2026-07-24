"use client";

import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { cmsApi } from "@/lib/api";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Mail, Phone, MapPin } from "lucide-react";

export default function ContactPage() {
  const [page, setPage] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cmsApi
      .getBySlug("contact")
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

  return (
    <div>
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Contact Us" }]}
      />

      <div className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="mb-6 text-4xl font-bold">Contact Us</h1>
        <p className="mb-8 text-lg text-muted-foreground">
          We&apos;d love to hear from you. Get in touch with us.
        </p>

        <div className="mb-12 grid gap-6 sm:grid-cols-3">
          <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 text-center">
            <Mail className="mx-auto mb-3 h-8 w-8 text-[hsl(var(--primary))]" />
            <h3 className="mb-1 font-semibold">Email</h3>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              support@luxetress.com
            </p>
          </div>
          <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 text-center">
            <Phone className="mx-auto mb-3 h-8 w-8 text-[hsl(var(--primary))]" />
            <h3 className="mb-1 font-semibold">Phone</h3>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              +1 (800) 555-LUXE
            </p>
          </div>
          <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 text-center">
            <MapPin className="mx-auto mb-3 h-8 w-8 text-[hsl(var(--primary))]" />
            <h3 className="mb-1 font-semibold">Address</h3>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              123 Luxe Avenue, Suite 100
              <br />
              New York, NY 10001
            </p>
          </div>
        </div>

        {page?.content && (
          <div
            className="prose prose-lg prose-gray max-w-none prose-headings:font-serif prose-p:text-[hsl(var(--muted-foreground))] prose-p:leading-relaxed"
            dangerouslySetInnerHTML={{ __html: page.content }}
          />
        )}
      </div>
    </div>
  );
}
