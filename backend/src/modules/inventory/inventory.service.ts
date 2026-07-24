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
export class InventoryService {
  private readonly logger = new Logger(InventoryService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async getStock(productId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: {
        id: true,
        name: true,
        sku: true,
        stock: true,
        lowStockThreshold: true,
        variants: {
          select: {
            id: true,
            name: true,
            sku: true,
            stock: true,
            lowStockThreshold: true,
          },
        },
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const movements = await this.prisma.inventoryMovement.findMany({
      where: { productId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return {
      product: {
        id: product.id,
        name: product.name,
        sku: product.sku,
        stock: product.stock,
        lowStockThreshold: product.lowStockThreshold,
        isLowStock: product.stock <= (product.lowStockThreshold || 10),
      },
      variants: product.variants.map((v) => ({
        ...v,
        isLowStock: v.stock <= (v.lowStockThreshold || 10),
      })),
      recentMovements: movements,
    };
  }

  async updateStock(
    productId: string,
    data: {
      quantity: number;
      type: 'ADJUSTMENT' | 'RESTOCK' | 'RETURN' | 'DAMAGE';
      note?: string;
      variantId?: string;
    },
  ) {
    if (data.variantId) {
      const variant = await this.prisma.productVariant.findUnique({
        where: { id: data.variantId },
      });

      if (!variant) {
        throw new NotFoundException('Variant not found');
      }

      const newStock = variant.stock + data.quantity;
      if (newStock < 0) {
        throw new BadRequestException('Stock cannot be negative');
      }

      const [updatedVariant] = await this.prisma.$transaction([
        this.prisma.productVariant.update({
          where: { id: data.variantId },
          data: { stock: newStock },
        }),
        this.prisma.inventoryMovement.create({
          data: {
            productId,
            variantId: data.variantId,
            quantity: data.quantity,
            type: data.type,
            note: data.note,
            stockBefore: variant.stock,
            stockAfter: newStock,
          },
        }),
      ]);

      this.logger.log(
        `Variant stock updated: ${data.variantId}, ${variant.stock} -> ${newStock}`,
      );

      return updatedVariant;
    }

    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const newStock = product.stock + data.quantity;
    if (newStock < 0) {
      throw new BadRequestException('Stock cannot be negative');
    }

    const [updatedProduct] = await this.prisma.$transaction([
      this.prisma.product.update({
        where: { id: productId },
        data: { stock: newStock },
      }),
      this.prisma.inventoryMovement.create({
        data: {
          productId,
          quantity: data.quantity,
          type: data.type,
          note: data.note,
          stockBefore: product.stock,
          stockAfter: newStock,
        },
      }),
    ]);

    this.logger.log(
      `Stock updated: ${productId}, ${product.stock} -> ${newStock}`,
    );

    return updatedProduct;
  }

  async getMovements(productId: string, params?: {
    page?: number;
    limit?: number;
    type?: string;
  }) {
    const { page = 1, limit = 20, type } = params || {};
    const skip = (page - 1) * limit;

    const where: Prisma.InventoryMovementWhereInput = {
      productId,
      ...(type && { type: type as any }),
    };

    const [movements, total] = await Promise.all([
      this.prisma.inventoryMovement.findMany({
        where,
        include: {
          product: { select: { id: true, name: true, sku: true } },
          variant: { select: { id: true, name: true, sku: true } },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.inventoryMovement.count({ where }),
    ]);

    return {
      data: movements,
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

  async bulkUpdate(
    items: {
      productId: string;
      quantity: number;
      type: 'ADJUSTMENT' | 'RESTOCK' | 'RETURN' | 'DAMAGE';
      note?: string;
      variantId?: string;
    }[],
  ) {
    const results = [];

    for (const item of items) {
      try {
        const result = await this.updateStock(item.productId, item);
        results.push({ success: true, productId: item.productId, result });
      } catch (error) {
        results.push({
          success: false,
          productId: item.productId,
          error: error.message,
        });
      }
    }

    const succeeded = results.filter((r) => r.success).length;
    const failed = results.filter((r) => !r.success).length;

    return {
      message: `Bulk update completed: ${succeeded} succeeded, ${failed} failed`,
      results,
    };
  }
}
