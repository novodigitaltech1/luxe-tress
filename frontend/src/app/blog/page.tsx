"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Calendar, Clock, User } from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { blogsApi } from "@/lib/api";
import { formatDate, truncateText, getImageUrl } from "@/lib/utils";
import type { Blog } from "@/types";

export default function BlogPage() {
  const [posts, setPosts] = useState<Blog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await blogsApi.getAll();
        if (response.success && response.data) {
          setPosts(response.data);
        }
      } catch {
        setPosts([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPosts();
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Blog" }]} />

      <div className="mb-8 text-center">
        <h1 className="mb-2 font-serif text-4xl font-bold">Our Blog</h1>
        <p className="text-[hsl(var(--muted-foreground))]">
          Tips, trends, and inspiration for your perfect look
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="mb-4 aspect-[16/9] rounded-lg bg-[hsl(var(--muted))]" />
              <div className="mb-2 h-4 w-2/3 rounded bg-[hsl(var(--muted))]" />
              <div className="mb-2 h-3 w-full rounded bg-[hsl(var(--muted))]" />
              <div className="h-3 w-1/2 rounded bg-[hsl(var(--muted))]" />
            </div>
          ))}
        </div>
      ) : posts.length > 0 ? (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, index) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Link
                href={`/blog/${post.slug}`}
                className="group block overflow-hidden rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] transition-all hover:shadow-lg hover:shadow-[hsl(var(--primary)/0.1)]"
              >
                <div className="relative aspect-[16/9] overflow-hidden">
                  {post.coverImage ? (
                    <Image
                      src={getImageUrl(post.coverImage)}
                      alt={post.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-[hsl(var(--primary))]/10 to-[hsl(var(--accent))]/10">
                      <span className="font-serif text-4xl font-bold gold-text">LT</span>
                    </div>
                  )}
                </div>
                <div className="p-6">
                  {post.category && (
                    <span className="mb-2 inline-block rounded-full bg-[hsl(var(--primary))]/10 px-3 py-1 text-xs font-medium text-[hsl(var(--primary))]">
                      {post.category}
                    </span>
                  )}
                  <h2 className="mb-2 font-serif text-xl font-bold group-hover:text-[hsl(var(--primary))]">
                    {post.title}
                  </h2>
                  <p className="mb-4 text-sm text-[hsl(var(--muted-foreground))]">
                    {truncateText(post.excerpt, 120)}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-[hsl(var(--muted-foreground))]">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(post.createdAt)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {Math.ceil(post.content.split(" ").length / 200)} min read
                    </span>
                  </div>
                </div>
              </Link>
            </motion.article>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center">
          <p className="text-[hsl(var(--muted-foreground))]">
            No blog posts available yet. Check back soon!
          </p>
        </div>
      )}
    </div>
  );
}
