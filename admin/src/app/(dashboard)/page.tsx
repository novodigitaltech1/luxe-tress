"use client";

import { useState, useEffect, useCallback } from "react";
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  Loader2,
  Download,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import StatsCard from "@/components/admin/StatsCard";
import ChartCard from "@/components/admin/ChartCard";
import RecentOrders from "@/components/admin/RecentOrders";
import TopProducts from "@/components/admin/TopProducts";
import QuickActions from "@/components/admin/QuickActions";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

function percentChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100 * 10) / 10;
}

const dateRanges = [
  { label: "All Time", value: "all", dateFrom: undefined, dateTo: undefined },
  { label: "7 Days", value: "7d", dateFrom: new Date(Date.now() - 7 * 86400000).toISOString().split("T")[0], dateTo: new Date().toISOString().split("T")[0] },
  { label: "30 Days", value: "30d", dateFrom: new Date(Date.now() - 30 * 86400000).toISOString().split("T")[0], dateTo: new Date().toISOString().split("T")[0] },
  { label: "90 Days", value: "90d", dateFrom: new Date(Date.now() - 90 * 86400000).toISOString().split("T")[0], dateTo: new Date().toISOString().split("T")[0] },
];

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [salesData, setSalesData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [revenuePeriod, setRevenuePeriod] = useState("7d");
  const [dateRange, setDateRange] = useState("all");

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const range = dateRanges.find((r) => r.value === dateRange);
      const [dashRes, salesRes] = await Promise.all([
        api.getDashboardStats({ dateFrom: range?.dateFrom, dateTo: range?.dateTo }),
        api.getSalesData({ dateFrom: range?.dateFrom, dateTo: range?.dateTo, groupBy: "day" }),
      ]);
      const dashData = (dashRes as any).data || dashRes;
      setStats(dashData);

      const salesResp = (salesRes as any).data || salesRes;
      setSalesData(salesResp.data || []);
    } catch {
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const revenueChange = percentChange(
    stats?.revenue?.thisMonth || 0,
    stats?.revenue?.lastMonth || 0
  );

  const chartData = salesData.map((d: any) => ({
    date: d.date,
    revenue: d.revenue || 0,
    orders: d.count || 0,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here&apos;s what&apos;s happening with your store.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {dateRanges.map((range) => (
            <Button
              key={range.value}
              variant={dateRange === range.value ? "default" : "outline"}
              size="sm"
              onClick={() => setDateRange(range.value)}
            >
              {range.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Revenue"
          value={stats?.revenue?.total || 0}
          change={revenueChange}
          icon={DollarSign}
          prefix="$"
        />
        <StatsCard
          title="Total Orders"
          value={stats?.orders?.total || 0}
          change={0}
          icon={ShoppingBag}
        />
        <StatsCard
          title="Total Customers"
          value={stats?.customers?.total || 0}
          change={0}
          icon={Users}
        />
        <StatsCard
          title="Total Products"
          value={stats?.products?.total || 0}
          change={0}
          icon={Package}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <ChartCard
          title="Revenue Overview"
          className="lg:col-span-2"
          period={revenuePeriod}
          onPeriodChange={setRevenuePeriod}
        >
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                }}
                formatter={(value: number) => [`$${value.toLocaleString()}`, "Revenue"]}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#6366f1"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorRevenue)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <div className="space-y-4">
          <div className="rounded-lg border p-4">
            <p className="text-sm text-muted-foreground">Revenue This Month</p>
            <p className="text-2xl font-bold">${(stats?.revenue?.thisMonth || 0).toLocaleString()}</p>
          </div>
          <div className="rounded-lg border p-4">
            <p className="text-sm text-muted-foreground">Pending Orders</p>
            <p className="text-2xl font-bold">{stats?.orders?.pending || 0}</p>
          </div>
          <div className="rounded-lg border p-4">
            <p className="text-sm text-muted-foreground">Low Stock Products</p>
            <p className="text-2xl font-bold">{stats?.products?.lowStock || 0}</p>
          </div>
        </div>
      </div>

      <QuickActions />

      <div className="grid gap-6 lg:grid-cols-2">
        <RecentOrders orders={stats?.recentOrders || []} />
        <TopProducts products={stats?.topProducts || []} />
      </div>
    </div>
  );
}
