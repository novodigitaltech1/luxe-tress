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
export class ReferralService {
  private readonly logger = new Logger(ReferralService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async createCode(userId: string) {
    const existing = await this.prisma.referralCode.findFirst({
      where: { userId },
    });

    if (existing) {
      return existing;
    }

    const code = this.generateCode();

    const referralCode = await this.prisma.referralCode.create({
      data: {
        code,
        user: { connect: { id: userId } },
        isActive: true,
      },
    });

    this.logger.log(`Referral code created: ${code} for user ${userId}`);

    return referralCode;
  }

  async getByUser(userId: string) {
    const codes = await this.prisma.referralCode.findMany({
      where: { userId },
      include: {
        referrals: {
          select: {
            id: true,
            email: true,
            createdAt: true,
          },
        },
        _count: { select: { referrals: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return codes;
  }

  async getStats(userId: string) {
    const cacheKey = `referral:stats:${userId}`;
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const code = await this.prisma.referralCode.findFirst({
      where: { userId },
    });

    if (!code) {
      return {
        totalReferrals: 0,
        successfulReferrals: 0,
        pendingReferrals: 0,
        totalRewards: 0,
      };
    }

    const [totalReferrals, successfulReferrals, rewards] = await Promise.all([
      this.prisma.referral.count({
        where: { referralCodeId: code.id },
      }),
      this.prisma.referral.count({
        where: { referralCodeId: code.id, isConverted: true },
      }),
      this.prisma.referral.aggregate({
        where: { referralCodeId: code.id, isConverted: true },
        _sum: { rewardAmount: true },
      }),
    ]);

    const stats = {
      code: code.code,
      totalReferrals,
      successfulReferrals,
      pendingReferrals: totalReferrals - successfulReferrals,
      totalRewards: rewards._sum.rewardAmount || 0,
    };

    await this.redis.set(cacheKey, JSON.stringify(stats), CACHE_TTL.MEDIUM);
    return stats;
  }

  async trackReferral(code: string, email: string) {
    const referralCode = await this.prisma.referralCode.findFirst({
      where: { code, isActive: true },
    });

    if (!referralCode) {
      throw new NotFoundException('Invalid referral code');
    }

    const existing = await this.prisma.referral.findFirst({
      where: {
        referralCodeId: referralCode.id,
        email,
      },
    });

    if (existing) {
      throw new ConflictException('Email already referred with this code');
    }

    const referral = await this.prisma.referral.create({
      data: {
        referralCodeId: referralCode.id,
        email,
        isConverted: false,
      },
    });

    this.logger.log(`Referral tracked: ${code} -> ${email}`);

    return referral;
  }

  async convertReferral(email: string, orderId: string) {
    const referral = await this.prisma.referral.findFirst({
      where: { email, isConverted: false },
      include: { referralCode: true },
    });

    if (!referral) {
      return null;
    }

    const updated = await this.prisma.referral.update({
      where: { id: referral.id },
      data: {
        isConverted: true,
        convertedAt: new Date(),
        rewardAmount: 10,
        orderId,
      },
    });

    await this.redis.del(`referral:stats:${referral.referralCode.userId}`);

    return updated;
  }

  private generateCode(): string {
    return `REF-${randomBytes(6).toString('hex').toUpperCase()}`;
  }
}
