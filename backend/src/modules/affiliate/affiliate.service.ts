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
import { randomBytes } from 'crypto';

@Injectable()
export class AffiliateService {
  private readonly logger = new Logger(AffiliateService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async create(userId: string, data: { website?: string; paymentMethod?: string; paymentDetails?: string }) {
    const existing = await this.prisma.affiliate.findFirst({
      where: { userId },
    });

    if (existing) {
      throw new ConflictException('User already has an affiliate account');
    }

    const affiliateCode = this.generateCode();

    const affiliate = await this.prisma.affiliate.create({
      data: {
        affiliateCode,
        website: data.website,
        paymentMethod: data.paymentMethod,
        paymentDetails: data.paymentDetails,
        user: { connect: { id: userId } },
        status: 'PENDING',
      },
    });

    this.logger.log(`Affiliate account created: ${affiliateCode} for user ${userId}`);

    return affiliate;
  }

  async getByUser(userId: string) {
    const affiliate = await this.prisma.affiliate.findFirst({
      where: { userId },
      include: {
        clicks: {
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
        conversions: {
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
        _count: { select: { clicks: true, conversions: true } },
      },
    });

    if (!affiliate) {
      throw new NotFoundException('Affiliate account not found');
    }

    return affiliate;
  }

  async getStats(userId: string) {
    const cacheKey = `affiliate:stats:${userId}`;
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const affiliate = await this.prisma.affiliate.findFirst({
      where: { userId },
    });

    if (!affiliate) {
      return {
        totalClicks: 0,
        totalConversions: 0,
        totalEarnings: 0,
        conversionRate: 0,
        pendingEarnings: 0,
        paidEarnings: 0,
      };
    }

    const [totalClicks, totalConversions, earnings] = await Promise.all([
      this.prisma.affiliateClick.count({
        where: { affiliateId: affiliate.id },
      }),
      this.prisma.affiliateConversion.count({
        where: { affiliateId: affiliate.id },
      }),
      this.prisma.affiliateConversion.aggregate({
        where: { affiliateId: affiliate.id },
        _sum: { commission: true },
      }),
    ]);

    const stats = {
      affiliateCode: affiliate.affiliateCode,
      status: affiliate.status,
      totalClicks,
      totalConversions,
      totalEarnings: earnings._sum.commission || 0,
      conversionRate: totalClicks > 0 ? (totalConversions / totalClicks) * 100 : 0,
    };

    await this.redis.set(cacheKey, JSON.stringify(stats), CACHE_TTL.MEDIUM);
    return stats;
  }

  async trackClick(affiliateCode: string, data: { url: string; ipAddress?: string; userAgent?: string }) {
    const affiliate = await this.prisma.affiliate.findFirst({
      where: { affiliateCode, status: 'ACTIVE' },
    });

    if (!affiliate) {
      throw new NotFoundException('Invalid or inactive affiliate code');
    }

    const click = await this.prisma.affiliateClick.create({
      data: {
        affiliateId: affiliate.id,
        url: data.url,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
      },
    });

    await this.redis.del(`affiliate:stats:${affiliate.userId}`);

    return click;
  }

  async trackConversion(affiliateCode: string, data: { orderId: string; amount: number; commission: number }) {
    const affiliate = await this.prisma.affiliate.findFirst({
      where: { affiliateCode, status: 'ACTIVE' },
    });

    if (!affiliate) {
      throw new NotFoundException('Invalid or inactive affiliate code');
    }

    const existing = await this.prisma.affiliateConversion.findFirst({
      where: {
        affiliateId: affiliate.id,
        orderId: data.orderId,
      },
    });

    if (existing) {
      throw new ConflictException('Conversion already tracked for this order');
    }

    const conversion = await this.prisma.affiliateConversion.create({
      data: {
        affiliateId: affiliate.id,
        orderId: data.orderId,
        amount: data.amount,
        commission: data.commission,
      },
    });

    await this.redis.del(`affiliate:stats:${affiliate.userId}`);
    this.logger.log(`Affiliate conversion tracked: ${affiliateCode}, order: ${data.orderId}`);

    return conversion;
  }

  async findAll(params?: { page?: number; limit?: number; status?: string }) {
    const { page = 1, limit = 20, status } = params || {};
    const skip = (page - 1) * limit;

    const where = {
      ...(status && { status: status as any }),
    };

    const [affiliates, total] = await Promise.all([
      this.prisma.affiliate.findMany({
        where,
        include: {
          user: { select: { id: true, email: true, firstName: true, lastName: true } },
          _count: { select: { clicks: true, conversions: true } },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.affiliate.count({ where }),
    ]);

    return {
      data: affiliates,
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

  async updateStatus(id: string, status: 'ACTIVE' | 'INACTIVE' | 'PENDING') {
    const affiliate = await this.prisma.affiliate.findUnique({ where: { id } });

    if (!affiliate) {
      throw new NotFoundException('Affiliate not found');
    }

    const updated = await this.prisma.affiliate.update({
      where: { id },
      data: { status },
    });

    await this.redis.del(`affiliate:stats:${affiliate.userId}`);
    this.logger.log(`Affiliate status updated: ${id} -> ${status}`);

    return updated;
  }

  private generateCode(): string {
    return `AFF-${randomBytes(6).toString('hex').toUpperCase()}`;
  }
}
