"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  Tag,
  ShoppingBag,
  Users,
  Star,
  Ticket,
  FileText,
  Image,
  Settings,
  Shield,
  BarChart3,
  TrendingUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Crown,
  FolderTree,
  Award,
  MessageSquare,
  Menu,
  BookOpen,
  Globe,
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    title: "Main",
    items: [
      { label: "Dashboard", href: "/", icon: LayoutDashboard },
      { label: "Analytics", href: "/analytics", icon: TrendingUp },
      { label: "Reports", href: "/reports", icon: BarChart3 },
    ],
  },
  {
    title: "Catalog",
    items: [
      { label: "Products", href: "/products", icon: Package },
      { label: "Categories", href: "/categories", icon: FolderTree },
      { label: "Brands", href: "/brands", icon: Award },
    ],
  },
  {
    title: "Sales",
    items: [
      { label: "Orders", href: "/orders", icon: ShoppingBag },
      { label: "Customers", href: "/customers", icon: Users },
      { label: "Coupons", href: "/coupons", icon: Ticket },
      { label: "Reviews", href: "/reviews", icon: Star },
    ],
  },
  {
    title: "Content",
    items: [
      { label: "Home Slider", href: "/sliders", icon: Image },
      { label: "CMS Pages", href: "/cms", icon: FileText },
      { label: "Blog Posts", href: "/blogs", icon: FileText },
      { label: "Menus", href: "/menus", icon: Menu },
      { label: "Media", href: "/media", icon: Image },
      { label: "Comments", href: "/reviews", icon: MessageSquare },
    ],
  },
  {
    title: "Settings",
    items: [
      { label: "Settings", href: "/settings", icon: Settings },
      { label: "Users", href: "/users", icon: Shield },
    ],
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [expandedGroup, setExpandedGroup] = useState<string | null>("Main");

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <TooltipProvider delayDuration={0}>
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 72 : 260 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="fixed left-0 top-0 z-40 flex h-screen flex-col border-r bg-sidebar text-sidebar-foreground"
      >
        <div className="flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <Crown className="h-8 w-8 text-primary" />
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-xl font-bold"
              >
                Luxe Tress
              </motion.span>
            )}
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className="h-8 w-8 text-sidebar-foreground hover:bg-sidebar-accent"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        <Separator className="bg-sidebar-accent" />

        <nav className="flex-1 overflow-y-auto py-4 scrollbar-thin">
          {navGroups.map((group) => (
            <div key={group.title} className="mb-2">
              {!collapsed && (
                <button
                  onClick={() =>
                    setExpandedGroup(expandedGroup === group.title ? null : group.title)
                  }
                  className="flex w-full items-center justify-between px-4 py-2 text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/60"
                >
                  {group.title}
                  <ChevronDown
                    className={cn(
                      "h-3 w-3 transition-transform",
                      expandedGroup !== group.title && "-rotate-90"
                    )}
                  />
                </button>
              )}
              {collapsed && (
                <div className="px-4 py-2">
                  <Separator className="bg-sidebar-accent" />
                </div>
              )}
              <AnimatePresence>
                {(expandedGroup === group.title || collapsed) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = isActive(item.href);
                      const linkContent = (
                        <Link
                          href={item.href}
                          className={cn(
                            "flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors",
                            active
                              ? "bg-sidebar-accent text-white"
                              : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-white",
                            collapsed && "justify-center px-2"
                          )}
                        >
                          <Icon className={cn("h-5 w-5", active && "text-primary")} />
                          {!collapsed && <span>{item.label}</span>}
                        </Link>
                      );

                      if (collapsed) {
                        return (
                          <Tooltip key={item.href}>
                            <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                            <TooltipContent side="right">{item.label}</TooltipContent>
                          </Tooltip>
                        );
                      }

                      return <div key={item.href}>{linkContent}</div>;
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </nav>

        <Separator className="bg-sidebar-accent" />

        <div className="p-4">
          <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
            <Avatar className="h-9 w-9">
              <AvatarImage src={user?.avatar} alt={user?.name} />
              <AvatarFallback className="bg-sidebar-accent text-xs">
                {user?.name ? getInitials(user.name) : "AD"}
              </AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="flex-1 overflow-hidden">
                <p className="truncate text-sm font-medium">{user?.name || "Admin"}</p>
                <p className="truncate text-xs text-sidebar-foreground/60">
                  {user?.email || "admin@luxetress.com"}
                </p>
              </div>
            )}
            {!collapsed && (
              <Button
                variant="ghost"
                size="icon"
                onClick={logout}
                className="h-8 w-8 text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-white"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </motion.aside>
    </TooltipProvider>
  );
}
