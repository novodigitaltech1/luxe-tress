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
export class MediaService {
  private readonly logger = new Logger(MediaService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findAll(params: {
    page?: number;
    limit?: number;
    type?: string;
    search?: string;
  }) {
    const { page = 1, limit = 20, type, search } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.MediaWhereInput = {
      ...(type && { mimeType: { contains: type } }),
      ...(search && {
        OR: [
          { originalName: { contains: search, mode: 'insensitive' } },
          { alt: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [media, total] = await Promise.all([
      this.prisma.media.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.media.count({ where }),
    ]);

    return {
      data: media,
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
    const media = await this.prisma.media.findUnique({ where: { id } });

    if (!media) {
      throw new NotFoundException('Media not found');
    }

    return media;
  }

  async create(data: Prisma.MediaCreateInput) {
    const media = await this.prisma.media.create({ data });

    this.logger.log(`Media created: ${media.id}`);

    return media;
  }

  async update(id: string, data: Prisma.MediaUpdateInput) {
    const media = await this.prisma.media.findUnique({ where: { id } });

    if (!media) {
      throw new NotFoundException('Media not found');
    }

    const updated = await this.prisma.media.update({
      where: { id },
      data,
    });

    this.logger.log(`Media updated: ${id}`);

    return updated;
  }

  async delete(id: string) {
    const media = await this.prisma.media.findUnique({ where: { id } });

    if (!media) {
      throw new NotFoundException('Media not found');
    }

    await this.prisma.media.delete({ where: { id } });

    this.logger.log(`Media deleted: ${id}`);

    return { message: 'Media deleted successfully' };
  }

  async getByEntity(entityType: string, entityId: string) {
    const media = await this.prisma.media.findMany({
      where: {
        entityType,
        entityId,
      },
      orderBy: { createdAt: 'desc' },
    });

    return media;
  }
}
