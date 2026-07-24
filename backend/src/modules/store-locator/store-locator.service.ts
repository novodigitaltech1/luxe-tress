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
export class StoreLocatorService {
  private readonly logger = new Logger(StoreLocatorService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findAll(params?: {
    page?: number;
    limit?: number;
    isActive?: boolean;
    city?: string;
  }) {
    const { page = 1, limit = 50, isActive, city } = params || {};
    const skip = (page - 1) * limit;

    const where: Prisma.StoreLocationWhereInput = {
      ...(isActive !== undefined && { isActive }),
      ...(city && { city: { contains: city, mode: 'insensitive' } }),
    };

    const [stores, total] = await Promise.all([
      this.prisma.storeLocation.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
      }),
      this.prisma.storeLocation.count({ where }),
    ]);

    return {
      data: stores,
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
    const store = await this.prisma.storeLocation.findUnique({
      where: { id },
    });

    if (!store) {
      throw new NotFoundException('Store location not found');
    }

    return store;
  }

  async create(data: Prisma.StoreLocationCreateInput) {
    const store = await this.prisma.storeLocation.create({ data });

    await this.redis.delPattern('stores:*');
    this.logger.log(`Store location created: ${store.id}`);

    return store;
  }

  async update(id: string, data: Prisma.StoreLocationUpdateInput) {
    const store = await this.prisma.storeLocation.findUnique({ where: { id } });

    if (!store) {
      throw new NotFoundException('Store location not found');
    }

    const updated = await this.prisma.storeLocation.update({
      where: { id },
      data,
    });

    await this.redis.delPattern('stores:*');
    this.logger.log(`Store location updated: ${id}`);

    return updated;
  }

  async delete(id: string) {
    const store = await this.prisma.storeLocation.findUnique({ where: { id } });

    if (!store) {
      throw new NotFoundException('Store location not found');
    }

    await this.prisma.storeLocation.delete({ where: { id } });
    await this.redis.delPattern('stores:*');

    this.logger.log(`Store location deleted: ${id}`);

    return { message: 'Store location deleted successfully' };
  }

  async findNearby(params: {
    latitude: number;
    longitude: number;
    radius?: number;
    limit?: number;
  }) {
    const { latitude, longitude, radius = 50, limit = 10 } = params;

    const stores = await this.prisma.storeLocation.findMany({
      where: { isActive: true },
    });

    const storesWithDistance = stores
      .filter((store) => store.latitude != null && store.longitude != null)
      .map((store) => {
        const distance = this.calculateDistance(
          latitude,
          longitude,
          store.latitude!,
          store.longitude!,
        );
        return { ...store, distance };
      })
      .filter((store) => store.distance <= radius)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, limit);

    return storesWithDistance;
  }

  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371;
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}
