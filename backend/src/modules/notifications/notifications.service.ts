import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findAll(params?: { unreadOnly?: boolean }) {
    const where: Prisma.NotificationWhereInput = {
      ...(params?.unreadOnly && { read: false }),
    };

    const [notifications, total, unreadCount] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      this.prisma.notification.count({ where }),
      this.prisma.notification.count({ where: { read: false } }),
    ]);

    return { notifications, total, unreadCount };
  }

  async markAsRead(id: string) {
    return this.prisma.notification.update({
      where: { id },
      data: { read: true },
    });
  }

  async markAllAsRead() {
    await this.prisma.notification.updateMany({
      where: { read: false },
      data: { read: true },
    });
    return { message: 'All notifications marked as read' };
  }

  async create(data: { title: string; message: string; type?: string; link?: string }) {
    return this.prisma.notification.create({
      data: {
        title: data.title,
        message: data.message,
        type: data.type || 'info',
        link: data.link || null,
      },
    });
  }

  async generateFromRecentOrders() {
    const recentOrders = await this.prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { user: { select: { firstName: true, lastName: true } } },
    });

    for (const order of recentOrders) {
      const existing = await this.prisma.notification.findFirst({
        where: { title: `New order ${order.orderNumber}` },
      });
      if (!existing) {
        const name = order.user
          ? `${order.user.firstName} ${order.user.lastName}`
          : 'Customer';
        await this.create({
          title: `New order ${order.orderNumber}`,
          message: `${name} placed an order for $${order.total.toFixed(2)}`,
          type: 'success',
          link: `/orders`,
        });
      }
    }
  }

  async generateFromLowStock() {
    const lowStockProducts = await this.prisma.product.findMany({
      where: {
        inventory: { some: { quantity: { lte: 5 }, trackInventory: true } },
        status: 'ACTIVE',
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { inventory: true },
    });

    for (const product of lowStockProducts) {
      const qty = product.inventory[0]?.quantity ?? 0;
      const existing = await this.prisma.notification.findFirst({
        where: { title: `Low stock: ${product.name}` },
      });
      if (!existing) {
        await this.create({
          title: `Low stock: ${product.name}`,
          message: `Only ${qty} units remaining`,
          type: 'warning',
          link: `/products`,
        });
      }
    }
  }

  async generateFromNewReviews() {
    const recentReviews = await this.prisma.review.findMany({
      where: { isApproved: true },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        product: { select: { name: true } },
        user: { select: { firstName: true, lastName: true } },
      },
    });

    for (const review of recentReviews) {
      const existing = await this.prisma.notification.findFirst({
        where: { title: `New review on ${review.product?.name || 'product'}` },
      });
      if (!existing) {
        const name = review.user
          ? `${review.user.firstName} ${review.user.lastName}`
          : 'Customer';
        await this.create({
          title: `New review on ${review.product?.name || 'product'}`,
          message: `${name} left a ${review.rating}-star review`,
          type: 'info',
          link: `/reviews`,
        });
      }
    }
  }

  async seedAll() {
    await this.generateFromRecentOrders();
    await this.generateFromLowStock();
    await this.generateFromNewReviews();
    this.logger.log('Notifications seeded from recent data');
  }
}
