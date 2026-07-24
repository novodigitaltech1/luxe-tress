import Link from "next/link";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  href?: string;
  linkText?: string;
  className?: string;
}

export function SectionHeader({
  title,
  subtitle,
  href,
  linkText = "View All",
  className,
}: SectionHeaderProps) {
  return (
    <div className={`mb-8 flex items-end justify-between ${className || ""}`}>
      <div>
        <h2 className="font-serif text-2xl font-bold text-[hsl(var(--foreground))] md:text-3xl">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-2 text-[hsl(var(--muted-foreground))]">
            {subtitle}
          </p>
        )}
      </div>
      {href && (
        <Link
          href={href}
          className="text-sm font-medium text-[hsl(var(--primary))] hover:underline"
        >
          {linkText}
        </Link>
      )}
    </div>
  );
}
