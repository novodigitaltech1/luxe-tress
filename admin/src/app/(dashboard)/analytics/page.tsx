"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Users,
  Eye,
  Globe,
  Smartphone,
  Monitor,
  TrendingUp,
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import StatsCard from "@/components/admin/StatsCard";
import { formatNumber } from "@/lib/utils";
import api from "@/lib/api";

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ec4899", "#06b6d4", "#8b5cf6", "#f97316", "#14b8a6"];

function dateRangeToParams(period: string) {
  const now = new Date();
  const to = now.toISOString().split("T")[0];
  let from: string;
  if (period === "7d") from = new Date(now.getTime() - 7 * 86400000).toISOString().split("T")[0];
  else if (period === "90d") from = new Date(now.getTime() - 90 * 86400000).toISOString().split("T")[0];
  else from = new Date(now.getTime() - 30 * 86400000).toISOString().split("T")[0];
  return { dateFrom: from, dateTo: to };
}

export default function AnalyticsPage() {
  const [period, setPeriod] = useState("30d");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = dateRangeToParams(period);
      const res = await api.getTrafficAnalytics(params);
      setData((res as any).data || res);
    } catch (e: any) {
      setError(e?.message || "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const summary = data?.summary || { totalVisitors: 0, totalPageViews: 0, viewsChange: 0 };
  const traffic = data?.trafficOverTime || [];
  const topPages = data?.topPages || [];
  const referrers = data?.referrers || [];
  const devices = data?.devices || [];
  const browsers = data?.browsers || [];

  if (loading && !data) {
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">Website traffic and user behavior</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={fetchData} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Total Visitors" value={summary.totalVisitors} change={summary.viewsChange} icon={Users} />
        <StatsCard title="Page Views" value={summary.totalPageViews} icon={Eye} />
        <StatsCard title="Top Pages" value={topPages.length} icon={Globe} />
        <StatsCard title="Referrer Sources" value={referrers.length} icon={TrendingUp} />
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="pages">Top Pages</TabsTrigger>
          <TabsTrigger value="referrers">Referrers</TabsTrigger>
          <TabsTrigger value="devices">Devices</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Traffic Overview</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={traffic}>
                  <defs>
                    <linearGradient id="visitorsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="pageViewsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} tickFormatter={(v: string) => v.slice(5)} />
                  <YAxis stroke="#9ca3af" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: "white", border: "1px solid #e5e7eb", borderRadius: "8px" }} />
                  <Legend />
                  <Area type="monotone" dataKey="visitors" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#visitorsGrad)" name="Visitors" />
                  <Area type="monotone" dataKey="pageViews" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#pageViewsGrad)" name="Page Views" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Device Breakdown</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={devices} cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={5} dataKey="value">
                      {devices.map((_: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "white", border: "1px solid #e5e7eb", borderRadius: "8px" }} formatter={(value: number) => [`${value}%`, "Share"]} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Sessions Over Time</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={traffic}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} tickFormatter={(v: string) => v.slice(5)} />
                    <YAxis stroke="#9ca3af" fontSize={12} />
                    <Tooltip contentStyle={{ backgroundColor: "white", border: "1px solid #e5e7eb", borderRadius: "8px" }} />
                    <Line type="monotone" dataKey="sessions" stroke="#8b5cf6" strokeWidth={2} dot={false} name="Sessions" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="pages" className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Top Pages</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topPages.length === 0 && <p className="text-muted-foreground text-sm">No page data yet</p>}
                {topPages.map((page: any, index: number) => (
                  <div key={page.page} className="flex items-center gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium">{index + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-sm font-medium">{page.page}</p>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <span className="text-muted-foreground">{formatNumber(page.views)} views</span>
                      <span className="text-muted-foreground">{formatNumber(page.uniqueVisitors)} unique</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="referrers" className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Traffic Sources</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-4">
                {referrers.length === 0 && <p className="text-muted-foreground text-sm">No referrer data yet</p>}
                {referrers.map((ref: any) => (
                  <div key={ref.source} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{ref.source}</span>
                      <span className="text-sm text-muted-foreground">{formatNumber(ref.visitors)} visitors ({ref.percentage}%)</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${ref.percentage}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="devices" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {devices.map((device: any, i: number) => (
              <Card key={device.name}>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className={`rounded-lg p-3 ${i === 0 ? "bg-primary/10" : i === 1 ? "bg-green-100" : "bg-yellow-100"}`}>
                      {i === 0 ? <Monitor className={`h-6 w-6 text-primary`} /> : <Smartphone className={`h-6 w-6 ${i === 1 ? "text-green-600" : "text-yellow-600"}`} />}
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{device.value}%</p>
                      <p className="text-sm text-muted-foreground">{device.name}</p>
                      <p className="text-xs text-muted-foreground">{formatNumber(device.count)} page views</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
