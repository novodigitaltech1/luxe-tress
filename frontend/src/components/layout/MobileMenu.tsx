"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, ChevronRight, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface NavItem {
  id: string;
  label: string;
  href: string;
  isExternal?: boolean;
  sortOrder: number;
  children?: { label: string; href: string }[];
}

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  navigation: NavItem[];
}

export function MobileMenu({ isOpen, onClose, navigation }: MobileMenuProps) {
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const pathname = usePathname();

  const toggleItem = (label: string) => {
    setExpandedItem(expandedItem === label ? null : label);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 bg-black/60"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            className="fixed inset-y-0 left-0 z-50 w-full max-w-sm overflow-y-auto bg-[hsl(var(--background))]"
          >
            {/* Close Button */}
            <div className="flex items-center justify-between border-b border-[hsl(var(--border))] p-4">
              <h2 className="font-serif text-xl font-bold">
                <span className="gold-text">LUXE</span>{" "}
                <span className="text-[hsl(var(--foreground))]">TRESS</span>
              </h2>
              <button
                onClick={onClose}
                className="rounded-md p-2 hover:bg-[hsl(var(--muted))]"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Navigation */}
            <nav className="p-4">
              <ul className="space-y-1">
                {navigation.map((item) => (
                  <li key={item.label}>
                    {item.children ? (
                      <div>
                        <button
                          onClick={() => toggleItem(item.label)}
                          className={cn(
                            "flex w-full items-center justify-between rounded-md px-3 py-3 text-sm font-medium transition-colors hover:bg-[hsl(var(--muted))]",
                            pathname === item.href
                              ? "text-[hsl(var(--primary))]"
                              : "text-[hsl(var(--foreground))]"
                          )}
                        >
                          <span>{item.label}</span>
                          <ChevronDown
                            className={cn(
                              "h-4 w-4 transition-transform",
                              expandedItem === item.label && "rotate-180"
                            )}
                          />
                        </button>
                        <AnimatePresence>
                          {expandedItem === item.label && (
                            <motion.ul
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden pl-4"
                            >
                              {item.children.map((child) => (
                                <li key={child.label}>
                                  <Link
                                    href={child.href}
                                    onClick={onClose}
                                    className={cn(
                                      "flex items-center rounded-md px-3 py-2 text-sm transition-colors hover:bg-[hsl(var(--muted))]",
                                      pathname === child.href
                                        ? "text-[hsl(var(--primary))]"
                                        : "text-[hsl(var(--muted-foreground))]"
                                    )}
                                  >
                                    <ChevronRight className="mr-2 h-3 w-3" />
                                    {child.label}
                                  </Link>
                                </li>
                              ))}
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </div>
                    ) : (
                      <Link
                        href={item.href}
                        onClick={onClose}
                        className={cn(
                          "flex items-center rounded-md px-3 py-3 text-sm font-medium transition-colors hover:bg-[hsl(var(--muted))]",
                          pathname === item.href
                            ? "text-[hsl(var(--primary))]"
                            : "text-[hsl(var(--foreground))]"
                        )}
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>

            {/* Auth Links */}
            <div className="border-t border-[hsl(var(--border))] p-4">
              <Link
                href="/login"
                onClick={onClose}
                className="mb-2 block rounded-md bg-[hsl(var(--primary))] py-3 text-center text-sm font-medium text-[hsl(var(--primary-foreground))] hover:bg-[hsl(var(--primary)/0.9)]"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                onClick={onClose}
                className="block rounded-md border border-[hsl(var(--border))] py-3 text-center text-sm font-medium text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]"
              >
                Create Account
              </Link>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
