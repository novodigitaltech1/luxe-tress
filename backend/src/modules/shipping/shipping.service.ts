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
export class ShippingService {
  private readonly logger = new Logger(ShippingService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async getZones() {
    const cacheKey = 'shipping:zones';
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const zones = await this.prisma.shippingZone.findMany({
      include: {
        methods: true,
        _count: { select: { methods: true } },
      },
      orderBy: { name: 'asc' },
    });

    await this.redis.set(cacheKey, JSON.stringify(zones), CACHE_TTL.MEDIUM);
    return zones;
  }

  async createZone(data: Prisma.ShippingZoneCreateInput) {
    const zone = await this.prisma.shippingZone.create({
      data,
      include: { methods: true },
    });

    await this.redis.delPattern('shipping:*');
    this.logger.log(`Shipping zone created: ${zone.id}`);

    return zone;
  }

  async updateZone(id: string, data: Prisma.ShippingZoneUpdateInput) {
    const zone = await this.prisma.shippingZone.findUnique({ where: { id } });

    if (!zone) {
      throw new NotFoundException('Shipping zone not found');
    }

    const updated = await this.prisma.shippingZone.update({
      where: { id },
      data,
      include: { methods: true },
    });

    await this.redis.delPattern('shipping:*');
    this.logger.log(`Shipping zone updated: ${id}`);

    return updated;
  }

  async deleteZone(id: string) {
    const zone = await this.prisma.shippingZone.findUnique({
      where: { id },
      include: {
        _count: { select: { methods: true } },
      },
    });

    if (!zone) {
      throw new NotFoundException('Shipping zone not found');
    }

    if (zone._count.methods > 0) {
      throw new ConflictException(
        'Cannot delete zone with shipping methods. Remove methods first.',
      );
    }

    await this.prisma.shippingZone.delete({ where: { id } });
    await this.redis.delPattern('shipping:*');

    this.logger.log(`Shipping zone deleted: ${id}`);

    return { message: 'Shipping zone deleted successfully' };
  }

  async getMethods(zoneId?: string) {
    const where: Prisma.ShippingMethodWhereInput = {
      ...(zoneId && { zoneId }),
    };

    const methods = await this.prisma.shippingMethod.findMany({
      where,
      include: {
        zone: { select: { id: true, name: true } },
      },
      orderBy: { name: 'asc' },
    });

    return methods;
  }

  async createMethod(data: Prisma.ShippingMethodCreateInput) {
    const method = await this.prisma.shippingMethod.create({
      data,
      include: { zone: { select: { id: true, name: true } } },
    });

    await this.redis.delPattern('shipping:*');
    this.logger.log(`Shipping method created: ${method.id}`);

    return method;
  }

  async updateMethod(id: string, data: Prisma.ShippingMethodUpdateInput) {
    const method = await this.prisma.shippingMethod.findUnique({ where: { id } });

    if (!method) {
      throw new NotFoundException('Shipping method not found');
    }

    const updated = await this.prisma.shippingMethod.update({
      where: { id },
      data,
      include: { zone: { select: { id: true, name: true } } },
    });

    await this.redis.delPattern('shipping:*');
    this.logger.log(`Shipping method updated: ${id}`);

    return updated;
  }

  async deleteMethod(id: string) {
    const method = await this.prisma.shippingMethod.findUnique({ where: { id } });

    if (!method) {
      throw new NotFoundException('Shipping method not found');
    }

    await this.prisma.shippingMethod.delete({ where: { id } });
    await this.redis.delPattern('shipping:*');

    this.logger.log(`Shipping method deleted: ${id}`);

    return { message: 'Shipping method deleted successfully' };
  }
}
