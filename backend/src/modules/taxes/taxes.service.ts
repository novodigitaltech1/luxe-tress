import {
  Injectable,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { CACHE_TTL } from '@luxe-tress/shared';
import { Prisma } from '@prisma/client';

@Injectable()
export class TaxesService {
  private readonly logger = new Logger(TaxesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findAll() {
    const cacheKey = 'taxes:all';
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const taxRates = await this.prisma.taxRate.findMany({
      orderBy: [{ state: 'asc' }, { name: 'asc' }],
    });

    await this.redis.set(cacheKey, JSON.stringify(taxRates), CACHE_TTL.MEDIUM);
    return taxRates;
  }

  async findById(id: string) {
    const taxRate = await this.prisma.taxRate.findUnique({ where: { id } });

    if (!taxRate) {
      throw new NotFoundException('Tax rate not found');
    }

    return taxRate;
  }

  async create(data: Prisma.TaxRateCreateInput) {
    const taxRate = await this.prisma.taxRate.create({ data });

    await this.redis.delPattern('taxes:*');
    this.logger.log(`Tax rate created: ${taxRate.id}`);

    return taxRate;
  }

  async update(id: string, data: Prisma.TaxRateUpdateInput) {
    const taxRate = await this.prisma.taxRate.findUnique({ where: { id } });

    if (!taxRate) {
      throw new NotFoundException('Tax rate not found');
    }

    const updated = await this.prisma.taxRate.update({
      where: { id },
      data,
    });

    await this.redis.delPattern('taxes:*');
    this.logger.log(`Tax rate updated: ${id}`);

    return updated;
  }

  async delete(id: string) {
    const taxRate = await this.prisma.taxRate.findUnique({ where: { id } });

    if (!taxRate) {
      throw new NotFoundException('Tax rate not found');
    }

    await this.prisma.taxRate.delete({ where: { id } });
    await this.redis.delPattern('taxes:*');

    this.logger.log(`Tax rate deleted: ${id}`);

    return { message: 'Tax rate deleted successfully' };
  }

  async calculateTax(state: string, amount: number) {
    const taxRate = await this.prisma.taxRate.findFirst({
      where: { state, isActive: true },
    });

    if (!taxRate) {
      return { taxAmount: 0, rate: 0, taxRate: null };
    }

    const taxAmount = amount * (taxRate.rate / 100);

    return {
      taxAmount: Math.round(taxAmount * 100) / 100,
      rate: taxRate.rate,
      taxRate,
    };
  }
}
