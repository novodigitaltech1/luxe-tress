import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { CACHE_TTL } from '@luxe-tress/shared';
import { Prisma } from '@prisma/client';

@Injectable()
export class CustomersService {
  private readonly logger = new Logger(CustomersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const {
      page = 1,
      limit = 20,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = params;

    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {
      role: 'CUSTOMER',
      ...(search && {
        OR: [
          { email: { contains: search, mode: 'insensitive' } },
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [customers, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          avatar: true,
          isActive: true,
          isEmailVerified: true,
          lastLoginAt: true,
          createdAt: true,
          _count: {
            select: {
              orders: true,
              reviews: true,
            },
          },
          orders: {
            select: { total: true },
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      this.prisma.user.count({ where }),
    ]);

    const customersWithSpend = customers.map((customer) => ({
      ...customer,
      totalSpent: customer.orders.reduce((sum, order) => sum + order.total, 0),
      lastOrder: customer.orders[0] || null,
      orders: undefined,
    }));

    return {
      data: customersWithSpend,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page < Math.ceil(total / limit),
        hasPreviousPage: page > 1,
      },
    };
  }

  async findById(id: string) {
    const customer = await this.prisma.user.findFirst({
      where: { id, role: 'CUSTOMER' },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        avatar: true,
        isActive: true,
        isEmailVerified: true,
        lastLoginAt: true,
        createdAt: true,
        addresses: true,
        _count: {
          select: {
            orders: true,
            reviews: true,
            wishlist: true,
          },
        },
      },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    return customer;
  }

  async getOrders(
    customerId: string,
    params?: { page?: number; limit?: number },
  ) {
    const { page = 1, limit = 10 } = params || {};
    const skip = (page - 1) * limit;

    const customer = await this.prisma.user.findFirst({
      where: { id: customerId, role: 'CUSTOMER' },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where: { userId: customerId },
        include: {
          items: {
            include: {
              product: { select: { id: true, name: true, slug: true } },
            },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count({ where: { userId: customerId } }),
    ]);

    return {
      data: orders,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page < Math.ceil(total / limit),
        hasPreviousPage: page > 1,
      },
    };
  }

  async getStats(customerId: string) {
    const customer = await this.prisma.user.findFirst({
      where: { id: customerId, role: 'CUSTOMER' },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    const [orderStats, recentOrders] = await Promise.all([
      this.prisma.order.aggregate({
        where: { userId: customerId },
        _sum: { total: true },
        _count: true,
        _avg: { total: true },
      }),
      this.prisma.order.findMany({
        where: { userId: customerId },
        select: { id: true, orderNumber: true, total: true, status: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
    ]);

    return {
      totalOrders: orderStats._count,
      totalSpent: orderStats._sum.total || 0,
      averageOrderValue: orderStats._avg.total || 0,
      recentOrders,
    };
  }

  async remove(id: string) {
    const customer = await this.prisma.user.findFirst({
      where: { id, role: 'CUSTOMER' },
      include: { _count: { select: { orders: true } } },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    if (customer._count.orders > 0) {
      throw new BadRequestException(
        `Cannot delete customer with ${customer._count.orders} existing order(s). Deactivate the account instead.`,
      );
    }

    await this.prisma.user.delete({ where: { id } });
    await this.redis.delPattern('customers:*');

    this.logger.log(`Customer deleted: ${customer.email}`);
    return { message: 'Customer deleted successfully' };
  }
}
