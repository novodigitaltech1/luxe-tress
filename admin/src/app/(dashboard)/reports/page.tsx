"use client";

import { useState, useEffect, useCallback } from "react";
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  TrendingUp,
  Download,
  RefreshCw,
  Loader2,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency, formatNumber } from "@/lib/utils";
import StatsCard from "@/components/admin/StatsCard";
import api from "@/lib/api";

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ec4899", "#06b6d4", "#8b5cf6", "#f97316", "#14b8a6"];

function dateRangeToParams(period: string) {
  const now = new Date();
  const to = now.toISOString().split("T")[0];
  let from: string;
  let groupBy: string;
  if (period === "7d") { from = new Date(now.getTime() - 7 * 86400000).toISOString().split("T")[0]; groupBy = "day"; }
  else if (period === "90d") { from = new Date(now.getTime() - 90 * 86400000).toISOString().split("T")[0]; groupBy = "day"; }
  else if (period === "12m") { from = new Date(now.getTime() - 365 * 86400000).toISOString().split("T")[0]; groupBy = "month"; }
  else { from = new Date(now.getTime() - 30 * 86400000).toISOString().split("T")[0]; groupBy = "day"; }
  return { dateFrom: from, dateTo: to, groupBy };
}

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState("30d");
  const [dashboard, setDashboard] = useState<any>(null);
  const [sales, setSales] = useState<any>(null);
  const [products, setProducts] = useState<any>(null);
  const [users, setUsers] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = dateRangeToParams(dateRange);
      const [dashRes, salesRes, prodRes, userRes] = await Promise.all([
        api.getDashboardStats({ dateFrom: params.dateFrom, dateTo: params.dateTo }),
        api.getSalesData({ dateFrom: params.dateFrom, dateTo: params.dateTo, groupBy: params.groupBy }),
        api.getProductAnalytics({ dateFrom: params.dateFrom, dateTo: params.dateTo }),
        api.getUserAnalytics(),
      ]);
      setDashboard((dashRes as any).data || dashRes);
      setSales((salesRes as any).data || salesRes);
      setProducts((prodRes as any).data || prodRes);
      setUsers((userRes as any).data || userRes);
    } catch (e: any) {
      setError(e?.message || "Failed to load reports");
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleExport = async () => {
    try {
      const csv = await api.exportProducts();
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "products-report.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch {}
  };

  if (loading && !dashboard) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <p className="text-destructive">{error}</p>
        <Button onClick={fetchData} variant="outline"><RefreshCw className="mr-2 h-4 w-4" /> Retry</Button>
      </div>
    );
  }

  const revenue = dashboard?.revenue?.total || 0;
  const totalOrders = dashboard?.orders?.total || 0;
  const totalCustomers = dashboard?.customers?.total || 0;
  const avgOrderValue = totalOrders > 0 ? revenue / totalOrders : 0;

  const salesData = sales?.data || [];
  const topSelling = products?.topSelling || [];
  const categoryBreakdown = products?.categoryBreakdown || [];
  const totalCategoryRevenue = categoryBreakdown.reduce((s: number, c: any) => s + (c.revenue || 0), 0);

  const topProductsData = topSelling.slice(0, 8).map((item: any) => ({
    name: item.product?.name || "Unknown",
    sales: item.totalSold || 0,
    revenue: item.totalRevenue || 0,
  }));

  const categoryData = categoryBreakdown.map((cat: any, i: number) => ({
    name: cat.name || "Unknown",
    value: totalCategoryRevenue > 0 ? Math.round((cat.revenue / totalCategoryRevenue) * 100) : 0,
    revenue: cat.revenue || 0,
    color: COLORS[i % COLORS.length],
  }));

  const salesChartData = salesData.map((item: any) => ({
    date: item.date,
    revenue: item.revenue || 0,
    orders: item.count || 0,
    avgOrder: item.count > 0 ? Math.round(item.revenue / item.count) : 0,
  }));

  const customerData = users
    ? [{ month: "All", new: users.newUsersThisMonth || 0, returning: (users.totalUsers || 0) - (users.newUsersThisMonth || 0) }]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
          <p className="text-muted-foreground">Analytics and business insights</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="12m">Last 12 months</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={fetchData} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Revenue" value={revenue} change={dashboard?.revenue?.lastMonth > 0 ? Math.round(((dashboard.revenue.thisMonth - dashboard.revenue.lastMonth) / dashboard.revenue.lastMonth) * 1000) / 10 : undefined} icon={DollarSign} prefix="$" />
        <StatsCard title="Orders" value={totalOrders} icon={ShoppingBag} />
        <StatsCard title="Customers" value={totalCustomers} icon={Users} />
        <StatsCard title="Avg. Order Value" value={avgOrderValue} icon={TrendingUp} prefix="$" format={false} />
      </div>

      <Tabs defaultValue="revenue" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="customers">Customers</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue" className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Revenue Over Time</CardTitle></CardHeader>
            <CardContent>
              {salesChartData.length === 0 ? (
                <p className="text-muted-foreground text-sm py-8 text-center">No sales data for this period</p>
              ) : (
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={salesChartData}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} tickFormatter={(v: string) => v.slice(5)} />
                    <YAxis stroke="#9ca3af" fontSize={12} />
                    <Tooltip contentStyle={{ backgroundColor: "white", border: "1px solid #e5e7eb", borderRadius: "8px" }} formatter={(value: number) => [`$${value.toLocaleString()}`, "Revenue"]} />
                    <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#revGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Orders & Avg. Order Value</CardTitle></CardHeader>
            <CardContent>
              {salesChartData.length === 0 ? (
                <p className="text-muted-foreground text-sm py-8 text-center">No data for this period</p>
              ) : (
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={salesChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} tickFormatter={(v: string) => v.slice(5)} />
                    <YAxis yAxisId="left" stroke="#9ca3af" fontSize={12} />
                    <YAxis yAxisId="right" orientation="right" stroke="#9ca3af" fontSize={12} />
                    <Tooltip contentStyle={{ backgroundColor: "white", border: "1px solid #e5e7eb", borderRadius: "8px" }} />
                    <Legend />
                    <Line yAxisId="left" type="monotone" dataKey="orders" stroke="#10b981" strokeWidth={2} name="Orders" dot={false} />
                    <Line yAxisId="right" type="monotone" dataKey="avgOrder" stroke="#f59e0b" strokeWidth={2} name="Avg Order ($)" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="products" className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Top Selling Products</CardTitle></CardHeader>
            <CardContent>
              {topProductsData.length === 0 ? (
                <p className="text-muted-foreground text-sm py-8 text-center">No product data yet</p>
              ) : (
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={topProductsData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis type="number" stroke="#9ca3af" fontSize={12} />
                    <YAxis dataKey="name" type="category" stroke="#9ca3af" fontSize={12} width={180} />
                    <Tooltip contentStyle={{ backgroundColor: "white", border: "1px solid #e5e7eb", borderRadius: "8px" }} formatter={(value: number) => [value, "Units Sold"]} />
                    <Bar dataKey="sales" fill="#6366f1" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="customers" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Customer Overview</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Customers</p>
                      <p className="text-3xl font-bold">{formatNumber(users?.totalUsers || 0)}</p>
                    </div>
                    <Users className="h-8 w-8 text-primary" />
                  </div>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="text-sm text-muted-foreground">New This Month</p>
                      <p className="text-3xl font-bold">{formatNumber(users?.newUsersThisMonth || 0)}</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-green-600" />
                  </div>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="text-sm text-muted-foreground">Conversion Rate</p>
                      <p className="text-3xl font-bold">{(users?.conversionRate || 0).toFixed(1)}%</p>
                    </div>
                    <Package className="h-8 w-8 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Top Customers</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {(users?.topCustomers || []).slice(0, 8).map((customer: any, i: number) => (
                    <div key={customer.id} className="flex items-center gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{customer.firstName} {customer.lastName}</p>
                        <p className="text-xs text-muted-foreground">{customer.orderCount} orders</p>
                      </div>
                      <span className="text-sm font-medium">{formatCurrency(customer.totalSpent)}</span>
                    </div>
                  ))}
                  {(!users?.topCustomers || users.topCustomers.length === 0) && (
                    <p className="text-muted-foreground text-sm text-center py-4">No customer data yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="categories" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Sales by Category</CardTitle></CardHeader>
              <CardContent>
                {categoryData.length === 0 ? (
                  <p className="text-muted-foreground text-sm py-8 text-center">No category data yet</p>
                ) : (
                  <ResponsiveContainer width="100%" height={350}>
                    <PieChart>
                      <Pie data={categoryData} cx="50%" cy="50%" innerRadius={80} outerRadius={120} paddingAngle={5} dataKey="value">
                        {categoryData.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: "white", border: "1px solid #e5e7eb", borderRadius: "8px" }} formatter={(value: number) => [`${value}%`, "Share"]} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Category Breakdown</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {categoryData.map((cat: any) => (
                  <div key={cat.name}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{cat.name}</span>
                      <span className="text-sm text-muted-foreground">{cat.value}% — {formatCurrency(cat.revenue)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted">
                      <div className="h-full rounded-full" style={{ width: `${cat.value}%`, backgroundColor: cat.color }} />
                    </div>
                  </div>
                ))}
                {categoryData.length === 0 && <p className="text-muted-foreground text-sm">No category data yet</p>}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
