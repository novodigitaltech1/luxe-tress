"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface FilterOption {
  label: string;
  value: string;
  count?: number;
}

interface ProductFiltersProps {
  categories: FilterOption[];
  brands: FilterOption[];
  colors: { name: string; value: string }[];
  selectedFilters: Record<string, string | number | string[] | boolean | undefined>;
  onFilterChange: (key: string, value: string | number | string[] | boolean | undefined) => void;
  onClearAll: () => void;
}

function FilterSection({
  title,
  children,
  defaultOpen = true,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-[hsl(var(--border))] py-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between"
      >
        <span className="font-serif text-sm font-semibold">
          {title}
        </span>
        {isOpen ? (
          <ChevronUp className="h-4 w-4" />
        ) : (
          <ChevronDown className="h-4 w-4" />
        )}
      </button>
      {isOpen && <div className="mt-3">{children}</div>}
    </div>
  );
}

export function ProductFilters({
  categories,
  brands,
  colors,
  selectedFilters,
  onFilterChange,
  onClearAll,
}: ProductFiltersProps) {
  const [priceRange, setPriceRange] = useState({ min: 0, max: 500 });

  const hasActiveFilters = Object.values(selectedFilters).some(
    (v) => v !== undefined && v !== "" && v !== false
  );

  return (
    <div className="space-y-0 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-2">
        <h3 className="font-serif text-lg font-bold">Filters</h3>
        {hasActiveFilters && (
          <button
            onClick={onClearAll}
            className="flex items-center gap-1 text-xs text-[hsl(var(--primary))] hover:underline"
          >
            <X className="h-3 w-3" />
            Clear All
          </button>
        )}
      </div>

      {/* Categories */}
      <FilterSection title="Category">
        <div className="space-y-2">
          {categories.map((cat) => (
            <label
              key={cat.value}
              className="flex cursor-pointer items-center gap-2"
            >
              <input
                type="checkbox"
                checked={
                  (selectedFilters.category as string) === cat.value
                }
                onChange={() =>
                  onFilterChange(
                    "category",
                    (selectedFilters.category as string) === cat.value
                      ? undefined
                      : cat.value
                  )
                }
                className="h-4 w-4 rounded border-[hsl(var(--border))] accent-[hsl(var(--primary))]"
              />
              <span className="text-sm text-[hsl(var(--foreground))]">
                {cat.label}
              </span>
              {cat.count !== undefined && (
                <span className="ml-auto text-xs text-[hsl(var(--muted-foreground))]">
                  ({cat.count})
                </span>
              )}
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Brands */}
      <FilterSection title="Brand">
        <div className="space-y-2">
          {brands.map((brand) => (
            <label
              key={brand.value}
              className="flex cursor-pointer items-center gap-2"
            >
              <input
                type="checkbox"
                checked={(selectedFilters.brand as string) === brand.value}
                onChange={() =>
                  onFilterChange(
                    "brand",
                    (selectedFilters.brand as string) === brand.value
                      ? undefined
                      : brand.value
                  )
                }
                className="h-4 w-4 rounded border-[hsl(var(--border))] accent-[hsl(var(--primary))]"
              />
              <span className="text-sm text-[hsl(var(--foreground))]">
                {brand.label}
              </span>
              {brand.count !== undefined && (
                <span className="ml-auto text-xs text-[hsl(var(--muted-foreground))]">
                  ({brand.count})
                </span>
              )}
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Price Range */}
      <FilterSection title="Price Range">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder="Min"
              value={priceRange.min || ""}
              onChange={(e) =>
                setPriceRange({ ...priceRange, min: Number(e.target.value) })
              }
              className="h-9 w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 text-sm"
            />
            <span className="text-[hsl(var(--muted-foreground))]">-</span>
            <input
              type="number"
              placeholder="Max"
              value={priceRange.max || ""}
              onChange={(e) =>
                setPriceRange({ ...priceRange, max: Number(e.target.value) })
              }
              className="h-9 w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 text-sm"
            />
          </div>
          <button
            onClick={() => {
              onFilterChange("minPrice", priceRange.min || undefined);
              onFilterChange("maxPrice", priceRange.max || undefined);
            }}
            className="w-full rounded bg-[hsl(var(--primary))] py-1.5 text-xs font-medium text-[hsl(var(--primary-foreground))] hover:bg-[hsl(var(--primary)/0.9)]"
          >
            Apply
          </button>
        </div>
      </FilterSection>

      {/* Colors */}
      <FilterSection title="Color">
        <div className="flex flex-wrap gap-2">
          {colors.map((color) => (
            <button
              key={color.value}
              onClick={() =>
                onFilterChange(
                  "color",
                  (selectedFilters.color as string) === color.value
                    ? undefined
                    : color.value
                )
              }
              className={cn(
                "h-7 w-7 rounded-full border-2 transition-all",
                (selectedFilters.color as string) === color.value
                  ? "border-[hsl(var(--primary))] ring-2 ring-[hsl(var(--primary))/0.3]"
                  : "border-transparent hover:border-[hsl(var(--muted-foreground))]"
              )}
              style={{ backgroundColor: color.value }}
              title={color.name}
              aria-label={color.name}
            />
          ))}
        </div>
      </FilterSection>

      {/* Rating */}
      <FilterSection title="Rating">
        <div className="space-y-2">
          {[4, 3, 2, 1].map((rating) => (
            <label
              key={rating}
              className="flex cursor-pointer items-center gap-2"
            >
              <input
                type="radio"
                name="rating"
                checked={(selectedFilters.rating as number) === rating}
                onChange={() =>
                  onFilterChange(
                    "rating",
                    (selectedFilters.rating as number) === rating
                      ? undefined
                      : rating
                  )
                }
                className="h-4 w-4 accent-[hsl(var(--primary))]"
              />
              <div className="flex items-center">
                {Array.from({ length: 5 }).map((_, i) => (
                  <svg
                    key={i}
                    className={cn(
                      "h-4 w-4",
                      i < rating
                        ? "fill-[hsl(var(--primary))] text-[hsl(var(--primary))]"
                        : "text-[hsl(var(--muted))]"
                    )}
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
                <span className="ml-1 text-xs text-[hsl(var(--muted-foreground))]">
                  & Up
                </span>
              </div>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Availability */}
      <FilterSection title="Availability">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={selectedFilters.inStock as boolean || false}
            onChange={() =>
              onFilterChange(
                "inStock",
                selectedFilters.inStock ? undefined : true
              )
            }
            className="h-4 w-4 rounded border-[hsl(var(--border))] accent-[hsl(var(--primary))]"
          />
          <span className="text-sm text-[hsl(var(--foreground))]">
            In Stock Only
          </span>
        </label>
      </FilterSection>
    </div>
  );
}
