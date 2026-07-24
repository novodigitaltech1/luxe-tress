import {
  Injectable,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { CACHE_TTL } from '@luxe-tress/shared';
import { Prisma, ProductStatus, BlogStatus } from '@prisma/client';

@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async search(params: {
    query: string;
    page?: number;
    limit?: number;
    type?: string;
  }) {
    const { query, page = 1, limit = 20, type } = params;
    const skip = (page - 1) * limit;

    await this.trackSearch(query);

    const results: any = {};

    if (!type || type === 'products') {
      const productWhere: Prisma.ProductWhereInput = {
        status: ProductStatus.ACTIVE,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
          { sku: { contains: query, mode: 'insensitive' } },
        ],
      };

      const [products, productTotal] = await Promise.all([
        this.prisma.product.findMany({
          where: productWhere,
          include: {
            category: { select: { id: true, name: true, slug: true } },
            brand: { select: { id: true, name: true, slug: true } },
            images: { orderBy: { sortOrder: 'asc' }, take: 1 },
            _count: { select: { reviews: true } },
          },
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.product.count({ where: productWhere }),
      ]);

      results.products = {
        data: products,
        total: productTotal,
      };
    }

    if (!type || type === 'blogs') {
      const blogWhere: Prisma.BlogWhereInput = {
        status: BlogStatus.PUBLISHED,
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { excerpt: { contains: query, mode: 'insensitive' } },
          { content: { contains: query, mode: 'insensitive' } },
        ],
      };

      const [blogs, blogTotal] = await Promise.all([
        this.prisma.blog.findMany({
          where: blogWhere,
          include: {
            author: {
              select: { id: true, firstName: true, lastName: true },
            },
          },
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.blog.count({ where: blogWhere }),
      ]);

      results.blogs = {
        data: blogs,
        total: blogTotal,
      };
    }

    if (!type || type === 'categories') {
      const categoryWhere: Prisma.CategoryWhereInput = {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
        ],
      };

      const [categories, categoryTotal] = await Promise.all([
        this.prisma.category.findMany({
          where: categoryWhere,
          include: { _count: { select: { products: true } } },
          take: limit,
        }),
        this.prisma.category.count({ where: categoryWhere }),
      ]);

      results.categories = {
        data: categories,
        total: categoryTotal,
      };
    }

    return results;
  }

  async autocomplete(query: string) {
    if (!query || query.length < 2) {
      return { suggestions: [] };
    }

    const cacheKey = `search:autocomplete:${query.toLowerCase()}`;
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const products = await this.prisma.product.findMany({
      where: {
        status: ProductStatus.ACTIVE,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { sku: { contains: query, mode: 'insensitive' } },
        ],
      },
      select: { id: true, name: true, slug: true, price: true },
      take: 8,
      orderBy: { name: 'asc' },
    });

    const categories = await this.prisma.category.findMany({
      where: {
        name: { contains: query, mode: 'insensitive' },
      },
      select: { id: true, name: true, slug: true },
      take: 4,
    });

    const suggestions = [
      ...products.map((p) => ({
        type: 'product' as const,
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: p.price,
      })),
      ...categories.map((c) => ({
        type: 'category' as const,
        id: c.id,
        name: c.name,
        slug: c.slug,
      })),
    ];

    const result = { suggestions };
    await this.redis.set(cacheKey, JSON.stringify(result), CACHE_TTL.SHORT);
    return result;
  }

  async getPopularSearches() {
    const cacheKey = 'search:popular';
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const popular = await this.redis.lrange('search:popular:list', 0, 9);

    const result = { searches: popular };
    await this.redis.set(cacheKey, JSON.stringify(result), CACHE_TTL.SHORT);
    return result;
  }

  async getRecentSearches(userId: string) {
    const cacheKey = `search:recent:${userId}`;
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const recent = await this.redis.lrange(`search:user:${userId}`, 0, 9);

    const result = { searches: recent };
    await this.redis.set(cacheKey, JSON.stringify(result), CACHE_TTL.SHORT);
    return result;
  }

  private async trackSearch(query: string) {
    const normalizedQuery = query.toLowerCase().trim();

    await this.redis.lpush('search:popular:list', normalizedQuery);

    const currentList = await this.redis.lrange('search:popular:list', 0, -1);
    if (currentList.length > 100) {
      await this.redis.del('search:popular:list');
      const trimmed = currentList.slice(0, 100);
      if (trimmed.length > 0) {
        await this.redis.lpush('search:popular:list', ...trimmed);
      }
    }

    await this.redis.del('search:popular');
  }

  async trackUserSearch(userId: string, query: string) {
    const normalizedQuery = query.toLowerCase().trim();
    const key = `search:user:${userId}`;

    await this.redis.lpush(key, normalizedQuery);

    const currentList = await this.redis.lrange(key, 0, -1);
    if (currentList.length > 20) {
      await this.redis.del(key);
      const trimmed = currentList.slice(0, 20);
      if (trimmed.length > 0) {
        await this.redis.lpush(key, ...trimmed);
      }
    }

    await this.redis.del(`search:recent:${userId}`);
  }
}
