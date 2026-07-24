"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { slidersApi } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";

interface Slide {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  buttonText?: string;
  buttonLink?: string;
  image?: string;
  mobileImage?: string;
  titleColor?: string;
  subtitleColor?: string;
  descriptionColor?: string;
  isActive: boolean;
  sortOrder: number;
}

const fallbackSlides: Slide[] = [
  {
    id: "1",
    title: "Elevate Your Style",
    subtitle: "Premium Collection",
    description:
      "Discover our curated collection of premium wigs crafted with the finest materials. Luxury quality, unmatched elegance.",
    buttonText: "Shop Now",
    buttonLink: "/products",
    image: "",
    isActive: true,
    sortOrder: 0,
  },
];

export function HeroSlider() {
  const [slides, setSlides] = useState<Slide[]>(fallbackSlides);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    slidersApi
      .getHome()
      .then((res) => {
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          setSlides(res.data);
        }
      })
      .catch(() => {});
  }, []);

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next, slides.length]);

  const slide = slides[current];
  if (!slide) return null;

  return (
    <section className="relative flex h-[600px] items-center overflow-hidden bg-gradient-to-br from-[hsl(var(--color-cream-100))] via-[hsl(var(--color-gold-50))] to-[hsl(var(--color-cream-100))]">
      <AnimatePresence mode="wait">
        <motion.div
          key={slide.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0"
        >
          {slide.image && (
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: `url(${getImageUrl(slide.image)})` }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 opacity-30">
        {!slide.image && (
          <>
            <div className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-[hsl(var(--primary))]/10 blur-3xl" />
            <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-[hsl(var(--accent))]/10 blur-3xl" />
          </>
        )}
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-12 w-full">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ duration: 0.5 }}
            >
              {slide.subtitle && (
                <p
                  className="mb-4 text-sm font-medium uppercase tracking-[0.2em]"
                  style={{ color: slide.subtitleColor || "hsl(var(--primary))" }}
                >
                  {slide.subtitle}
                </p>
              )}
              <h1
                className="mb-6 font-serif text-4xl font-bold leading-tight md:text-5xl lg:text-6xl"
                style={{ color: slide.titleColor || "hsl(var(--foreground))" }}
              >
                {slide.title.split(" ").map((word, i) => {
                  const isLast =
                    i === slide.title.split(" ").length - 1;
                  return isLast ? (
                    <span key={i} className="gold-text">
                      {word}{" "}
                    </span>
                  ) : (
                    <span key={i}>{word} </span>
                  );
                })}
              </h1>
              {slide.description && (
                <p
                  className="mb-8 max-w-lg text-lg"
                  style={{ color: slide.descriptionColor || "hsl(var(--muted-foreground))" }}
                >
                  {slide.description}
                </p>
              )}
              {slide.buttonText && (
                <Link href={slide.buttonLink || "/products"}>
                  <Button size="lg" variant="gold">
                    {slide.buttonText}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              )}
            </motion.div>
          </AnimatePresence>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="hidden lg:block"
          >
            {!slide.image ? (
              <div className="relative aspect-square rounded-full bg-gradient-to-br from-[hsl(var(--primary))]/15 to-[hsl(var(--accent))]/15 p-8">
                <div className="flex h-full w-full items-center justify-center rounded-full bg-[hsl(var(--color-cream-200))]/80">
                  <span className="font-serif text-6xl font-bold gold-text">LT</span>
                </div>
              </div>
            ) : (
              <div className="relative aspect-[4/3] max-h-[350px] overflow-hidden rounded-2xl">
                <img
                  src={getImageUrl(slide.mobileImage || slide.image)}
                  alt={slide.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {slides.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-colors hover:bg-white/30"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={next}
            className="absolute right-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-colors hover:bg-white/30"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`h-2 rounded-full transition-all ${
                  i === current
                    ? "w-8 bg-[hsl(var(--primary))]"
                    : "w-2 bg-white/40 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
