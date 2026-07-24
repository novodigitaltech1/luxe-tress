import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav className="mb-6 flex items-center space-x-1 text-sm text-[hsl(var(--muted-foreground))]">
      <Link
        href="/"
        className="flex items-center hover:text-[hsl(var(--primary))]"
      >
        <Home className="h-4 w-4" />
      </Link>
      {items.map((item, index) => (
        <span key={index} className="flex items-center space-x-1">
          <ChevronRight className="h-4 w-4" />
          {item.href ? (
            <Link
              href={item.href}
              className="hover:text-[hsl(var(--primary))]"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-[hsl(var(--foreground))]">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
