import {
  Injectable,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { CACHE_TTL } from '@luxe-tress/shared';
import { Prisma } from '@prisma/client';

@Injectable()
export class SettingsService {
  private readonly logger = new Logger(SettingsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async get(key: string) {
    const cacheKey = `settings:${key}`;
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const setting = await this.prisma.setting.findUnique({
      where: { key },
    });

    if (setting) {
      await this.redis.set(cacheKey, JSON.stringify(setting), CACHE_TTL.MEDIUM);
    }

    return setting;
  }

  async set(key: string, value: Prisma.InputJsonValue, group?: string) {
    const setting = await this.prisma.setting.upsert({
      where: { key },
      update: { value: value as any, group },
      create: { key, value: value as any, group },
    });

    await this.redis.del(`settings:${key}`);
    this.logger.log(`Setting updated: ${key}`);

    return setting;
  }

  async getByGroup(group: string) {
    const cacheKey = `settings:group:${group}`;
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const settings = await this.prisma.setting.findMany({
      where: { group },
      orderBy: { key: 'asc' },
    });

    await this.redis.set(cacheKey, JSON.stringify(settings), CACHE_TTL.MEDIUM);
    return settings;
  }

  async getAll() {
    const cacheKey = 'settings:all';
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const settings = await this.prisma.setting.findMany({
      orderBy: [{ group: 'asc' }, { key: 'asc' }],
    });

    const grouped = settings.reduce((acc, setting) => {
      const group = setting.group || 'general';
      if (!acc[group]) {
        acc[group] = [];
      }
      acc[group].push(setting);
      return acc;
    }, {} as Record<string, typeof settings>);

    await this.redis.set(cacheKey, JSON.stringify(grouped), CACHE_TTL.MEDIUM);
    return grouped;
  }

  async bulkSet(
    items: { key: string; value: Prisma.InputJsonValue; group?: string }[],
  ) {
    const updates = items.map((item) =>
      this.prisma.setting.upsert({
        where: { key: item.key },
        update: { value: item.value as any, group: item.group },
        create: { key: item.key, value: item.value as any, group: item.group },
      }),
    );

    await this.prisma.$transaction(updates);
    await this.redis.delPattern('settings:*');

    this.logger.log(`Bulk settings updated: ${items.length} items`);

    return { updated: items.length };
  }

  async delete(key: string) {
    await this.prisma.setting.delete({ where: { key } });
    await this.redis.del(`settings:${key}`);

    this.logger.log(`Setting deleted: ${key}`);

    return { message: 'Setting deleted successfully' };
  }
}
