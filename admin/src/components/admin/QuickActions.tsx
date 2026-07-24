"use client";

import Link from "next/link";
import {
  Package,
  Plus,
  ShoppingBag,
  Users,
  FileText,
  Tag,
  Image,
  BarChart3,
} from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const quickActions = [
  {
    label: "Add Product",
    href: "/products/new",
    icon: Plus,
    color: "bg-blue-500",
  },
  {
    label: "View Orders",
    href: "/orders",
    icon: ShoppingBag,
    color: "bg-green-500",
  },
  {
    label: "Manage Customers",
    href: "/customers",
    icon: Users,
    color: "bg-purple-500",
  },
  {
    label: "Create Coupon",
    href: "/coupons/new",
    icon: Tag,
    color: "bg-orange-500",
  },
  {
    label: "Write Blog Post",
    href: "/blogs/new",
    icon: FileText,
    color: "bg-pink-500",
  },
  {
    label: "Upload Media",
    href: "/media",
    icon: Image,
    color: "bg-cyan-500",
  },
  {
    label: "View Reports",
    href: "/reports",
    icon: BarChart3,
    color: "bg-indigo-500",
  },
  {
    label: "Manage Products",
    href: "/products",
    icon: Package,
    color: "bg-teal-500",
  },
];

export default function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <motion.div
                key={action.href}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link
                  href={action.href}
                  className="flex flex-col items-center gap-2 rounded-lg border p-4 transition-all hover:bg-muted/50 hover:shadow-sm"
                >
                  <div className={`rounded-lg p-2.5 text-white ${action.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-center text-xs font-medium">{action.label}</span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
