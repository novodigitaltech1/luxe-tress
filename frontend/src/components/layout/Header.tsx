"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  ChevronDown,
  LogOut,
  Package,
  Settings,
} from "lucide-react";
import { cn, getImageUrl } from "@/lib/utils";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { useWishlist } from "@/hooks/useWishlist";
import { useMenus } from "@/hooks/useMenus";
import { siteApi } from "@/lib/api";
import { MobileMenu } from "./MobileMenu";

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [siteLogo, setSiteLogo] = useState<{ type: string; text?: string; url?: string } | null>(null);
  const [announcement, setAnnouncement] = useState("Free shipping on orders over $100 | Use code WIGCORE20 for 20% off");
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const { getCartCount } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const { navigation } = useMenus();
  const userMenuRef = useRef<HTMLDivElement>(null);
  const cartCount = getCartCount();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    siteApi.getSettings().then((res) => {
      if (res.success && res.data) {
        if (res.data.logo) setSiteLogo(res.data.logo);
        if (res.data.announcement) setAnnouncement(res.data.announcement);
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setActiveDropdown(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          isScrolled
            ? "glass-effect shadow-lg shadow-black/10"
            : "bg-[hsl(var(--background))]"
        )}
      >
        {/* Top Bar */}
        <div className="hidden border-b border-[hsl(var(--border))] bg-[hsl(var(--color-warm-800))] md:block">
          <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-4">
            <p className="text-xs text-[hsl(var(--color-warm-300))]">
              {announcement}
            </p>
            <div className="flex items-center space-x-4 text-xs">
              <Link
                href="/about"
                className="text-[hsl(var(--color-warm-300))] hover:text-[hsl(var(--color-gold-400))]"
              >
                About Us
              </Link>
              <Link
                href="/faq"
                className="text-[hsl(var(--color-warm-300))] hover:text-[hsl(var(--color-gold-400))]"
              >
                Help
              </Link>
              <span className="text-[hsl(var(--color-warm-300))]">
                USD ($)
              </span>
            </div>
          </div>
        </div>

        {/* Main Header */}
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex h-16 items-center justify-between md:h-20">
            {/* Mobile Menu Button */}
            <button
              className="md:hidden"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </button>

            {/* Logo */}
            <Link href="/" className="flex items-center">
              {siteLogo?.type === "image" && siteLogo.url ? (
                <img src={getImageUrl(siteLogo.url)} alt="Logo" className="h-8 md:h-10 object-contain" />
              ) : (
                <h1 className="font-serif text-2xl font-bold tracking-wider md:text-3xl">
                  <span className="gold-text">{siteLogo?.text?.split(" ")[0] || "WIG"}</span>{" "}
                  <span className="text-[hsl(var(--foreground))]">{siteLogo?.text?.split(" ").slice(1).join(" ") || "CORE"}</span>
                </h1>
              )}
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden items-center space-x-8 md:flex">
              {navigation.map((item) => (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() =>
                    item.children && setActiveDropdown(item.label)
                  }
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center space-x-1 text-sm font-medium transition-colors hover:text-[hsl(var(--primary))]",
                      pathname === item.href
                        ? "text-[hsl(var(--primary))]"
                        : "text-[hsl(var(--foreground))]"
                    )}
                  >
                    <span>{item.label}</span>
                    {item.children && (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </Link>

                  {/* Mega Menu */}
                  {item.children && activeDropdown === item.label && (
                    <div className="absolute left-1/2 top-full -translate-x-1/2 pt-2">
                      <div className="min-w-[200px] rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 shadow-xl">
                        {item.children.map((child) => (
                          <Link
                            key={child.label}
                            href={child.href}
                            className="block rounded-md px-3 py-2 text-sm text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--primary))]"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center space-x-4">
              {/* Search */}
              <Link
                href="/search"
                className="hidden text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))] sm:block"
                aria-label="Search"
              >
                <Search className="h-5 w-5" />
              </Link>

              {/* Wishlist */}
              <Link
                href="/wishlist"
                className="relative text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))]"
                aria-label="Wishlist"
              >
                <Heart className="h-5 w-5" />
                {mounted && wishlistCount > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[hsl(var(--primary))] text-[10px] font-bold text-[hsl(var(--primary-foreground))]">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* User Menu */}
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))]"
                  aria-label="Account menu"
                >
                  <User className="h-5 w-5" />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] py-2 shadow-xl">
                    {isAuthenticated ? (
                      <>
                        <div className="border-b border-[hsl(var(--border))] px-4 py-2">
                          <p className="text-sm font-medium">
                            {user?.firstName} {user?.lastName}
                          </p>
                          <p className="text-xs text-[hsl(var(--muted-foreground))]">
                            {user?.email}
                          </p>
                        </div>
                        <Link
                          href="/dashboard"
                          className="flex items-center space-x-2 px-4 py-2 text-sm hover:bg-[hsl(var(--muted))]"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Settings className="h-4 w-4" />
                          <span>Dashboard</span>
                        </Link>
                        <Link
                          href="/orders"
                          className="flex items-center space-x-2 px-4 py-2 text-sm hover:bg-[hsl(var(--muted))]"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Package className="h-4 w-4" />
                          <span>Orders</span>
                        </Link>
                        <button
                          onClick={() => {
                            logout();
                            setUserMenuOpen(false);
                          }}
                          className="flex w-full items-center space-x-2 px-4 py-2 text-sm hover:bg-[hsl(var(--muted))]"
                        >
                          <LogOut className="h-4 w-4" />
                          <span>Logout</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <Link
                          href="/login"
                          className="block px-4 py-2 text-sm hover:bg-[hsl(var(--muted))]"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          Sign In
                        </Link>
                        <Link
                          href="/register"
                          className="block px-4 py-2 text-sm hover:bg-[hsl(var(--muted))]"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          Create Account
                        </Link>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Cart */}
              <Link
                href="/cart"
                className="relative text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))]"
                aria-label="Cart"
              >
                <ShoppingBag className="h-5 w-5" />
                {mounted && cartCount > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[hsl(var(--primary))] text-[10px] font-bold text-[hsl(var(--primary-foreground))]">
                    {cartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        navigation={navigation}
      />

      {/* Spacer */}
      <div className="h-24 md:h-28" />
    </>
  );
}
