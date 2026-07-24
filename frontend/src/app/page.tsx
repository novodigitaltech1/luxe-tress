"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Truck,
  ShieldCheck,
  RotateCcw,
  Headphones,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SectionHeader } from "@/components/common/SectionHeader";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGrid } from "@/components/product/ProductGrid";
import { HeroSlider } from "@/components/common/HeroSlider";
import { cn, formatPrice, getImageUrl } from "@/lib/utils";
import { productsApi, categoriesApi } from "@/lib/api";
import type { Product, Category } from "@/types";

const fadeIn = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 },
};

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } },
};

const trustBadges = [
  {
    icon: Truck,
    title: "Free Shipping",
    description: "On orders over $100",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payment",
    description: "100% secure checkout",
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    description: "30-day return policy",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    description: "Dedicated support team",
  },
];

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featured, newArrivals, bestSellers, cats] = await Promise.all([
          productsApi.getFeatured(),
          productsApi.getNewArrivals(),
          productsApi.getBestSellers(),
          categoriesApi.getAll(),
        ]);
        if (featured.success) setFeaturedProducts(featured.data);
        if (newArrivals.success) setNewArrivals(newArrivals.data);
        if (bestSellers.success) setBestSellers(bestSellers.data);
        if (cats.success) setCategories(cats.data);
      } catch {
        // Use fallback data
        setFeaturedProducts([
          {
            id: "1",
            name: "Luxury Lace Front Wig - Natural Black",
            slug: "luxury-lace-front-natural-black",
            description: "Premium human hair lace front wig",
            shortDescription: "Premium lace front wig",
            price: 189.99,
            compareAtPrice: 249.99,
            sku: "LT-001",
            inventory: { quantity: 15, lowStockThreshold: 5 },
            status: 'ACTIVE',
            isFeatured: true,
            isNewArrival: true,
            isBestSeller: true,
            tags: ["lace front", "human hair"],
            images: [],
            variants: [],
            category: { id: "1", name: "Lace Front Wigs", slug: "lace-front-wigs", isActive: true, sortOrder: 1, productCount: 0, createdAt: "", updatedAt: "" },
            categoryId: "1",
            brand: { id: "1", name: "Luxe Collection", slug: "luxe-collection", isActive: true, createdAt: "", updatedAt: "" },
            brandId: "1",
            reviews: [],
            averageRating: 4.8,
            reviewCount: 124,
            createdAt: "",
            updatedAt: "",
          },
          {
            id: "2",
            name: "Full Lace Wig - Body Wave",
            slug: "full-lace-body-wave",
            description: "Full lace wig with body wave pattern",
            shortDescription: "Full lace body wave wig",
            price: 219.99,
            compareAtPrice: 299.99,
            sku: "LT-002",
            inventory: { quantity: 10, lowStockThreshold: 5 },
            status: 'ACTIVE',
            isFeatured: true,
            isNewArrival: false,
            isBestSeller: true,
            tags: ["full lace", "body wave"],
            images: [],
            variants: [],
            category: { id: "2", name: "Full Lace Wigs", slug: "full-lace-wigs", isActive: true, sortOrder: 2, productCount: 0, createdAt: "", updatedAt: "" },
            categoryId: "2",
            brand: { id: "1", name: "Luxe Collection", slug: "luxe-collection", isActive: true, createdAt: "", updatedAt: "" },
            brandId: "1",
            reviews: [],
            averageRating: 4.9,
            reviewCount: 89,
            createdAt: "",
            updatedAt: "",
          },
          {
            id: "3",
            name: "Kinky Straight Wig - 22 Inches",
            slug: "kinky-straight-22",
            description: "Beautiful kinky straight texture",
            shortDescription: "Kinky straight wig",
            price: 159.99,
            sku: "LT-003",
            inventory: { quantity: 20, lowStockThreshold: 5 },
            status: 'ACTIVE',
            isFeatured: true,
            isNewArrival: true,
            isBestSeller: false,
            tags: ["kinky straight", "22 inch"],
            images: [],
            variants: [],
            category: { id: "1", name: "Lace Front Wigs", slug: "lace-front-wigs", isActive: true, sortOrder: 1, productCount: 0, createdAt: "", updatedAt: "" },
            categoryId: "1",
            brand: { id: "2", name: "Natural Glam", slug: "natural-glam", isActive: true, createdAt: "", updatedAt: "" },
            brandId: "2",
            reviews: [],
            averageRating: 4.7,
            reviewCount: 56,
            createdAt: "",
            updatedAt: "",
          },
          {
            id: "4",
            name: "Curly Bob Wig - Glueless",
            slug: "curly-bob-glueless",
            description: "Easy wear curly bob wig",
            shortDescription: "Curly bob wig",
            price: 129.99,
            compareAtPrice: 169.99,
            sku: "LT-004",
            inventory: { quantity: 25, lowStockThreshold: 5 },
            status: 'ACTIVE',
            isFeatured: true,
            isNewArrival: false,
            isBestSeller: true,
            tags: ["curly", "bob", "glueless"],
            images: [],
            variants: [],
            category: { id: "3", name: "Bob Wigs", slug: "bob-wigs", isActive: true, sortOrder: 3, productCount: 0, createdAt: "", updatedAt: "" },
            categoryId: "3",
            brand: { id: "2", name: "Natural Glam", slug: "natural-glam", isActive: true, createdAt: "", updatedAt: "" },
            brandId: "2",
            reviews: [],
            averageRating: 4.6,
            reviewCount: 203,
            createdAt: "",
            updatedAt: "",
          },
        ]);
        setNewArrivals([
          {
            id: "5",
            name: "Deep Wave Wig - Pre-Plucked",
            slug: "deep-wave-pre-plucked",
            description: "Pre-plucked deep wave wig",
            shortDescription: "Deep wave wig",
            price: 199.99,
            sku: "LT-005",
            inventory: { quantity: 12, lowStockThreshold: 5 },
            status: 'ACTIVE',
            isFeatured: false,
            isNewArrival: true,
            isBestSeller: false,
            tags: ["deep wave", "pre-plucked"],
            images: [],
            variants: [],
            category: { id: "1", name: "Lace Front Wigs", slug: "lace-front-wigs", isActive: true, sortOrder: 1, productCount: 0, createdAt: "", updatedAt: "" },
            categoryId: "1",
            brand: { id: "1", name: "Luxe Collection", slug: "luxe-collection", isActive: true, createdAt: "", updatedAt: "" },
            brandId: "1",
            reviews: [],
            averageRating: 4.5,
            reviewCount: 12,
            createdAt: "",
            updatedAt: "",
          },
          {
            id: "6",
            name: "Straight Lace Front - 26 Inches",
            slug: "straight-lace-front-26",
            description: "Long straight lace front wig",
            shortDescription: "Straight lace front",
            price: 249.99,
            sku: "LT-006",
            inventory: { quantity: 8, lowStockThreshold: 5 },
            status: 'ACTIVE',
            isFeatured: false,
            isNewArrival: true,
            isBestSeller: false,
            tags: ["straight", "lace front", "26 inch"],
            images: [],
            variants: [],
            category: { id: "1", name: "Lace Front Wigs", slug: "lace-front-wigs", isActive: true, sortOrder: 1, productCount: 0, createdAt: "", updatedAt: "" },
            categoryId: "1",
            brand: { id: "1", name: "Luxe Collection", slug: "luxe-collection", isActive: true, createdAt: "", updatedAt: "" },
            brandId: "1",
            reviews: [],
            averageRating: 4.8,
            reviewCount: 5,
            createdAt: "",
            updatedAt: "",
          },
        ]);
        setBestSellers([
          {
            id: "7",
            name: "Water Wave Wig - Glueless",
            slug: "water-wave-glueless",
            description: "Popular water wave texture",
            shortDescription: "Water wave wig",
            price: 179.99,
            compareAtPrice: 229.99,
            sku: "LT-007",
            inventory: { quantity: 30, lowStockThreshold: 5 },
            status: 'ACTIVE',
            isFeatured: true,
            isNewArrival: false,
            isBestSeller: true,
            tags: ["water wave", "glueless"],
            images: [],
            variants: [],
            category: { id: "1", name: "Lace Front Wigs", slug: "lace-front-wigs", isActive: true, sortOrder: 1, productCount: 0, createdAt: "", updatedAt: "" },
            categoryId: "1",
            brand: { id: "2", name: "Natural Glam", slug: "natural-glam", isActive: true, createdAt: "", updatedAt: "" },
            brandId: "2",
            reviews: [],
            averageRating: 4.9,
            reviewCount: 342,
            createdAt: "",
            updatedAt: "",
          },
        ]);
        setCategories([
          { id: "1", name: "Lace Front Wigs", slug: "lace-front-wigs", description: "Our most popular category", icon: "👑", isActive: true, sortOrder: 1, productCount: 4, createdAt: "", updatedAt: "" },
          { id: "2", name: "Full Lace Wigs", slug: "full-lace-wigs", description: "Versatile full lace options", icon: "✨", isActive: true, sortOrder: 2, productCount: 4, createdAt: "", updatedAt: "" },
          { id: "3", name: "Human Hair Wigs", slug: "human-hair-wigs", description: "Premium human hair options", icon: "💇", isActive: true, sortOrder: 3, productCount: 4, createdAt: "", updatedAt: "" },
          { id: "4", name: "Synthetic Wigs", slug: "synthetic-wigs", description: "Affordable synthetic styles", icon: "💎", isActive: true, sortOrder: 4, productCount: 4, createdAt: "", updatedAt: "" },
          { id: "5", name: "Curly Wigs", slug: "curly-wigs", description: "Beautiful curly textures", icon: "🌀", isActive: true, sortOrder: 5, productCount: 4, createdAt: "", updatedAt: "" },
          { id: "6", name: "Straight Wigs", slug: "straight-wigs", description: "Sleek straight styles", icon: "💫", isActive: true, sortOrder: 6, productCount: 4, createdAt: "", updatedAt: "" },
          { id: "7", name: "Wavy Wigs", slug: "wavy-wigs", description: "Natural wavy patterns", icon: "🌊", isActive: true, sortOrder: 7, productCount: 4, createdAt: "", updatedAt: "" },
          { id: "8", name: "Bob Wigs", slug: "bob-wigs", description: "Chic and stylish bob wigs", icon: "💇‍♀️", isActive: true, sortOrder: 8, productCount: 4, createdAt: "", updatedAt: "" },
          { id: "9", name: "Long Wigs", slug: "long-wigs", description: "Flowing long styles", icon: "💃", isActive: true, sortOrder: 9, productCount: 4, createdAt: "", updatedAt: "" },
          { id: "10", name: "Short Wigs", slug: "short-wigs", description: "Cute short cuts", icon: "✂️", isActive: true, sortOrder: 10, productCount: 4, createdAt: "", updatedAt: "" },
          { id: "11", name: "Color Wigs", slug: "color-wigs", description: "Bold and vibrant colors", icon: "🎨", isActive: true, sortOrder: 11, productCount: 4, createdAt: "", updatedAt: "" },
          { id: "12", name: "Accessories", slug: "accessories", description: "Wig care essentials", icon: "🪮", isActive: true, sortOrder: 12, productCount: 5, createdAt: "", updatedAt: "" },
        ]);
      }
    };
    fetchData();
  }, []);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setIsSubscribed(true);
      setEmail("");
      setTimeout(() => setIsSubscribed(false), 3000);
    }
  };

  return (
    <div className="flex flex-col">
      <HeroSlider />

      {/* Trust Badges */}
      <section className="border-b border-[hsl(var(--border))] bg-[hsl(var(--card))]">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <motion.div
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid grid-cols-2 gap-6 md:grid-cols-4"
          >
            {trustBadges.map((badge) => (
              <motion.div
                key={badge.title}
                variants={fadeIn}
                className="flex flex-col items-center text-center"
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[hsl(var(--primary))]/10">
                  <badge.icon className="h-6 w-6 text-[hsl(var(--primary))]" />
                </div>
                <h3 className="text-sm font-semibold">{badge.title}</h3>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">
                  {badge.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeader
            title="Shop by Category"
            subtitle="Find the perfect style for every occasion"
            href="/categories"
          />
          <motion.div
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6"
          >
            {categories.map((category) => (
              <motion.div key={category.id} variants={fadeIn}>
                <Link
                  href={`/categories/${category.slug}`}
                  className="group flex flex-col items-center rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 text-center transition-all hover:border-[hsl(var(--primary))] hover:shadow-lg hover:shadow-[hsl(var(--primary)/0.1)]"
                >
                  <span className="mb-3 text-4xl">{category.icon || "✨"}</span>
                  <h3 className="text-sm font-semibold group-hover:text-[hsl(var(--primary))]">
                    {category.name}
                  </h3>
                  {category.productCount !== undefined && (
                    <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">
                      {category.productCount} items
                    </p>
                  )}
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="bg-[hsl(var(--card))] py-16">
          <div className="mx-auto max-w-7xl px-4">
            <SectionHeader
              title="Featured Collection"
              subtitle="Handpicked styles just for you"
              href="/products?isFeatured=true"
            />
            <ProductGrid products={featuredProducts.slice(0, 4)} />
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4">
            <SectionHeader
              title="New Arrivals"
              subtitle="The latest additions to our collection"
              href="/products?sort=newest"
            />
            <ProductGrid products={newArrivals.slice(0, 4)} />
          </div>
        </section>
      )}

      {/* Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="bg-[hsl(var(--card))] py-16">
          <div className="mx-auto max-w-7xl px-4">
            <SectionHeader
              title="Best Sellers"
              subtitle="Our most loved styles"
              href="/products?isBestSeller=true"
            />
            <ProductGrid products={bestSellers.slice(0, 4)} />
          </div>
        </section>
      )}

      {/* Newsletter */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-[hsl(var(--color-warm-800))] to-[hsl(var(--color-warm-900))] p-8 md:p-12">
            <div className="grid items-center gap-8 md:grid-cols-2">
              <div>
                <h2 className="mb-2 font-serif text-3xl font-bold text-[hsl(var(--color-cream-100))]">
                  Join the <span className="gold-text">Luxe</span> Club
                </h2>
                <p className="text-[hsl(var(--color-warm-300))]">
                  Subscribe for exclusive offers, new arrivals, and styling tips.
                  Get 20% off your first order!
                </p>
              </div>
              <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="border-[hsl(var(--color-warm-600))] bg-[hsl(var(--color-warm-700))] text-[hsl(var(--color-cream-100))] placeholder:text-[hsl(var(--color-warm-400))]"
                />
                <Button type="submit" variant="gold">
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
            {isSubscribed && (
              <p className="mt-4 text-sm text-green-400">
                Thank you for subscribing! Check your email for your welcome gift.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
