import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { CACHE_TTL } from '@luxe-tress/shared';

@Injectable()
export class PermissionsService {
  private readonly logger = new Logger(PermissionsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findAll() {
    const cacheKey = 'permissions:all';
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const permissions = await this.prisma.permission.findMany({
      orderBy: [{ module: 'asc' }, { action: 'asc' }],
    });

    await this.redis.set(cacheKey, JSON.stringify(permissions), CACHE_TTL.LONG);
    return permissions;
  }

  async findByModule(module: string) {
    return this.prisma.permission.findMany({
      where: { module },
      orderBy: { action: 'asc' },
    });
  }

  async findById(id: string) {
    const permission = await this.prisma.permission.findUnique({
      where: { id },
    });

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    return permission;
  }

  async create(data: { name: string; description?: string; module: string; action: string }) {
    const existing = await this.prisma.permission.findUnique({
      where: { name: data.name },
    });

    if (existing) {
      throw new ConflictException('Permission name already exists');
    }

    const permission = await this.prisma.permission.create({ data });

    await this.redis.delPattern('permissions:*');
    this.logger.log(`Permission created: ${permission.name}`);

    return permission;
  }

  async createBulk(
    permissions: Array<{ name: string; description?: string; module: string; action: string }>,
  ) {
    const created = await this.prisma.permission.createMany({
      data: permissions,
      skipDuplicates: true,
    });

    await this.redis.delPattern('permissions:*');
    this.logger.log(`Bulk permissions created: ${created.count}`);

    return { count: created.count };
  }

  async delete(id: string) {
    const permission = await this.prisma.permission.findUnique({ where: { id } });

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    await this.prisma.permission.delete({ where: { id } });
    await this.redis.delPattern('permissions:*');

    this.logger.log(`Permission deleted: ${id}`);

    return { message: 'Permission deleted successfully' };
  }

  async getModules() {
    const result = await this.prisma.permission.groupBy({
      by: ['module'],
      _count: true,
    });

    return result.map((item) => ({
      module: item.module,
      count: item._count,
    }));
  }
}
