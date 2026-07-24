import {
  Injectable,
  ConflictException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { CACHE_TTL } from '@luxe-tress/shared';
import { Prisma } from '@prisma/client';

@Injectable()
export class NewsletterService {
  private readonly logger = new Logger(NewsletterService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async subscribe(data: { email: string; name?: string; userId?: string }) {
    const existing = await this.prisma.newsletterSubscriber.findUnique({
      where: { email: data.email },
    });

    if (existing) {
      if (existing.isActive) {
        throw new ConflictException('Email is already subscribed');
      }

      const reactivated = await this.prisma.newsletterSubscriber.update({
        where: { email: data.email },
        data: { isActive: true, unsubscribedAt: null },
      });

      this.logger.log(`Newsletter reactivated: ${data.email}`);
      return reactivated;
    }

    const subscriber = await this.prisma.newsletterSubscriber.create({
      data: {
        email: data.email,
        name: data.name,
        isActive: true,
        ...(data.userId && {
          user: { connect: { id: data.userId } },
        }),
      },
    });

    this.logger.log(`Newsletter subscribed: ${data.email}`);

    return subscriber;
  }

  async unsubscribe(email: string) {
    const subscriber = await this.prisma.newsletterSubscriber.findUnique({
      where: { email },
    });

    if (!subscriber) {
      throw new NotFoundException('Subscriber not found');
    }

    const updated = await this.prisma.newsletterSubscriber.update({
      where: { email },
      data: {
        isActive: false,
        unsubscribedAt: new Date(),
      },
    });

    this.logger.log(`Newsletter unsubscribed: ${email}`);

    return { message: 'Successfully unsubscribed' };
  }

  async getSubscribers(params?: {
    page?: number;
    limit?: number;
    isActive?: boolean;
  }) {
    const { page = 1, limit = 20, isActive } = params || {};
    const skip = (page - 1) * limit;

    const where: Prisma.NewsletterSubscriberWhereInput = {
      ...(isActive !== undefined && { isActive }),
    };

    const [subscribers, total] = await Promise.all([
      this.prisma.newsletterSubscriber.findMany({
        where,
        include: {
          user: { select: { id: true, email: true } },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.newsletterSubscriber.count({ where }),
    ]);

    return {
      data: subscribers,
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

  async getStats() {
    const cacheKey = 'newsletter:stats';
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const [totalSubscribers, activeSubscribers, newThisMonth] = await Promise.all([
      this.prisma.newsletterSubscriber.count(),
      this.prisma.newsletterSubscriber.count({ where: { isActive: true } }),
      this.prisma.newsletterSubscriber.count({
        where: {
          createdAt: {
            gte: new Date(new Date().setDate(1)),
          },
        },
      }),
    ]);

    const stats = {
      totalSubscribers,
      activeSubscribers,
      inactiveSubscribers: totalSubscribers - activeSubscribers,
      newThisMonth,
    };

    await this.redis.set(cacheKey, JSON.stringify(stats), CACHE_TTL.MEDIUM);
    return stats;
  }
}
