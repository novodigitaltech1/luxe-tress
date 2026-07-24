import {
  Injectable,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CACHE_TTL } from '@luxe-tress/shared';
import { Prisma } from '@prisma/client';

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getSalesReport(params: {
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

    const [
      totalRevenue,
      totalOrders,
      avgOrderValue,
      ordersByStatus,
      revenueByDay,
    ] = await Promise.all([
      this.prisma.order.aggregate({
        where,
        _sum: { total: true },
        _avg: { total: true },
      }),
      this.prisma.order.count({ where }),
      this.prisma.order.aggregate({
        where,
        _avg: { total: true },
      }),
      this.prisma.order.groupBy({
        by: ['status'],
        where,
        _count: true,
        _sum: { total: true },
      }),
      this.prisma.order.findMany({
        where,
        select: { total: true, createdAt: true },
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    const grouped: Record<string, { revenue: number; count: number }> = {};
    for (const order of revenueByDay) {
      const date = new Date(order.createdAt);
      let key: string;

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
      summary: {
        totalRevenue: totalRevenue._sum.total || 0,
        totalOrders,
        averageOrderValue: avgOrderValue._avg.total || 0,
      },
      byStatus: ordersByStatus.map((item) => ({
        status: item.status,
        count: item._count,
        revenue: item._sum.total || 0,
      })),
      byPeriod: Object.entries(grouped).map(([date, values]) => ({
        date,
        ...values,
      })),
    };
  }

  async getInventoryReport() {
    const [
      totalProducts,
      totalStockValue,
      lowStockProducts,
      outOfStockProducts,
      stockByCategory,
    ] = await Promise.all([
      this.prisma.product.count(),
      this.prisma.product.aggregate({
        _sum: { stock: true },
      }),
      this.prisma.product.findMany({
        where: {
          stock: { gt: 0 },
          lowStockThreshold: { not: null },
        },
        select: {
          id: true,
          name: true,
          sku: true,
          stock: true,
          lowStockThreshold: true,
          price: true,
        },
      }),
      this.prisma.product.findMany({
        where: { stock: 0 },
        select: { id: true, name: true, sku: true },
      }),
      this.prisma.product.groupBy({
        by: ['categoryId'],
        _sum: { stock: true },
        _count: true,
      }),
    ]);

    const lowStock = lowStockProducts.filter(
      (p) => p.stock <= (p.lowStockThreshold || 10),
    );

    const categoriesWithNames = await Promise.all(
      stockByCategory.map(async (item) => {
        const category = await this.prisma.category.findUnique({
          where: { id: item.categoryId || '' },
          select: { name: true },
        });
        return {
          categoryId: item.categoryId,
          categoryName: category?.name || 'Uncategorized',
          totalStock: item._sum.stock || 0,
          productCount: item._count,
        };
      }),
    );

    return {
      summary: {
        totalProducts,
        totalStock: totalStockValue._sum.stock || 0,
        lowStockCount: lowStock.length,
        outOfStockCount: outOfStockProducts.length,
      },
      lowStock,
      outOfStock: outOfStockProducts,
      byCategory: categoriesWithNames,
    };
  }

  async getCustomerReport(params?: { dateFrom?: string; dateTo?: string }) {
    const where: Prisma.UserWhereInput = {
      role: 'CUSTOMER',
      ...(params?.dateFrom &&
        params?.dateTo && {
          createdAt: {
            gte: new Date(params.dateFrom),
            lte: new Date(params.dateTo),
          },
        }),
    };

    const [
      totalCustomers,
      newCustomers,
      customersWithOrders,
      topSpenders,
      customerOrderStats,
    ] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.count({
        where: {
          ...where,
          createdAt: {
            gte: new Date(new Date().setDate(1)),
          },
        },
      }),
      this.prisma.user.count({
        where: {
          role: 'CUSTOMER',
          orders: { some: {} },
        },
      }),
      this.prisma.user.findMany({
        where: { role: 'CUSTOMER' },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          createdAt: true,
          _count: { select: { orders: true } },
          orders: {
            select: { total: true },
          },
        },
        orderBy: { orders: { _count: 'desc' } },
        take: 20,
      }),
      this.prisma.user.aggregate({
        where: { role: 'CUSTOMER' },
        _count: true,
      }),
    ]);

    const topSpendersWithTotal = topSpenders.map((customer) => ({
      id: customer.id,
      firstName: customer.firstName,
      lastName: customer.lastName,
      email: customer.email,
      joinDate: customer.createdAt,
      orderCount: customer._count.orders,
      totalSpent: customer.orders.reduce((sum, order) => sum + order.total, 0),
    }));

    return {
      summary: {
        totalCustomers,
        newCustomersThisMonth: newCustomers,
        activeCustomers: customersWithOrders,
        conversionRate:
          totalCustomers > 0
            ? Math.round((customersWithOrders / totalCustomers) * 100)
            : 0,
      },
      topSpenders: topSpendersWithTotal,
    };
  }
}
