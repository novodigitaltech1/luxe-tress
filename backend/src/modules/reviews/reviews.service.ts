import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { CACHE_TTL } from '@luxe-tress/shared';
import { Prisma } from '@prisma/client';

@Injectable()
export class ReviewsService {
  private readonly logger = new Logger(ReviewsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findByProduct(
    productId: string,
    params?: { page?: number; limit?: number },
  ) {
    const { page = 1, limit = 10 } = params || {};
    const skip = (page - 1) * limit;

    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const where: Prisma.ReviewWhereInput = {
      productId,
      isApproved: true,
    };

    const [reviews, total] = await Promise.all([
      this.prisma.review.findMany({
        where,
        include: {
          user: {
            select: { id: true, firstName: true, lastName: true, avatar: true },
          },
          images: true,
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.review.count({ where }),
    ]);

    const stats = await this.prisma.review.aggregate({
      where: { productId, isApproved: true },
      _avg: { rating: true },
      _count: true,
    });

    const ratingDistribution = await this.prisma.review.groupBy({
      by: ['rating'],
      where: { productId, isApproved: true },
      _count: true,
    });

    return {
      data: reviews,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page < Math.ceil(total / limit),
        hasPreviousPage: page > 1,
      },
      stats: {
        averageRating: stats._avg.rating || 0,
        totalReviews: stats._count,
        distribution: ratingDistribution.map((item) => ({
          rating: item.rating,
          count: item._count,
        })),
      },
    };
  }

  async create(data: {
    productId: string;
    userId: string;
    rating: number;
    title?: string;
    comment?: string;
  }) {
    const product = await this.prisma.product.findUnique({
      where: { id: data.productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const existingReview = await this.prisma.review.findFirst({
      where: {
        productId: data.productId,
        userId: data.userId,
      },
    });

    if (existingReview) {
      throw new ConflictException('You have already reviewed this product');
    }

    const review = await this.prisma.review.create({
      data: {
        rating: data.rating,
        title: data.title,
        comment: data.comment,
        product: { connect: { id: data.productId } },
        user: { connect: { id: data.userId } },
        isApproved: false,
      },
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, avatar: true },
        },
      },
    });

    this.logger.log(`Review created for product ${data.productId} by user ${data.userId}`);

    return review;
  }

  async approve(id: string) {
    const review = await this.prisma.review.findUnique({ where: { id } });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    const updated = await this.prisma.review.update({
      where: { id },
      data: { isApproved: true },
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, avatar: true },
        },
        product: { select: { id: true, name: true, slug: true } },
      },
    });

    await this.redis.delPattern(`products:${review.productId}:reviews`);
    this.logger.log(`Review approved: ${id}`);

    return updated;
  }

  async delete(id: string, userId?: string) {
    const review = await this.prisma.review.findUnique({ where: { id } });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (userId && review.userId !== userId) {
      throw new ForbiddenException('You can only delete your own reviews');
    }

    await this.prisma.review.delete({ where: { id } });

    await this.redis.delPattern(`products:${review.productId}:reviews`);
    this.logger.log(`Review deleted: ${id}`);

    return { message: 'Review deleted successfully' };
  }

  async getPending(params?: { page?: number; limit?: number }) {
    const { page = 1, limit = 20 } = params || {};
    const skip = (page - 1) * limit;

    const where: Prisma.ReviewWhereInput = {
      isApproved: false,
    };

    const [reviews, total] = await Promise.all([
      this.prisma.review.findMany({
        where,
        include: {
          user: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
          product: { select: { id: true, name: true, slug: true } },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.review.count({ where }),
    ]);

    return {
      data: reviews,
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
}
