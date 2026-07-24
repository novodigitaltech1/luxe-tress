"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { cmsApi } from "@/lib/api";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";

export default function AboutPage() {
  const [page, setPage] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cmsApi
      .getBySlug("about")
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
      <div>
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "About Us" }]}
        />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-muted-foreground">404</h1>
            <p className="mt-2 text-muted-foreground">Page not found</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "About Us" }]}
      />

      <section className="relative overflow-hidden bg-gradient-to-br from-[hsl(var(--color-warm-100))] to-[hsl(var(--color-cream-100))] py-24">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mx-auto max-w-3xl text-center">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 font-serif text-4xl font-bold text-[hsl(var(--foreground))] md:text-5xl"
            >
              {page.title}
            </motion.h1>
            {page.excerpt && (
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-lg text-[hsl(var(--muted-foreground))]"
              >
                {page.excerpt}
              </motion.p>
            )}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-4xl px-4">
          <div
            className="prose prose-lg prose-gray max-w-none
              prose-headings:font-serif prose-headings:text-[hsl(var(--foreground))]
              prose-p:text-[hsl(var(--muted-foreground))] prose-p:leading-relaxed
              prose-a:text-[hsl(var(--primary))] prose-strong:text-[hsl(var(--foreground))]
              prose-img:rounded-xl"
            dangerouslySetInnerHTML={{ __html: page.content }}
          />
        </div>
      </section>

      <section className="bg-gradient-to-r from-[hsl(var(--color-warm-800))] to-[hsl(var(--color-warm-900))] py-16">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="mb-4 font-serif text-3xl font-bold text-[hsl(var(--color-cream-100))]">
            Ready to Elevate Your Style?
          </h2>
          <p className="mb-8 text-[hsl(var(--color-warm-300))]">
            Explore our curated collection and find the perfect wig for your
            unique style.
          </p>
          <a
            href="/products"
            className="inline-flex h-12 items-center justify-center rounded-md bg-gradient-to-r from-[#d4a017] to-[#b8860b] px-8 text-sm font-semibold text-[#0d0d0d] hover:from-[#b8860b] hover:to-[#d4a017]"
          >
            Shop Now
          </a>
        </div>
      </section>
    </div>
  );
}
