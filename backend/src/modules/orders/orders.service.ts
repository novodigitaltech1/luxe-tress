import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { EmailService } from '../email/email.service';
import { CACHE_TTL } from '@luxe-tress/shared';
import { Prisma, OrderStatus, PaymentStatus, PaymentMethod } from '@prisma/client';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly email: EmailService,
  ) {}

  async findAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: OrderStatus;
    paymentStatus?: PaymentStatus;
    userId?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    dateFrom?: string;
    dateTo?: string;
  }) {
    const {
      page = 1,
      limit = 20,
      search,
      status,
      paymentStatus,
      userId,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      dateFrom,
      dateTo,
    } = params;

    const skip = (page - 1) * limit;

    const where: Prisma.OrderWhereInput = {
      ...(search && {
        OR: [
          { orderNumber: { contains: search, mode: 'insensitive' } },
          { user: { email: { contains: search, mode: 'insensitive' } } },
        ],
      }),
      ...(status && { status }),
      ...(paymentStatus && { paymentStatus }),
      ...(userId && { userId }),
      ...(dateFrom &&
        dateTo && {
          createdAt: { gte: new Date(dateFrom), lte: new Date(dateTo) },
        }),
    };

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
          items: {
            include: {
              product: { select: { id: true, name: true, slug: true } },
              variant: { select: { id: true, name: true } },
            },
          },
          shippingAddress: true,
          _count: { select: { items: true } },
        },
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      this.prisma.order.count({ where }),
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

  async findById(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
        items: {
          include: {
            product: {
              select: { id: true, name: true, slug: true, images: { take: 1 } },
            },
            variant: true,
          },
        },
        shippingAddress: true,
        billingAddress: true,
        payment: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async findByNumber(orderNumber: string) {
    const order = await this.prisma.order.findUnique({
      where: { orderNumber },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        items: {
          include: {
            product: { select: { id: true, name: true, slug: true } },
            variant: true,
          },
        },
        shippingAddress: true,
        payment: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async create(userId: string, dto: CreateOrderDto) {
    const orderNumber = await this.generateOrderNumber();

    const paymentMethodMap: Record<string, PaymentMethod> = {
      card: PaymentMethod.STRIPE,
      cod: PaymentMethod.CASH_ON_DELIVERY,
      bank: PaymentMethod.MANUAL,
    };

    const order = await this.prisma.$transaction(async (tx) => {
      const shippingAddr = await tx.address.create({
        data: {
          userId,
          firstName: dto.shippingAddress.firstName,
          lastName: dto.shippingAddress.lastName,
          company: dto.shippingAddress.company,
          address1: dto.shippingAddress.address1,
          address2: dto.shippingAddress.address2,
          city: dto.shippingAddress.city,
          state: dto.shippingAddress.state,
          postalCode: dto.shippingAddress.postalCode,
          country: dto.shippingAddress.country,
          phone: dto.shippingAddress.phone,
        },
      });

      let billingAddr = shippingAddr;
      if (dto.billingAddress) {
        billingAddr = await tx.address.create({
          data: {
            userId,
            firstName: dto.billingAddress.firstName,
            lastName: dto.billingAddress.lastName,
            company: dto.billingAddress.company,
            address1: dto.billingAddress.address1,
            address2: dto.billingAddress.address2,
            city: dto.billingAddress.city,
            state: dto.billingAddress.state,
            postalCode: dto.billingAddress.postalCode,
            country: dto.billingAddress.country,
            phone: dto.billingAddress.phone,
          },
        });
      }

      const createdOrder = await tx.order.create({
        data: {
          orderNumber,
          userId,
          subtotal: dto.subtotal,
          taxAmount: dto.tax,
          shippingAmount: dto.shipping,
          total: dto.total,
          paymentMethod: paymentMethodMap[dto.paymentMethod] || PaymentMethod.MANUAL,
          notes: dto.notes,
          couponCode: dto.couponCode,
          status: OrderStatus.PENDING,
          paymentStatus: PaymentStatus.PENDING,
          shippingAddressId: shippingAddr.id,
          billingAddressId: billingAddr.id,
          items: {
            create: dto.items.map((item) => ({
              productId: item.productId,
              variantId: item.variantId || null,
              quantity: item.quantity,
              price: item.price,
              total: item.price * item.quantity,
            })),
          },
        },
        include: {
          user: { select: { id: true, email: true, firstName: true, lastName: true } },
          items: true,
          shippingAddress: true,
          billingAddress: true,
        },
      });

      for (const item of dto.items) {
        const inventory = await tx.inventory.findUnique({
          where: { productId: item.productId },
        });
        if (inventory && inventory.trackInventory) {
          await tx.inventory.update({
            where: { productId: item.productId },
            data: { quantity: { decrement: item.quantity } },
          });
          await tx.inventoryMovement.create({
            data: {
              inventoryId: inventory.id,
              type: 'SOLD',
              quantity: -item.quantity,
              referenceId: createdOrder.id,
              referenceType: 'ORDER',
            },
          });
        }
      }

      return createdOrder;
    });

    await this.redis.delPattern('orders:*');
    await this.redis.delPattern('analytics:*');
    this.logger.log(`Order created: ${order.orderNumber}`);

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user?.email) {
      this.email.sendOrderConfirmation({
        orderNumber: order.orderNumber,
        email: user.email,
        firstName: user.firstName || 'Customer',
        items: order.items.map((i) => ({
          name: (i as any).product?.name || 'Product',
          quantity: i.quantity,
          price: i.price,
        })),
        total: order.total,
      }).catch((err) => this.logger.error(`Failed to send order email: ${err.message}`));
    }

    return order;
  }

  async updateStatus(id: string, status: OrderStatus, note?: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const validTransitions: Record<OrderStatus, OrderStatus[]> = {
      [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED, OrderStatus.ON_HOLD],
      [OrderStatus.CONFIRMED]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
      [OrderStatus.PROCESSING]: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
      [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED, OrderStatus.RETURNED],
      [OrderStatus.DELIVERED]: [OrderStatus.RETURNED],
      [OrderStatus.CANCELLED]: [],
      [OrderStatus.RETURNED]: [OrderStatus.REFUNDED],
      [OrderStatus.REFUNDED]: [],
      [OrderStatus.ON_HOLD]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
    };

    if (!validTransitions[order.status]?.includes(status)) {
      throw new BadRequestException(
        `Cannot transition from ${order.status} to ${status}`,
      );
    }

    const updateData: Prisma.OrderUpdateInput = { status };
    if (status === OrderStatus.SHIPPED) {
      updateData.shippedAt = new Date();
    } else if (status === OrderStatus.DELIVERED) {
      updateData.deliveredAt = new Date();
    } else if (status === OrderStatus.CANCELLED) {
      updateData.cancelledAt = new Date();
      if (note) updateData.cancelReason = note;
    }
    if (note && status !== OrderStatus.CANCELLED) {
      updateData.notes = note;
    }

    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: updateData,
      include: {
        user: { select: { id: true, email: true, firstName: true, lastName: true } },
      },
    });

    if (status === OrderStatus.CANCELLED) {
      const items = await this.prisma.orderItem.findMany({ where: { orderId: id } });
      for (const item of items) {
        const inventory = await this.prisma.inventory.findUnique({
          where: { productId: item.productId },
        });
        if (inventory) {
          await this.prisma.inventory.update({
            where: { productId: item.productId },
            data: { quantity: { increment: item.quantity } },
          });
          await this.prisma.inventoryMovement.create({
            data: {
              inventoryId: inventory.id,
              type: 'RETURN',
              quantity: item.quantity,
              referenceId: id,
              referenceType: 'ORDER_CANCEL',
            },
          });
        }
      }
    }

    await this.redis.delPattern('orders:*');
    await this.redis.delPattern('analytics:*');
    this.logger.log(`Order ${order.orderNumber} status: ${order.status} -> ${status}`);

    const fullOrder = await this.prisma.order.findUnique({
      where: { id },
      include: { user: { select: { email: true, firstName: true } } },
    });
    if (fullOrder?.user?.email) {
      const emailData = {
        orderNumber: fullOrder.orderNumber,
        email: fullOrder.user.email,
        firstName: fullOrder.user.firstName || 'Customer',
      };
      if (status === OrderStatus.SHIPPED) {
        this.email.sendOrderShipped({ ...emailData, trackingNumber: updatedOrder.trackingNumber || undefined, shippingCarrier: updatedOrder.shippingCarrier || undefined })
          .catch((err) => this.logger.error(`Failed to send shipping email: ${err.message}`));
      } else if (status === OrderStatus.DELIVERED) {
        this.email.sendOrderDelivered(emailData)
          .catch((err) => this.logger.error(`Failed to send delivery email: ${err.message}`));
      }
    }

    return updatedOrder;
  }

  async updatePaymentStatus(id: string, paymentStatus: PaymentStatus) {
    const order = await this.prisma.order.findUnique({ where: { id } });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: { paymentStatus },
      include: {
        user: { select: { id: true, email: true, firstName: true, lastName: true } },
        items: true,
        shippingAddress: true,
        payment: true,
      },
    });

    await this.redis.delPattern('orders:*');
    await this.redis.delPattern('analytics:*');
    this.logger.log(`Order ${order.orderNumber} payment: ${order.paymentStatus} -> ${paymentStatus}`);

    return updatedOrder;
  }

  async updateNotes(id: string, notes: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: { notes },
      include: { user: { select: { id: true, email: true, firstName: true, lastName: true } } },
    });

    await this.redis.delPattern('orders:*');
    return updatedOrder;
  }

  async bulkUpdateStatus(ids: string[], status: OrderStatus) {
    const result = await this.prisma.order.updateMany({
      where: { id: { in: ids } },
      data: { status },
    });

    await this.redis.delPattern('orders:*');
    await this.redis.delPattern('analytics:*');

    return { updated: result.count, status };
  }

  async cancel(id: string, reason?: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.status === OrderStatus.CANCELLED) {
      throw new BadRequestException('Order is already cancelled');
    }

    if (
      order.status === OrderStatus.SHIPPED ||
      order.status === OrderStatus.DELIVERED
    ) {
      throw new BadRequestException('Cannot cancel shipped or delivered order');
    }

    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: {
        status: OrderStatus.CANCELLED,
        cancelReason: reason,
        cancelledAt: new Date(),
      },
    });

    for (const item of order.items) {
      const inventory = await this.prisma.inventory.findUnique({
        where: { productId: item.productId },
      });
      if (inventory) {
        await this.prisma.inventory.update({
          where: { productId: item.productId },
          data: { quantity: { increment: item.quantity } },
        });
        await this.prisma.inventoryMovement.create({
          data: {
            inventoryId: inventory.id,
            type: 'RETURN',
            quantity: item.quantity,
            referenceId: id,
            referenceType: 'ORDER_CANCEL',
          },
        });
      }
    }

    await this.redis.delPattern('orders:*');
    await this.redis.delPattern('analytics:*');
    this.logger.log(`Order cancelled: ${order.orderNumber}`);

    return updatedOrder;
  }

  async getByUser(userId: string, params?: { page?: number; limit?: number }) {
    const { page = 1, limit = 10 } = params || {};
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where: { userId },
        include: {
          items: {
            include: {
              product: { select: { id: true, name: true, slug: true, images: { take: 1 } } },
              variant: { select: { id: true, name: true } },
            },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count({ where: { userId } }),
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

  async exportOrders(params: { status?: OrderStatus; dateFrom?: string; dateTo?: string }) {
    const { status, dateFrom, dateTo } = params;

    const where: Prisma.OrderWhereInput = {
      ...(status && { status }),
      ...(dateFrom && dateTo && {
        createdAt: { gte: new Date(dateFrom), lte: new Date(dateTo) },
      }),
    };

    const orders = await this.prisma.order.findMany({
      where,
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
        items: {
          include: {
            product: { select: { name: true } },
          },
        },
        shippingAddress: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const rows = [
      ['Order #', 'Date', 'Customer', 'Email', 'Status', 'Payment Status', 'Payment Method', 'Subtotal', 'Tax', 'Shipping', 'Total', 'Items', 'Shipping Address'],
    ];

    for (const order of orders) {
      const addr = order.shippingAddress;
      rows.push([
        order.orderNumber,
        new Date(order.createdAt).toISOString().split('T')[0],
        `${order.user?.firstName || ''} ${order.user?.lastName || ''}`.trim(),
        order.user?.email || '',
        order.status,
        order.paymentStatus,
        order.paymentMethod || '',
        String(order.subtotal),
        String(order.taxAmount),
        String(order.shippingAmount),
        String(order.total),
        order.items.map((i) => `${i.product?.name || 'Product'} x${i.quantity}`).join('; '),
        addr ? `${addr.address1}, ${addr.city}, ${addr.state} ${addr.postalCode}` : '',
      ]);
    }

    return rows;
  }

  private async generateOrderNumber(): Promise<string> {
    const date = new Date();
    const prefix = `ORD-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
    const count = await this.prisma.order.count({
      where: {
        orderNumber: { startsWith: prefix },
      },
    });
    return `${prefix}-${String(count + 1).padStart(5, '0')}`;
  }
}
