import {
  Injectable,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { CACHE_TTL } from '@luxe-tress/shared';
import { Prisma } from '@prisma/client';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async getDashboardStats(params?: { dateFrom?: string; dateTo?: string }) {
    const cacheKey = params?.dateFrom ? `analytics:dashboard:${params.dateFrom}:${params.dateTo}` : 'analytics:dashboard';
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const dateFilter: Prisma.OrderWhereInput = params?.dateFrom && params?.dateTo
      ? { createdAt: { gte: new Date(params.dateFrom), lte: new Date(params.dateTo) } }
      : {};

    const [
      totalRevenue,
      revenueThisMonth,
      revenueLastMonth,
      totalOrders,
      ordersThisMonth,
      totalCustomers,
      customersThisMonth,
      totalProducts,
      lowStockProducts,
      pendingOrders,
      recentOrders,
      topProducts,
    ] = await Promise.all([
      this.prisma.order.aggregate({
        where: { status: { not: 'CANCELLED' }, ...dateFilter },
        _sum: { total: true },
      }),
      this.prisma.order.aggregate({
        where: {
          status: { not: 'CANCELLED' },
          createdAt: { gte: startOfMonth },
        },
        _sum: { total: true },
      }),
      this.prisma.order.aggregate({
        where: {
          status: { not: 'CANCELLED' },
          createdAt: { gte: startOfLastMonth, lte: endOfLastMonth },
        },
        _sum: { total: true },
      }),
      this.prisma.order.count({
        where: { status: { not: 'CANCELLED' }, ...dateFilter },
      }),
      this.prisma.order.count({
        where: {
          status: { not: 'CANCELLED' },
          createdAt: { gte: startOfMonth },
        },
      }),
      this.prisma.user.count({ where: { role: 'CUSTOMER' } }),
      this.prisma.user.count({
        where: {
          role: 'CUSTOMER',
          createdAt: { gte: startOfMonth },
        },
      }),
      this.prisma.product.count(),
      this.prisma.inventory.findMany({
        where: {
          quantity: { lte: 5 },
          trackInventory: true,
          product: { status: 'ACTIVE' },
        },
        include: {
          product: { select: { id: true, name: true, slug: true } },
        },
        take: 10,
      }),
      this.prisma.order.count({
        where: { status: 'PENDING' },
      }),
      this.prisma.order.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, firstName: true, lastName: true } },
        },
      }),
      this.prisma.orderItem.groupBy({
        by: ['productId'],
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5,
      }),
    ]);

    const topProductIds = topProducts.map((item) => item.productId);
    const topProductDetails = await this.prisma.product.findMany({
      where: { id: { in: topProductIds } },
      include: {
        images: { take: 1 },
        inventory: { select: { quantity: true } },
      },
    });
    const topProductMap = new Map(topProductDetails.map((p) => [p.id, p]));

    const stats = {
      revenue: {
        total: totalRevenue._sum.total || 0,
        thisMonth: revenueThisMonth._sum.total || 0,
        lastMonth: revenueLastMonth._sum.total || 0,
      },
      orders: {
        total: totalOrders,
        thisMonth: ordersThisMonth,
        pending: pendingOrders,
      },
      customers: {
        total: totalCustomers,
        thisMonth: customersThisMonth,
      },
      products: {
        total: totalProducts,
        lowStock: lowStockProducts.length,
        lowStockList: lowStockProducts,
      },
      recentOrders,
      topProducts: topProducts.map((item) => ({
        productId: item.productId,
        totalSold: item._sum.quantity,
        product: topProductMap.get(item.productId) || null,
      })),
    };

    await this.redis.set(cacheKey, JSON.stringify(stats), CACHE_TTL.SHORT);
    return stats;
  }

  async getSalesAnalytics(params: {
    dateFrom?: string;
    dateTo?: string;
    groupBy?: 'day' | 'week' | 'month';
  }) {
    const { dateFrom, dateTo, groupBy = 'day' } = params;

    const where: Prisma.OrderWhereInput = {
      status: { not: 'CANCELLED' },
      ...(dateFrom &&
        dateTo && {
          createdAt: {
            gte: new Date(dateFrom),
            lte: new Date(dateTo),
          },
        }),
    };

    const orders = await this.prisma.order.findMany({
      where,
      select: {
        total: true,
        createdAt: true,
        status: true,
        paymentStatus: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    const grouped: Record<string, { revenue: number; count: number }> = {};

    for (const order of orders) {
      let key: string;
      const date = new Date(order.createdAt);

      if (groupBy === 'day') {
        key = date.toISOString().split('T')[0];
      } else if (groupBy === 'week') {
        const startOfYear = new Date(date.getFullYear(), 0, 1);
        const weekNumber = Math.ceil(
          ((date.getTime() - startOfYear.getTime()) / 86400000 + startOfYear.getDay() + 1) / 7,
        );
        key = `${date.getFullYear()}-W${String(weekNumber).padStart(2, '0')}`;
      } else {
        key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      }

      if (!grouped[key]) {
        grouped[key] = { revenue: 0, count: 0 };
      }

      grouped[key].revenue += order.total;
      grouped[key].count += 1;
    }

    return {
      data: Object.entries(grouped).map(([date, values]) => ({
        date,
        ...values,
      })),
      groupBy,
    };
  }

  async getProductAnalytics(params?: { dateFrom?: string; dateTo?: string }) {
    const topSelling = await this.prisma.orderItem.groupBy({
      by: ['productId'],
      _sum: { quantity: true, total: true },
      _count: true,
      orderBy: { _sum: { total: 'desc' } },
      take: 20,
    });

    const productsWithDetails = await Promise.all(
      topSelling.map(async (item) => {
        const product = await this.prisma.product.findUnique({
          where: { id: item.productId },
          select: {
            id: true,
            name: true,
            slug: true,
            price: true,
            images: { take: 1 },
            inventory: { select: { quantity: true } },
          },
        });
        return {
          product,
          totalSold: item._sum.quantity,
          totalRevenue: item._sum.total,
          orderCount: item._count,
        };
      }),
    );

    const categoryBreakdown = await this.prisma.orderItem.groupBy({
      by: ['productId'],
      _sum: { total: true },
    });

    const categoryStats = await Promise.all(
      categoryBreakdown.map(async (item) => {
        const product = await this.prisma.product.findUnique({
          where: { id: item.productId },
          select: { categoryId: true, category: { select: { name: true } } },
        });
        return {
          categoryId: product?.categoryId,
          categoryName: product?.category?.name,
          revenue: item._sum.total,
        };
      }),
    );

    const categoryAggregated = categoryStats.reduce(
      (acc, item) => {
        const key = item.categoryId || 'unknown';
        if (!acc[key]) {
          acc[key] = { name: item.categoryName || 'Unknown', revenue: 0 };
        }
        acc[key].revenue += item.revenue;
        return acc;
      },
      {} as Record<string, { name: string; revenue: number }>,
    );

    return {
      topSelling: productsWithDetails,
      categoryBreakdown: Object.values(categoryAggregated),
    };
  }

  async getUserAnalytics() {
    const [
      totalUsers,
      usersByRole,
      newUsersThisMonth,
      usersWithOrders,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.groupBy({
        by: ['role'],
        _count: true,
      }),
      this.prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(new Date().setDate(1)),
          },
        },
      }),
      this.prisma.user.count({
        where: {
          orders: { some: {} },
        },
      }),
    ]);

    const topCustomers = await this.prisma.user.findMany({
      where: { role: 'CUSTOMER' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        _count: { select: { orders: true } },
        orders: {
          select: { total: true },
        },
      },
      orderBy: { orders: { _count: 'desc' } },
      take: 10,
    });

    const topCustomersWithTotal = topCustomers.map((customer) => ({
      id: customer.id,
      firstName: customer.firstName,
      lastName: customer.lastName,
      email: customer.email,
      orderCount: customer._count.orders,
      totalSpent: customer.orders.reduce((sum, order) => sum + order.total, 0),
    }));

    return {
      totalUsers,
      usersByRole: usersByRole.map((item) => ({
        role: item.role,
        count: item._count,
      })),
      newUsersThisMonth,
      conversionRate: totalUsers > 0 ? (usersWithOrders / totalUsers) * 100 : 0,
      topCustomers: topCustomersWithTotal,
    };
  }

  async globalSearch(query: string) {
    const q = { contains: query, mode: 'insensitive' as const };

    const [orders, products, customers] = await Promise.all([
      this.prisma.order.findMany({
        where: {
          OR: [
            { orderNumber: q },
            { user: { email: q } },
          ],
        },
        include: { user: { select: { firstName: true, lastName: true, email: true } } },
        take: 5,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.product.findMany({
        where: {
          OR: [
            { name: q },
            { sku: q },
          ],
        },
        select: { id: true, name: true, slug: true, sku: true, price: true, status: true },
        take: 5,
      }),
      this.prisma.user.findMany({
        where: {
          OR: [
            { firstName: q },
            { lastName: q },
            { email: q },
          ],
        },
        select: { id: true, firstName: true, lastName: true, email: true, role: true, createdAt: true },
        take: 5,
      }),
    ]);

    return { orders, products, customers };
  }

  async exportProducts() {
    const products = await this.prisma.product.findMany({
      include: {
        category: { select: { name: true } },
        brand: { select: { name: true } },
        inventory: { select: { quantity: true, lowStockThreshold: true } },
        images: { select: { url: true }, where: { isPrimary: true }, take: 1 },
      },
      orderBy: { createdAt: 'desc' },
    });

    const rows = [
      ['Name', 'SKU', 'Category', 'Brand', 'Price', 'Status', 'Stock', 'Low Stock Threshold', 'Featured', 'Rating', 'Reviews', 'Total Sold'],
    ];

    for (const p of products) {
      rows.push([
        p.name,
        p.sku || '',
        p.category?.name || '',
        p.brand?.name || '',
        String(p.price),
        p.status,
        String(p.inventory?.quantity ?? 0),
        String(p.inventory?.lowStockThreshold ?? 5),
        p.isFeatured ? 'Yes' : 'No',
        String(p.averageRating),
        String(p.reviewCount),
        String(p.totalSold),
      ]);
    }

    return rows;
  }

  async trackPageView(data: {
    path: string;
    referrer?: string;
    userAgent?: string;
    ip?: string;
    sessionId?: string;
    userId?: string;
  }) {
    const ua = data.userAgent || '';
    const device = /mobile|android|iphone/i.test(ua) ? 'Mobile' : /tablet|ipad/i.test(ua) ? 'Tablet' : 'Desktop';
    const browser = /chrome/i.test(ua) ? 'Chrome' : /safari/i.test(ua) ? 'Safari' : /firefox/i.test(ua) ? 'Firefox' : /edge/i.test(ua) ? 'Edge' : 'Other';
    const os = /windows/i.test(ua) ? 'Windows' : /mac os/i.test(ua) ? 'macOS' : /iphone|ipad/i.test(ua) ? 'iOS' : /android/i.test(ua) ? 'Android' : /linux/i.test(ua) ? 'Linux' : 'Other';

    return this.prisma.pageView.create({
      data: {
        path: data.path,
        referrer: data.referrer,
        userAgent: data.userAgent,
        ip: data.ip,
        sessionId: data.sessionId,
        userId: data.userId,
        device,
        browser,
        os,
      },
    });
  }

  async getTrafficAnalytics(params?: { dateFrom?: string; dateTo?: string }) {
    const now = new Date();
    const dateFrom = params?.dateFrom ? new Date(params.dateFrom) : new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const dateTo = params?.dateTo ? new Date(params.dateTo) : now;

    const where = { createdAt: { gte: dateFrom, lte: dateTo } };

    const [totalViews, uniqueVisitors, allViews] = await Promise.all([
      this.prisma.pageView.count({ where }),
      this.prisma.pageView.groupBy({ by: ['ip'], where, _count: true }),
      this.prisma.pageView.findMany({
        where,
        select: { path: true, referrer: true, device: true, browser: true, os: true, createdAt: true, sessionId: true },
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    const visitorCount = uniqueVisitors.length;
    const avgSessionDuration = 0;

    const byDay: Record<string, { date: string; visitors: Set<string>; pageViews: number; sessions: Set<string> }> = {};
    const byPage: Record<string, { page: string; views: number; uniqueVisitors: Set<string> }> = {};
    const byReferrer: Record<string, { source: string; visitors: Set<string> }> = {};
    const byDevice: Record<string, { name: string; count: number }> = {};
    const byBrowser: Record<string, { name: string; count: number }> = {};

    for (const pv of allViews) {
      const dayKey = pv.createdAt.toISOString().split('T')[0];
      if (!byDay[dayKey]) byDay[dayKey] = { date: dayKey, visitors: new Set(), pageViews: 0, sessions: new Set() };
      byDay[dayKey].pageViews++;
      if (pv.ip) byDay[dayKey].visitors.add(pv.ip);
      if (pv.sessionId) byDay[dayKey].sessions.add(pv.sessionId);

      if (!byPage[pv.path]) byPage[pv.path] = { page: pv.path, views: 0, uniqueVisitors: new Set() };
      byPage[pv.path].views++;
      if (pv.ip) byPage[pv.path].uniqueVisitors.add(pv.ip);

      const refName = pv.referrer || 'Direct';
      if (!byReferrer[refName]) byReferrer[refName] = { source: refName, visitors: new Set() };
      if (pv.ip) byReferrer[refName].visitors.add(pv.ip);

      const devName = pv.device || 'Unknown';
      if (!byDevice[devName]) byDevice[devName] = { name: devName, count: 0 };
      byDevice[devName].count++;

      const brName = pv.browser || 'Unknown';
      if (!byBrowser[brName]) byBrowser[brName] = { name: brName, count: 0 };
      byBrowser[brName].count++;
    }

    const trafficOverTime = Object.values(byDay).map(d => ({
      date: d.date,
      visitors: d.visitors.size,
      pageViews: d.pageViews,
      sessions: d.sessions.size,
    }));

    const topPages = Object.values(byPage)
      .sort((a, b) => b.views - a.views)
      .slice(0, 10)
      .map(p => ({ page: p.page, views: p.views, uniqueVisitors: p.uniqueVisitors.size }));

    const referrers = Object.values(byReferrer)
      .sort((a, b) => b.visitors.size - a.visitors.size)
      .slice(0, 10)
      .map(r => ({ source: r.source, visitors: r.visitors.size, percentage: visitorCount > 0 ? Math.round((r.visitors.size / visitorCount) * 100) : 0 }));

    const devices = Object.values(byDevice).map(d => ({
      name: d.name,
      value: totalViews > 0 ? Math.round((d.count / totalViews) * 100) : 0,
      count: d.count,
    }));

    const browsers = Object.values(byBrowser).sort((a, b) => b.count - a.count).map(b => ({
      name: b.name,
      value: totalViews > 0 ? Math.round((b.count / totalViews) * 100) : 0,
      count: b.count,
    }));

    const prevFrom = new Date(dateFrom.getTime() - (dateTo.getTime() - dateFrom.getTime()));
    const prevTo = dateFrom;
    const prevCount = await this.prisma.pageView.count({
      where: { createdAt: { gte: prevFrom, lte: prevTo } },
    });
    const viewsChange = prevCount > 0 ? ((totalViews - prevCount) / prevCount) * 100 : 0;

    return {
      summary: {
        totalVisitors: visitorCount,
        totalPageViews: totalViews,
        viewsChange: Math.round(viewsChange * 10) / 10,
      },
      trafficOverTime,
      topPages,
      referrers,
      devices,
      browsers,
    };
  }

  async exportCustomers() {
    const customers = await this.prisma.user.findMany({
      where: { role: 'CUSTOMER' },
      include: {
        _count: { select: { orders: true } },
        orders: { select: { total: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const rows = [
      ['Name', 'Email', 'Phone', 'Joined', 'Orders', 'Total Spent'],
    ];

    for (const c of customers) {
      rows.push([
        `${c.firstName} ${c.lastName}`,
        c.email,
        c.phone || '',
        new Date(c.createdAt).toISOString().split('T')[0],
        String(c._count.orders),
        String(c.orders.reduce((s, o) => s + o.total, 0)),
      ]);
    }

    return rows;
  }
}
