"use client";

import { useState } from "react";
import {
  Users,
  Eye,
  Clock,
  MousePointer,
  Globe,
  Smartphone,
  Monitor,
  ArrowUpRight,
  TrendingUp,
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
import StatsCard from "@/components/admin/StatsCard";
import { formatNumber } from "@/lib/utils";

const trafficData = [
  { date: "Jan 1", visitors: 1245, pageViews: 4523, sessions: 2134 },
  { date: "Jan 2", visitors: 1089, pageViews: 3987, sessions: 1876 },
  { date: "Jan 3", visitors: 1567, pageViews: 5678, sessions: 2890 },
  { date: "Jan 4", visitors: 1423, pageViews: 5123, sessions: 2567 },
  { date: "Jan 5", visitors: 1789, pageViews: 6432, sessions: 3123 },
  { date: "Jan 6", visitors: 1654, pageViews: 5987, sessions: 2987 },
  { date: "Jan 7", visitors: 2012, pageViews: 7234, sessions: 3567 },
  { date: "Jan 8", visitors: 1923, pageViews: 6876, sessions: 3423 },
  { date: "Jan 9", visitors: 2156, pageViews: 7654, sessions: 3789 },
  { date: "Jan 10", visitors: 2345, pageViews: 8234, sessions: 4123 },
  { date: "Jan 11", visitors: 2189, pageViews: 7987, sessions: 3876 },
  { date: "Jan 12", visitors: 2567, pageViews: 8987, sessions: 4345 },
  { date: "Jan 13", visitors: 2789, pageViews: 9543, sessions: 4567 },
  { date: "Jan 14", visitors: 2654, pageViews: 9123, sessions: 4234 },
  { date: "Jan 15", visitors: 2923, pageViews: 10234, sessions: 4876 },
];

const deviceData = [
  { name: "Desktop", value: 58, color: "#6366f1" },
  { name: "Mobile", value: 35, color: "#10b981" },
  { name: "Tablet", value: 7, color: "#f59e0b" },
];

const topPages = [
  { page: "/", views: 12456, bounceRate: 32 },
  { page: "/products", views: 8923, bounceRate: 28 },
  { page: "/products/silk-extensions-20", views: 6543, bounceRate: 22 },
  { page: "/collections/new-arrivals", views: 5432, bounceRate: 35 },
  { page: "/blogs/hair-care-tips", views: 4321, bounceRate: 40 },
];

const referrerData = [
  { source: "Google", visitors: 3456, percentage: 35 },
  { source: "Instagram", visitors: 2345, percentage: 24 },
  { source: "Direct", visitors: 1987, percentage: 20 },
  { source: "Facebook", visitors: 1234, percentage: 13 },
  { source: "Pinterest", visitors: 789, percentage: 8 },
];

export default function AnalyticsPage() {
  const [period, setPeriod] = useState("30d");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">Website traffic and user behavior</p>
        </div>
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
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Visitors"
          value={28923}
          change={15.3}
          icon={Users}
        />
        <StatsCard
          title="Page Views"
          value={98456}
          change={12.8}
          icon={Eye}
        />
        <StatsCard
          title="Avg. Session"
          value="4:32"
          change={5.2}
          icon={Clock}
          format={false}
        />
        <StatsCard
          title="Bounce Rate"
          value="32.4%"
          change={-3.1}
          icon={MousePointer}
          format={false}
        />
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
            <CardHeader>
              <CardTitle>Traffic Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={trafficData}>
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
                  <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                  <YAxis stroke="#9ca3af" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="visitors"
                    stroke="#6366f1"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#visitorsGrad)"
                    name="Visitors"
                  />
                  <Area
                    type="monotone"
                    dataKey="pageViews"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#pageViewsGrad)"
                    name="Page Views"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Device Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={deviceData}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {deviceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "white",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                      }}
                      formatter={(value: number) => [`${value}%`, "Share"]}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Sessions Over Time</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={trafficData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                    <YAxis stroke="#9ca3af" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "white",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="sessions"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      dot={{ fill: "#8b5cf6" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="pages" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Top Pages</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topPages.map((page, index) => (
                  <div key={page.page} className="flex items-center gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium">
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-sm font-medium">{page.page}</p>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <span className="text-muted-foreground">{formatNumber(page.views)} views</span>
                      <span className="text-muted-foreground">{page.bounceRate}% bounce</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="referrers" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Traffic Sources</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {referrerData.map((ref) => (
                  <div key={ref.source} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{ref.source}</span>
                      <span className="text-sm text-muted-foreground">
                        {formatNumber(ref.visitors)} visitors ({ref.percentage}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${ref.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="devices" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="rounded-lg bg-primary/10 p-3">
                    <Monitor className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">58%</p>
                    <p className="text-sm text-muted-foreground">Desktop</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="rounded-lg bg-green-100 p-3">
                    <Smartphone className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">35%</p>
                    <p className="text-sm text-muted-foreground">Mobile</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="rounded-lg bg-yellow-100 p-3">
                    <Smartphone className="h-6 w-6 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">7%</p>
                    <p className="text-sm text-muted-foreground">Tablet</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
