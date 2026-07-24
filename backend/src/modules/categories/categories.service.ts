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
import { Prisma } from '@prisma/client';

interface CategoryTreeNode {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  parentId: string | null;
  sortOrder: number;
  isActive: boolean;
  children: CategoryTreeNode[];
  _count: { products: number };
}

@Injectable()
export class CategoriesService {
  private readonly logger = new Logger(CategoriesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findAll() {
    const cacheKey = 'categories:all';
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const categories = await this.prisma.category.findMany({
      include: {
        parent: { select: { id: true, name: true, slug: true } },
        _count: { select: { products: true, children: true } },
      },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });

    const mapped = categories.map((c) => ({
      ...c,
      productCount: c._count.products,
      _count: undefined,
    }));

    await this.redis.set(cacheKey, JSON.stringify(mapped), CACHE_TTL.MEDIUM);
    return mapped;
  }

  async getTree() {
    const cacheKey = 'categories:tree';
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const categories = await this.prisma.category.findMany({
      include: {
        _count: { select: { products: true } },
      },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });

    const tree = this.buildTree(categories, null);

    await this.redis.set(cacheKey, JSON.stringify(tree), CACHE_TTL.MEDIUM);
    return tree;
  }

  private buildTree(
    categories: any[],
    parentId: string | null,
  ): CategoryTreeNode[] {
    return categories
      .filter((cat) => cat.parentId === parentId)
      .map((cat) => ({
        ...cat,
        children: this.buildTree(categories, cat.id),
      }));
  }

  async findById(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        parent: { select: { id: true, name: true, slug: true } },
        children: {
          include: { _count: { select: { products: true } } },
          orderBy: { sortOrder: 'asc' },
        },
        _count: { select: { products: true } },
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async findBySlug(slug: string) {
    const category = await this.prisma.category.findUnique({
      where: { slug },
      include: {
        children: {
          where: { isActive: true },
          include: { _count: { select: { products: true } } },
          orderBy: { sortOrder: 'asc' },
        },
        _count: { select: { products: true } },
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async getProductsBySlug(
    slug: string,
    filters: {
      page: number;
      limit: number;
      sort?: string;
      isFeatured?: boolean;
      isNewArrival?: boolean;
      isBestSeller?: boolean;
    },
  ) {
    const category = await this.prisma.category.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const page = Math.max(1, filters.page);
    const limit = Math.min(50, Math.max(1, filters.limit));
    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {
      categoryId: category.id,
      status: 'ACTIVE',
    };

    if (filters.isFeatured) where.isFeatured = true;
    if (filters.isNewArrival) where.isNewArrival = true;
    if (filters.isBestSeller) where.isBestSeller = true;

    let orderBy: Prisma.ProductOrderByWithRelationInput = { sortOrder: 'asc' };
    switch (filters.sort) {
      case 'price_asc':
        orderBy = { price: 'asc' };
        break;
      case 'price_desc':
        orderBy = { price: 'desc' };
        break;
      case 'newest':
        orderBy = { createdAt: 'desc' };
        break;
      case 'rating':
        orderBy = { averageRating: 'desc' };
        break;
      case 'best_sellers':
        orderBy = { totalSold: 'desc' };
        break;
    }

    const products = await this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          brand: { select: { id: true, name: true, slug: true } },
          images: { take: 1, orderBy: { sortOrder: 'asc' } },
          inventory: { select: { quantity: true, lowStockThreshold: true } },
          _count: { select: { reviews: true } },
        },
      });

    return products.map((p) => ({
        ...p,
        inventory: p.inventory?.[0] || { quantity: 0, lowStockThreshold: 5 },
        reviewCount: p._count.reviews,
        _count: undefined,
      }));
  }

  async create(data: Prisma.CategoryCreateInput) {
    if (data.slug) {
      const existing = await this.prisma.category.findUnique({
        where: { slug: data.slug },
      });
      if (existing) {
        throw new ConflictException('Category with this slug already exists');
      }
    }

    if (data.parent) {
      const parent = await this.prisma.category.findUnique({
        where: { id: (data.parent as any).connect?.id || (data.parent as string) },
      });
      if (!parent) {
        throw new NotFoundException('Parent category not found');
      }
    }

    const category = await this.prisma.category.create({
      data,
      include: {
        parent: { select: { id: true, name: true, slug: true } },
        _count: { select: { products: true } },
      },
    });

    await this.redis.delPattern('categories:*');
    this.logger.log(`Category created: ${category.id}`);

    return category;
  }

  async update(id: string, data: Prisma.CategoryUpdateInput) {
    const category = await this.prisma.category.findUnique({ where: { id } });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    if (data.slug) {
      const existing = await this.prisma.category.findFirst({
        where: { slug: data.slug as string, id: { not: id } },
      });
      if (existing) {
        throw new ConflictException('Category with this slug already exists');
      }
    }

    if (data.parent) {
      const parentId =
        (data.parent as any).connect?.id || (data.parent as string);
      if (parentId === id) {
        throw new BadRequestException('Category cannot be its own parent');
      }
      const children = await this.prisma.category.findMany({
        where: { parentId: id },
        select: { id: true },
      });
      if (children.some((child) => child.id === parentId)) {
        throw new BadRequestException('Cannot set a child as parent');
      }
    }

    const updated = await this.prisma.category.update({
      where: { id },
      data,
      include: {
        parent: { select: { id: true, name: true, slug: true } },
        _count: { select: { products: true } },
      },
    });

    await this.redis.delPattern('categories:*');
    this.logger.log(`Category updated: ${id}`);

    return updated;
  }

  async delete(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        _count: { select: { products: true, children: true } },
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    if (category._count.products > 0) {
      throw new BadRequestException(
        'Cannot delete category with existing products',
      );
    }

    if (category._count.children > 0) {
      throw new BadRequestException(
        'Cannot delete category with subcategories',
      );
    }

    await this.prisma.category.delete({ where: { id } });
    await this.redis.delPattern('categories:*');

    this.logger.log(`Category deleted: ${id}`);

    return { message: 'Category deleted successfully' };
  }

  async reorder(items: { id: string; sortOrder: number; parentId?: string }[]) {
    const updates = items.map((item) =>
      this.prisma.category.update({
        where: { id: item.id },
        data: {
          sortOrder: item.sortOrder,
          ...(item.parentId !== undefined && {
            parent: item.parentId
              ? { connect: { id: item.parentId } }
              : { disconnect: true },
          }),
        },
      }),
    );

    await this.prisma.$transaction(updates);
    await this.redis.delPattern('categories:*');

    return { message: 'Categories reordered successfully' };
  }
}
