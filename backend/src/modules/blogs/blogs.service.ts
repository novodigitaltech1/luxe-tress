import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { CACHE_TTL } from '@luxe-tress/shared';
import { Prisma, PostStatus } from '@prisma/client';

@Injectable()
export class BlogsService {
  private readonly logger = new Logger(BlogsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: PostStatus;
    categoryId?: string;
    authorId?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const {
      page = 1,
      limit = 20,
      search,
      status,
      categoryId,
      authorId,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = params;

    const skip = (page - 1) * limit;

    const where: Prisma.BlogPostWhereInput = {
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { excerpt: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(status && { status }),
      ...(categoryId && { categoryId }),
      ...(authorId && { authorId }),
    };

    const [blogs, total] = await Promise.all([
      this.prisma.blogPost.findMany({
        where,
        include: {
          author: {
            select: { id: true, firstName: true, lastName: true, avatar: true },
          },
          category: { select: { id: true, name: true, slug: true } },
          tags: true,
          featuredImage: true,
          _count: { select: { comments: true } },
        },
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      this.prisma.blogPost.count({ where }),
    ]);

    return {
      data: blogs,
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
    const blog = await this.prisma.blogPost.findUnique({
      where: { id },
      include: {
        author: {
          select: { id: true, firstName: true, lastName: true, avatar: true },
        },
        category: true,
        tags: true,
        featuredImage: true,
        comments: {
          where: { isApproved: true },
          include: {
            user: {
              select: { id: true, firstName: true, lastName: true, avatar: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: { select: { comments: true } },
      },
    });

    if (!blog) {
      throw new NotFoundException('Blog post not found');
    }

    return blog;
  }

  async findBySlug(slug: string) {
    const blog = await this.prisma.blogPost.findUnique({
      where: { slug },
      include: {
        author: {
          select: { id: true, firstName: true, lastName: true, avatar: true },
        },
        category: true,
        tags: true,
        featuredImage: true,
        comments: {
          where: { isApproved: true },
          include: {
            user: {
              select: { id: true, firstName: true, lastName: true, avatar: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: { select: { comments: true } },
      },
    });

    if (!blog) {
      throw new NotFoundException('Blog post not found');
    }

    return blog;
  }

  async create(data: Prisma.BlogPostCreateInput) {
    if (data.slug) {
      const existing = await this.prisma.blogPost.findUnique({
        where: { slug: data.slug as string },
      });
      if (existing) {
        throw new ConflictException('Blog post with this slug already exists');
      }
    }

    const blog = await this.prisma.blogPost.create({
      data,
      include: {
        author: {
          select: { id: true, firstName: true, lastName: true },
        },
        category: { select: { id: true, name: true, slug: true } },
      },
    });

    await this.redis.delPattern('blogs:*');
    this.logger.log(`Blog post created: ${blog.id}`);

    return blog;
  }

  async update(id: string, data: Prisma.BlogPostUpdateInput) {
    const blog = await this.prisma.blogPost.findUnique({ where: { id } });

    if (!blog) {
      throw new NotFoundException('Blog post not found');
    }

    if (data.slug) {
      const existing = await this.prisma.blogPost.findFirst({
        where: { slug: data.slug as string, id: { not: id } },
      });
      if (existing) {
        throw new ConflictException('Blog post with this slug already exists');
      }
    }

    const updated = await this.prisma.blogPost.update({
      where: { id },
      data,
      include: {
        author: {
          select: { id: true, firstName: true, lastName: true },
        },
        category: { select: { id: true, name: true, slug: true } },
      },
    });

    await this.redis.delPattern('blogs:*');
    this.logger.log(`Blog post updated: ${id}`);

    return updated;
  }

  async delete(id: string) {
    const blog = await this.prisma.blogPost.findUnique({ where: { id } });

    if (!blog) {
      throw new NotFoundException('Blog post not found');
    }

    await this.prisma.blogPost.delete({ where: { id } });
    await this.redis.delPattern('blogs:*');

    this.logger.log(`Blog post deleted: ${id}`);

    return { message: 'Blog post deleted successfully' };
  }

  async incrementViews(id: string) {
    const blog = await this.prisma.blogPost.findUnique({ where: { id } });

    if (!blog) {
      throw new NotFoundException('Blog post not found');
    }

    const updated = await this.prisma.blogPost.update({
      where: { id },
      data: { views: { increment: 1 } },
      select: { id: true, views: true },
    });

    return updated;
  }
}
