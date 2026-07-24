"use client";

import { useState, useEffect } from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { cmsApi } from "@/lib/api";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";

function FAQItem({
  question,
  answer,
}: {
  question: string;
  answer: string;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-[hsl(var(--border))]">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between py-4 text-left"
      >
        <span className="pr-4 font-medium">{question}</span>
        <ChevronDown
          className={cn(
            "h-5 w-5 flex-shrink-0 transition-transform",
            isOpen && "rotate-180"
          )}
        />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <p className="pb-4 text-[hsl(var(--muted-foreground))]">{answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FAQPage() {
  const [page, setPage] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [faqSections, setFaqSections] = useState<{ category: string; items: { question: string; answer: string }[] }[]>([]);

  useEffect(() => {
    cmsApi
      .getBySlug("faq")
      .then((res) => {
        if (res.data) {
          setPage(res.data);
          parseFaqContent(res.data.content);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const parseFaqContent = (html: string) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    const sections: { category: string; items: { question: string; answer: string }[] }[] = [];

    let currentCategory = "";
    let currentItems: { question: string; answer: string }[] = [];

    const elements = doc.body.children;
    for (let i = 0; i < elements.length; i++) {
      const el = elements[i];
      const tag = el.tagName.toLowerCase();

      if (tag === "h2" || tag === "h3") {
        if (currentCategory && currentItems.length > 0) {
          sections.push({ category: currentCategory, items: currentItems });
        }
        currentCategory = el.textContent?.trim() || "";
        currentItems = [];
      } else if (tag === "h4" || tag === "strong" || tag === "b") {
        const question = el.textContent?.trim() || "";
        const nextEl = elements[i + 1];
        if (nextEl && nextEl.tagName.toLowerCase() !== "h2" && nextEl.tagName.toLowerCase() !== "h3") {
          const answer = nextEl.textContent?.trim() || "";
          currentItems.push({ question, answer });
          i++;
        }
      } else if (tag === "p" && !currentCategory) {
        currentCategory = "General";
        currentItems.push({
          question: el.querySelector("strong,b")?.textContent?.trim() || "",
          answer: el.textContent?.replace(el.querySelector("strong,b")?.textContent || "", "").trim() || "",
        });
      }
    }

    if (currentCategory && currentItems.length > 0) {
      sections.push({ category: currentCategory, items: currentItems });
    }

    if (sections.length === 0 && html) {
      sections.push({ category: "FAQ", items: [{ question: "Information", answer: html.replace(/<[^>]*>/g, " ").trim() }] });
    }

    setFaqSections(sections);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "FAQ" }]} />

      <div className="mb-12 text-center">
        <h1 className="mb-2 font-serif text-4xl font-bold">
          {page?.title || "Frequently Asked Questions"}
        </h1>
        <p className="text-[hsl(var(--muted-foreground))]">
          {page?.excerpt || "Find answers to common questions about our products and services"}
        </p>
      </div>

      <div className="space-y-12">
        {faqSections.map((section) => (
          <div key={section.category}>
            <h2 className="mb-4 font-serif text-2xl font-bold">
              {section.category}
            </h2>
            <div>
              {section.items.map((item) => (
                <FAQItem
                  key={item.question}
                  question={item.question}
                  answer={item.answer}
                />
              ))}
            </div>
          </div>
        ))}

        {faqSections.length === 0 && page?.content && (
          <div
            className="prose prose-lg prose-gray max-w-none"
            dangerouslySetInnerHTML={{ __html: page.content }}
          />
        )}
      </div>

      <div className="mt-16 rounded-2xl bg-[hsl(var(--card))] p-8 text-center">
        <h2 className="mb-2 font-serif text-2xl font-bold">
          Still Have Questions?
        </h2>
        <p className="mb-4 text-[hsl(var(--muted-foreground))]">
          Our support team is here to help
        </p>
        <a
          href="/contact"
          className="inline-flex h-11 items-center justify-center rounded-md bg-[hsl(var(--primary))] px-6 text-sm font-medium text-[hsl(var(--primary-foreground))] hover:bg-[hsl(var(--primary)/0.9)]"
        >
          Contact Support
        </a>
      </div>
    </div>
  );
}
