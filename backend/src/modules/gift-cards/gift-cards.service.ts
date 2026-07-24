import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { CACHE_TTL } from '@luxe-tress/shared';
import { Prisma } from '@prisma/client';
import { randomBytes } from 'crypto';

@Injectable()
export class GiftCardsService {
  private readonly logger = new Logger(GiftCardsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findAll(params?: {
    page?: number;
    limit?: number;
    isActive?: boolean;
  }) {
    const { page = 1, limit = 20, isActive } = params || {};
    const skip = (page - 1) * limit;

    const where: Prisma.GiftCardWhereInput = {
      ...(isActive !== undefined && { isActive }),
    };

    const [giftCards, total] = await Promise.all([
      this.prisma.giftCard.findMany({
        where,
        include: {
          recipient: {
            select: { id: true, email: true, firstName: true, lastName: true },
          },
          sender: {
            select: { id: true, email: true, firstName: true, lastName: true },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.giftCard.count({ where }),
    ]);

    return {
      data: giftCards,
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
    const giftCard = await this.prisma.giftCard.findUnique({
      where: { id },
      include: {
        recipient: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
        sender: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
        transactions: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!giftCard) {
      throw new NotFoundException('Gift card not found');
    }

    return giftCard;
  }

  async create(data: {
    amount: number;
    recipientEmail: string;
    recipientName?: string;
    senderId?: string;
    message?: string;
    expiresAt?: string;
  }) {
    const code = this.generateCode();

    const giftCard = await this.prisma.giftCard.create({
      data: {
        code,
        amount: data.amount,
        balance: data.amount,
        recipientEmail: data.recipientEmail,
        recipientName: data.recipientName,
        message: data.message,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
        isActive: true,
        ...(data.senderId && {
          sender: { connect: { id: data.senderId } },
        }),
      },
    });

    this.logger.log(`Gift card created: ${code}`);

    return giftCard;
  }

  async redeem(id: string, data: { orderId: string; amount: number }) {
    const giftCard = await this.prisma.giftCard.findUnique({ where: { id } });

    if (!giftCard) {
      throw new NotFoundException('Gift card not found');
    }

    if (!giftCard.isActive) {
      throw new BadRequestException('Gift card is not active');
    }

    if (giftCard.expiresAt && new Date(giftCard.expiresAt) < new Date()) {
      throw new BadRequestException('Gift card has expired');
    }

    if (giftCard.balance < data.amount) {
      throw new BadRequestException('Insufficient gift card balance');
    }

    const [updatedGiftCard] = await this.prisma.$transaction([
      this.prisma.giftCard.update({
        where: { id },
        data: {
          balance: { decrement: data.amount },
          ...(giftCard.balance - data.amount <= 0 && { isActive: false }),
        },
      }),
      this.prisma.giftCardTransaction.create({
        data: {
          giftCardId: id,
          amount: -data.amount,
          orderId: data.orderId,
          type: 'REDEMPTION',
        },
      }),
    ]);

    this.logger.log(`Gift card redeemed: ${id}, amount: ${data.amount}`);

    return updatedGiftCard;
  }

  async getBalance(id: string) {
    const giftCard = await this.prisma.giftCard.findUnique({
      where: { id },
      select: {
        id: true,
        code: true,
        balance: true,
        amount: true,
        isActive: true,
        expiresAt: true,
      },
    });

    if (!giftCard) {
      throw new NotFoundException('Gift card not found');
    }

    return giftCard;
  }

  private generateCode(): string {
    return `GC-${randomBytes(8).toString('hex').toUpperCase()}`;
  }
}
