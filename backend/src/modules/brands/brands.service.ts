import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { CACHE_TTL } from '@luxe-tress/shared';
import { Prisma } from '@prisma/client';

@Injectable()
export class BrandsService {
  private readonly logger = new Logger(BrandsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findAll(params?: {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const {
      page = 1,
      limit = 50,
      search,
      sortBy = 'name',
      sortOrder = 'asc',
    } = params || {};

    const skip = (page - 1) * limit;

    const where: Prisma.BrandWhereInput = {
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [brands, total] = await Promise.all([
      this.prisma.brand.findMany({
        where,
        include: { _count: { select: { products: true } } },
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      this.prisma.brand.count({ where }),
    ]);

    return {
      data: brands,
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
    const brand = await this.prisma.brand.findUnique({
      where: { id },
      include: {
        _count: { select: { products: true } },
      },
    });

    if (!brand) {
      throw new NotFoundException('Brand not found');
    }

    return brand;
  }

  async findBySlug(slug: string) {
    const brand = await this.prisma.brand.findUnique({
      where: { slug },
      include: {
        _count: { select: { products: true } },
      },
    });

    if (!brand) {
      throw new NotFoundException('Brand not found');
    }

    return brand;
  }

  async create(data: Prisma.BrandCreateInput) {
    if (data.slug) {
      const existing = await this.prisma.brand.findUnique({
        where: { slug: data.slug },
      });
      if (existing) {
        throw new ConflictException('Brand with this slug already exists');
      }
    }

    const brand = await this.prisma.brand.create({
      data,
      include: { _count: { select: { products: true } } },
    });

    await this.redis.delPattern('brands:*');
    this.logger.log(`Brand created: ${brand.id}`);

    return brand;
  }

  async update(id: string, data: Prisma.BrandUpdateInput) {
    const brand = await this.prisma.brand.findUnique({ where: { id } });

    if (!brand) {
      throw new NotFoundException('Brand not found');
    }

    if (data.slug) {
      const existing = await this.prisma.brand.findFirst({
        where: { slug: data.slug as string, id: { not: id } },
      });
      if (existing) {
        throw new ConflictException('Brand with this slug already exists');
      }
    }

    const updated = await this.prisma.brand.update({
      where: { id },
      data,
      include: { _count: { select: { products: true } } },
    });

    await this.redis.delPattern('brands:*');
    this.logger.log(`Brand updated: ${id}`);

    return updated;
  }

  async delete(id: string) {
    const brand = await this.prisma.brand.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });

    if (!brand) {
      throw new NotFoundException('Brand not found');
    }

    if (brand._count.products > 0) {
      throw new ConflictException('Cannot delete brand with existing products');
    }

    await this.prisma.brand.delete({ where: { id } });
    await this.redis.delPattern('brands:*');

    this.logger.log(`Brand deleted: ${id}`);

    return { message: 'Brand deleted successfully' };
  }
}
