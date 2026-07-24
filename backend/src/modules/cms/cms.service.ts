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
export class CmsService {
  private readonly logger = new Logger(CmsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findAll(params?: {
    page?: number;
    limit?: number;
    search?: string;
    isPublished?: boolean;
  }) {
    const { search, isPublished } = params || {};
    const page = Math.max(1, Number(params?.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(params?.limit) || 20));
    const skip = (page - 1) * limit;

    const where: Prisma.CmsPageWhereInput = {
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { slug: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(isPublished !== undefined && { isPublished }),
    };

    const [pages, total] = await Promise.all([
      this.prisma.cMSPage.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.cMSPage.count({ where }),
    ]);

    return {
      data: pages,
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
    const page = await this.prisma.cMSPage.findUnique({
      where: { id },
    });

    if (!page) {
      throw new NotFoundException('CMS page not found');
    }

    return page;
  }

  async findBySlug(slug: string) {
    const page = await this.prisma.cMSPage.findUnique({
      where: { slug },
    });

    if (!page) {
      throw new NotFoundException('CMS page not found');
    }

    return page;
  }

  async create(data: Prisma.CmsPageCreateInput) {
    if (data.slug) {
      const existing = await this.prisma.cMSPage.findUnique({
        where: { slug: data.slug as string },
      });
      if (existing) {
        throw new ConflictException('Page with this slug already exists');
      }
    }

    const page = await this.prisma.cMSPage.create({ data });

    await this.redis.delPattern('cms:*');
    this.logger.log(`CMS page created: ${page.id}`);

    return page;
  }

  async update(id: string, data: Prisma.CMSPageUpdateInput) {
    const page = await this.prisma.cMSPage.findUnique({ where: { id } });

    if (!page) {
      throw new NotFoundException('CMS page not found');
    }

    if (data.slug) {
      const existing = await this.prisma.cMSPage.findFirst({
        where: { slug: data.slug as string, id: { not: id } },
      });
      if (existing) {
        throw new ConflictException('Page with this slug already exists');
      }
    }

    const updated = await this.prisma.cMSPage.update({
      where: { id },
      data,
    });

    await this.redis.delPattern('cms:*');
    this.logger.log(`CMS page updated: ${id}`);

    return updated;
  }

  async delete(id: string) {
    const page = await this.prisma.cMSPage.findUnique({ where: { id } });

    if (!page) {
      throw new NotFoundException('CMS page not found');
    }

    await this.prisma.cMSPage.delete({ where: { id } });
    await this.redis.delPattern('cms:*');

    this.logger.log(`CMS page deleted: ${id}`);

    return { message: 'Page deleted successfully' };
  }
}
