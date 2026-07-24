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

  async getDashboardStats() {
    const cacheKey = 'analytics:dashboard';
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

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
        where: { status: { not: 'CANCELLED' } },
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
        where: { status: { not: 'CANCELLED' } },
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
      this.prisma.product.findMany({
        where: {
          stock: { lte: Prisma.raw('low_stock_threshold') },
        },
        select: { id: true, name: true, sku: true, stock: true },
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
            stock: true,
            images: { take: 1 },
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
      avgOrdersPerUser,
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
      this.prisma.order.aggregate({
        _avg: { total: true },
        _count: true,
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
}
