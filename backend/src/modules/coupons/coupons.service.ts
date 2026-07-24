import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { CACHE_TTL } from '@luxe-tress/shared';
import { Prisma, CouponType } from '@prisma/client';

@Injectable()
export class CouponsService {
  private readonly logger = new Logger(CouponsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findAll(params?: {
    page?: number;
    limit?: number;
    search?: string;
    isActive?: boolean;
  }) {
    const { page = 1, limit = 20, search, isActive } = params || {};
    const skip = (page - 1) * limit;

    const where: Prisma.CouponWhereInput = {
      ...(search && {
        OR: [
          { code: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(isActive !== undefined && { isActive }),
    };

    const [coupons, total] = await Promise.all([
      this.prisma.coupon.findMany({
        where,
        include: { _count: { select: { orders: true } } },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.coupon.count({ where }),
    ]);

    return {
      data: coupons,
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
    const coupon = await this.prisma.coupon.findUnique({
      where: { id },
      include: {
        _count: { select: { orders: true } },
        orders: {
          select: { id: true, orderNumber: true, total: true, createdAt: true },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }

    return coupon;
  }

  async create(data: Prisma.CouponCreateInput) {
    const existing = await this.prisma.coupon.findUnique({
      where: { code: (data.code as string).toUpperCase() },
    });

    if (existing) {
      throw new ConflictException('Coupon with this code already exists');
    }

    const coupon = await this.prisma.coupon.create({
      data: {
        ...data,
        code: (data.code as string).toUpperCase(),
      },
    });

    this.logger.log(`Coupon created: ${coupon.code}`);

    return coupon;
  }

  async update(id: string, data: Prisma.CouponUpdateInput) {
    const coupon = await this.prisma.coupon.findUnique({ where: { id } });

    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }

    if (data.code) {
      const existing = await this.prisma.coupon.findFirst({
        where: { code: (data.code as string).toUpperCase(), id: { not: id } },
      });
      if (existing) {
        throw new ConflictException('Coupon with this code already exists');
      }
      data.code = (data.code as string).toUpperCase() as any;
    }

    const updated = await this.prisma.coupon.update({
      where: { id },
      data,
    });

    this.logger.log(`Coupon updated: ${id}`);

    return updated;
  }

  async delete(id: string) {
    const coupon = await this.prisma.coupon.findUnique({
      where: { id },
      include: { _count: { select: { orders: true } } },
    });

    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }

    if (coupon._count.orders > 0) {
      throw new BadRequestException('Cannot delete coupon with existing orders');
    }

    await this.prisma.coupon.delete({ where: { id } });

    this.logger.log(`Coupon deleted: ${id}`);

    return { message: 'Coupon deleted successfully' };
  }

  async validate(code: string, userId?: string) {
    const coupon = await this.prisma.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }

    if (!coupon.isActive) {
      throw new BadRequestException('Coupon is not active');
    }

    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      throw new BadRequestException('Coupon has expired');
    }

    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      throw new BadRequestException('Coupon usage limit reached');
    }

    if (coupon.usageLimitPerUser && userId) {
      const userUsage = await this.prisma.order.count({
        where: {
          userId,
          couponId: coupon.id,
        },
      });
      if (userUsage >= coupon.usageLimitPerUser) {
        throw new BadRequestException('You have reached the usage limit for this coupon');
      }
    }

    if (coupon.minOrderAmount) {
      return {
        valid: true,
        coupon,
        minOrderAmount: coupon.minOrderAmount,
        message: `Minimum order amount is ${coupon.minOrderAmount}`,
      };
    }

    return { valid: true, coupon, message: 'Coupon is valid' };
  }
}
