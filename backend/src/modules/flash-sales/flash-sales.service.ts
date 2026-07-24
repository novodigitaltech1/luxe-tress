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
export class FlashSalesService {
  private readonly logger = new Logger(FlashSalesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findAll(params?: {
    page?: number;
    limit?: number;
    isActive?: boolean;
  }) {
    const { page = 1, limit = 20, isActive } = params || {};
    const skip = (page - 1) * limit;

    const where: Prisma.FlashSaleWhereInput = {
      ...(isActive !== undefined && { isActive }),
    };

    const [flashSales, total] = await Promise.all([
      this.prisma.flashSale.findMany({
        where,
        include: {
          products: {
            include: {
              product: {
                select: { id: true, name: true, slug: true, price: true, images: { take: 1 } },
              },
            },
          },
          _count: { select: { products: true } },
        },
        skip,
        take: limit,
        orderBy: { startDate: 'desc' },
      }),
      this.prisma.flashSale.count({ where }),
    ]);

    return {
      data: flashSales,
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
    const flashSale = await this.prisma.flashSale.findUnique({
      where: { id },
      include: {
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
                price: true,
                stock: true,
                images: { take: 1 },
              },
            },
          },
        },
      },
    });

    if (!flashSale) {
      throw new NotFoundException('Flash sale not found');
    }

    return flashSale;
  }

  async create(data: {
    name: string;
    description?: string;
    discountPercentage: number;
    startDate: string;
    endDate: string;
    productIds?: string[];
  }) {
    if (new Date(data.startDate) >= new Date(data.endDate)) {
      throw new BadRequestException('End date must be after start date');
    }

    const flashSale = await this.prisma.flashSale.create({
      data: {
        name: data.name,
        description: data.description,
        discountPercentage: data.discountPercentage,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        isActive: true,
        products: data.productIds
          ? {
              create: data.productIds.map((productId) => ({ productId })),
            }
          : undefined,
      },
      include: {
        products: {
          include: { product: { select: { id: true, name: true, slug: true } } },
        },
      },
    });

    this.logger.log(`Flash sale created: ${flashSale.id}`);

    return flashSale;
  }

  async update(
    id: string,
    data: Prisma.FlashSaleUpdateInput & { productIds?: string[] },
  ) {
    const flashSale = await this.prisma.flashSale.findUnique({ where: { id } });

    if (!flashSale) {
      throw new NotFoundException('Flash sale not found');
    }

    if (data.productIds) {
      await this.prisma.flashSaleProduct.deleteMany({
        where: { flashSaleId: id },
      });

      if (data.productIds.length > 0) {
        await this.prisma.flashSaleProduct.createMany({
          data: data.productIds.map((productId) => ({
            flashSaleId: id,
            productId,
          })),
        });
      }
    }

    const { productIds, ...updateData } = data;

    const updated = await this.prisma.flashSale.update({
      where: { id },
      data: updateData,
      include: {
        products: {
          include: { product: { select: { id: true, name: true, slug: true } } },
        },
      },
    });

    this.logger.log(`Flash sale updated: ${id}`);

    return updated;
  }

  async delete(id: string) {
    const flashSale = await this.prisma.flashSale.findUnique({ where: { id } });

    if (!flashSale) {
      throw new NotFoundException('Flash sale not found');
    }

    await this.prisma.flashSale.delete({ where: { id } });

    this.logger.log(`Flash sale deleted: ${id}`);

    return { message: 'Flash sale deleted successfully' };
  }

  async getActive() {
    const now = new Date();

    const flashSales = await this.prisma.flashSale.findMany({
      where: {
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
      include: {
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
                price: true,
                stock: true,
                images: { take: 1 },
              },
            },
          },
        },
      },
      orderBy: { endDate: 'asc' },
    });

    return flashSales;
  }
}
