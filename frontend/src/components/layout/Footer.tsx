"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useMenus } from "@/hooks/useMenus";
import { siteApi } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";
import { getSocialIcon } from "@/lib/social-icons";

export function Footer() {
  const { footerLinks, socialLinks, paymentMethods } = useMenus();
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [siteLogo, setSiteLogo] = useState<{ type: string; text?: string; url?: string } | null>(null);
  const [footerText, setFooterText] = useState("2026 Luxe Tress. All rights reserved.");
  const [footerDescription, setFooterDescription] = useState("Premium quality wigs and hair extensions for the modern woman. Elevate your style with our curated collection.");

  useEffect(() => {
    siteApi.getSettings().then((res) => {
      if (res.success && res.data) {
        if (res.data.logo) setSiteLogo(res.data.logo);
        if (res.data.footerText) setFooterText(res.data.footerText);
        if ((res.data as any).footerDescription) setFooterDescription((res.data as any).footerDescription);
      }
    }).catch(() => {});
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
    <footer className="border-t border-[hsl(var(--border))] bg-[hsl(var(--color-warm-800))]">
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr]">
          {/* About */}
          <div>
            <Link href="/" className="mb-4 block">
              {siteLogo?.type === "image" && siteLogo.url ? (
                <img src={getImageUrl(siteLogo.url)} alt="Logo" className="h-8 object-contain" />
              ) : (
                <h2 className="font-serif text-2xl font-bold">
                  <span className="gold-text">{siteLogo?.text?.split(" ")[0] || "LUXE"}</span>{" "}
                  <span className="text-[hsl(var(--color-cream-100))]">{siteLogo?.text?.split(" ").slice(1).join(" ") || "TRESS"}</span>
                </h2>
              )}
            </Link>
            <p className="mb-6 text-sm leading-relaxed text-[hsl(var(--color-warm-300))]">
              {footerDescription}
            </p>
            <div className="flex space-x-4">
              {socialLinks.map((social) => {
                const IconComponent = getSocialIcon(social.icon);
                return (
                  <a
                    key={social.id}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[hsl(var(--color-warm-600))] text-[hsl(var(--color-warm-300))] transition-colors hover:border-[hsl(var(--color-gold-400))] hover:text-[hsl(var(--color-gold-400))]"
                    aria-label={social.label}
                  >
                    <IconComponent className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Footer Link Sections */}
          {footerLinks.map((section) => (
            <div key={section.id}>
              <h3 className="mb-4 font-serif text-lg font-semibold text-[hsl(var(--color-cream-100))]">
                {section.sectionTitle}
              </h3>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.id}>
                    <Link
                      href={link.href}
                      className="text-sm text-[hsl(var(--color-warm-300))] hover:text-[hsl(var(--color-gold-400))]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Newsletter */}
          <div>
            <h3 className="mb-4 font-serif text-lg font-semibold text-[hsl(var(--color-cream-100))]">
              Newsletter
            </h3>
            <p className="mb-4 text-sm text-[hsl(var(--color-warm-300))]">
              Subscribe for exclusive offers, new arrivals, and styling tips.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
              <Input
                type="email"
                placeholder="Your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-[hsl(var(--color-warm-700))] text-[hsl(var(--color-cream-100))] placeholder:text-[hsl(var(--color-warm-400))]"
              />
              <Button type="submit" size="icon" variant="gold">
                <Send className="h-4 w-4" />
              </Button>
            </form>
            {isSubscribed && (
              <p className="mt-2 text-sm text-green-400">
                Thank you for subscribing!
              </p>
            )}
          </div>
        </div>

        {/* Payment Methods */}
        <div className="mt-12 border-t border-[hsl(var(--border))] pt-8">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-[hsl(var(--muted-foreground))]">
                We accept:
              </span>
              <div className="flex space-x-2">
                {paymentMethods.map((method) => (
                  <span
                    key={method}
                    className="rounded border border-[hsl(var(--border))] px-2 py-1 text-xs text-[hsl(var(--muted-foreground))]"
                  >
                    {method}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-xs text-[hsl(var(--muted-foreground))]">
              &copy; {footerText}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
