import { useState, useEffect } from "react";
import { menusApi, type NavItem, type FooterLinkSection, type SocialLinkItem, type PaymentMethodItem } from "@/lib/api";

const FALLBACK_NAVIGATION: NavItem[] = [
  {
    id: "fallback_nav_shop",
    label: "Shop",
    href: "/products",
    isExternal: false,
    sortOrder: 1,
    children: [
      { id: "fallback_nav_all", label: "All Wigs", href: "/products", isExternal: false, sortOrder: 1 },
      { id: "fallback_nav_new", label: "New Arrivals", href: "/products?sort=newest", isExternal: false, sortOrder: 2 },
      { id: "fallback_nav_best", label: "Best Sellers", href: "/products?isBestSeller=true", isExternal: false, sortOrder: 3 },
      { id: "fallback_nav_sale", label: "Sale", href: "/products?onSale=true", isExternal: false, sortOrder: 4 },
    ],
  },
  {
    id: "fallback_nav_cats",
    label: "Categories",
    href: "/categories",
    isExternal: false,
    sortOrder: 2,
    children: [
      { id: "fallback_cat_lf", label: "Lace Front Wigs", href: "/categories/lace-front-wigs", isExternal: false, sortOrder: 1 },
      { id: "fallback_cat_fl", label: "Full Lace Wigs", href: "/categories/full-lace-wigs", isExternal: false, sortOrder: 2 },
      { id: "fallback_cat_hh", label: "Human Hair Wigs", href: "/categories/human-hair-wigs", isExternal: false, sortOrder: 3 },
      { id: "fallback_cat_syn", label: "Synthetic Wigs", href: "/categories/synthetic-wigs", isExternal: false, sortOrder: 4 },
      { id: "fallback_cat_curly", label: "Curly Wigs", href: "/categories/curly-wigs", isExternal: false, sortOrder: 5 },
      { id: "fallback_cat_straight", label: "Straight Wigs", href: "/categories/straight-wigs", isExternal: false, sortOrder: 6 },
      { id: "fallback_cat_wavy", label: "Wavy Wigs", href: "/categories/wavy-wigs", isExternal: false, sortOrder: 7 },
      { id: "fallback_cat_bob", label: "Bob Wigs", href: "/categories/bob-wigs", isExternal: false, sortOrder: 8 },
      { id: "fallback_cat_long", label: "Long Wigs", href: "/categories/long-wigs", isExternal: false, sortOrder: 9 },
      { id: "fallback_cat_short", label: "Short Wigs", href: "/categories/short-wigs", isExternal: false, sortOrder: 10 },
      { id: "fallback_cat_color", label: "Color Wigs", href: "/categories/color-wigs", isExternal: false, sortOrder: 11 },
      { id: "fallback_cat_acc", label: "Accessories", href: "/categories/accessories", isExternal: false, sortOrder: 12 },
    ],
  },
  { id: "fallback_brands", label: "Brands", href: "/brands", isExternal: false, sortOrder: 3 },
  { id: "fallback_blog", label: "Blog", href: "/blog", isExternal: false, sortOrder: 4 },
  { id: "fallback_about", label: "About", href: "/about", isExternal: false, sortOrder: 5 },
  { id: "fallback_faq", label: "FAQ", href: "/faq", isExternal: false, sortOrder: 6 },
];

const FALLBACK_FOOTER_LINKS: FooterLinkSection[] = [
  {
    id: "fallback_sec_quick",
    sectionTitle: "Quick Links",
    sortOrder: 1,
    links: [
      { id: "fallback_link_all", label: "Shop All", href: "/products", isExternal: false, sortOrder: 1 },
      { id: "fallback_link_new", label: "New Arrivals", href: "/products?sort=newest", isExternal: false, sortOrder: 2 },
      { id: "fallback_link_best", label: "Best Sellers", href: "/products?isBestSeller=true", isExternal: false, sortOrder: 3 },
      { id: "fallback_link_sale", label: "Sale", href: "/products?onSale=true", isExternal: false, sortOrder: 4 },
    ],
  },
  {
    id: "fallback_sec_cs",
    sectionTitle: "Customer Service",
    sortOrder: 2,
    links: [
      { id: "fallback_link_contact", label: "Contact Us", href: "/contact", isExternal: false, sortOrder: 1 },
      { id: "fallback_link_faq", label: "FAQ", href: "/faq", isExternal: false, sortOrder: 2 },
      { id: "fallback_link_shipping", label: "Shipping & Returns", href: "/shipping", isExternal: false, sortOrder: 3 },
      { id: "fallback_link_size", label: "Size Guide", href: "/size-guide", isExternal: false, sortOrder: 4 },
    ],
  },
  {
    id: "fallback_sec_legal",
    sectionTitle: "Legal",
    sortOrder: 3,
    links: [
      { id: "fallback_link_privacy", label: "Privacy Policy", href: "/privacy", isExternal: false, sortOrder: 1 },
      { id: "fallback_link_terms", label: "Terms of Service", href: "/terms", isExternal: false, sortOrder: 2 },
      { id: "fallback_link_cookies", label: "Cookie Policy", href: "/cookies", isExternal: false, sortOrder: 3 },
    ],
  },
];

const FALLBACK_SOCIAL_LINKS: SocialLinkItem[] = [
  { id: "fallback_soc_fb", platform: "Facebook", href: "https://facebook.com", icon: "facebook", label: "Facebook", sortOrder: 1, isActive: true },
  { id: "fallback_soc_tw", platform: "Twitter", href: "https://twitter.com", icon: "twitter", label: "Twitter", sortOrder: 2, isActive: true },
  { id: "fallback_soc_ig", platform: "Instagram", href: "https://instagram.com", icon: "instagram", label: "Instagram", sortOrder: 3, isActive: true },
  { id: "fallback_soc_yt", platform: "YouTube", href: "https://youtube.com", icon: "youtube", label: "YouTube", sortOrder: 4, isActive: true },
];

const FALLBACK_PAYMENT_METHODS = ["Visa", "Mastercard", "American Express", "PayPal", "Apple Pay"];

export function useMenus() {
  const [navigation, setNavigation] = useState<NavItem[]>(FALLBACK_NAVIGATION);
  const [footerLinks, setFooterLinks] = useState<FooterLinkSection[]>(FALLBACK_FOOTER_LINKS);
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>(FALLBACK_SOCIAL_LINKS);
  const [paymentMethods, setPaymentMethods] = useState<string[]>(FALLBACK_PAYMENT_METHODS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    menusApi
      .getAll()
      .then((res) => {
        if (res.data?.header) setNavigation(res.data.header);
        if (res.data?.footerLinks) setFooterLinks(res.data.footerLinks);
        if (res.data?.socialLinks) setSocialLinks(res.data.socialLinks.filter((s) => s.isActive !== false));
        if (res.data?.paymentMethods) {
          setPaymentMethods(
            res.data.paymentMethods
              .filter((p) => p.isActive !== false)
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((p) => p.name)
          );
        }
      })
      .catch((err) => {
        console.warn("useMenus: failed to fetch menus from API, using defaults:", err);
      })
      .finally(() => setIsLoading(false));
  }, []);

  return { navigation, footerLinks, socialLinks, paymentMethods, isLoading };
}
