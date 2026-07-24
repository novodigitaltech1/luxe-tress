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
export class AttributesService {
  private readonly logger = new Logger(AttributesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findAll() {
    const cacheKey = 'attributes:all';
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const attributes = await this.prisma.attribute.findMany({
      include: {
        options: {
          orderBy: { sortOrder: 'asc' },
        },
        _count: { select: { options: true, productAttributes: true } },
      },
      orderBy: { name: 'asc' },
    });

    await this.redis.set(cacheKey, JSON.stringify(attributes), CACHE_TTL.MEDIUM);
    return attributes;
  }

  async findById(id: string) {
    const attribute = await this.prisma.attribute.findUnique({
      where: { id },
      include: {
        options: {
          orderBy: { sortOrder: 'asc' },
        },
        _count: { select: { options: true, productAttributes: true } },
      },
    });

    if (!attribute) {
      throw new NotFoundException('Attribute not found');
    }

    return attribute;
  }

  async create(data: {
    name: string;
    type?: string;
    options?: { value: string; label?: string; sortOrder?: number }[];
  }) {
    const existing = await this.prisma.attribute.findUnique({
      where: { name: data.name },
    });

    if (existing) {
      throw new ConflictException('Attribute with this name already exists');
    }

    const attribute = await this.prisma.attribute.create({
      data: {
        name: data.name,
        type: data.type || 'TEXT',
        options: data.options
          ? {
              create: data.options.map((opt) => ({
                value: opt.value,
                label: opt.label || opt.value,
                sortOrder: opt.sortOrder || 0,
              })),
            }
          : undefined,
      },
      include: { options: true },
    });

    await this.redis.delPattern('attributes:*');
    this.logger.log(`Attribute created: ${attribute.id}`);

    return attribute;
  }

  async update(
    id: string,
    data: {
      name?: string;
      type?: string;
      options?: { id?: string; value: string; label?: string; sortOrder?: number }[];
    },
  ) {
    const attribute = await this.prisma.attribute.findUnique({ where: { id } });

    if (!attribute) {
      throw new NotFoundException('Attribute not found');
    }

    if (data.name) {
      const existing = await this.prisma.attribute.findFirst({
        where: { name: data.name, id: { not: id } },
      });
      if (existing) {
        throw new ConflictException('Attribute with this name already exists');
      }
    }

    if (data.options) {
      await this.prisma.attributeOption.deleteMany({
        where: { attributeId: id },
      });

      if (data.options.length > 0) {
        await this.prisma.attributeOption.createMany({
          data: data.options.map((opt) => ({
            attributeId: id,
            value: opt.value,
            label: opt.label || opt.value,
            sortOrder: opt.sortOrder || 0,
          })),
        });
      }
    }

    const { options, ...updateData } = data;

    const updated = await this.prisma.attribute.update({
      where: { id },
      data: updateData,
      include: { options: { orderBy: { sortOrder: 'asc' } } },
    });

    await this.redis.delPattern('attributes:*');
    this.logger.log(`Attribute updated: ${id}`);

    return updated;
  }

  async delete(id: string) {
    const attribute = await this.prisma.attribute.findUnique({
      where: { id },
      include: { _count: { select: { productAttributes: true } } },
    });

    if (!attribute) {
      throw new NotFoundException('Attribute not found');
    }

    if (attribute._count.productAttributes > 0) {
      throw new ConflictException(
        'Cannot delete attribute with assigned products',
      );
    }

    await this.prisma.attribute.delete({ where: { id } });
    await this.redis.delPattern('attributes:*');

    this.logger.log(`Attribute deleted: ${id}`);

    return { message: 'Attribute deleted successfully' };
  }

  async getOptions(attributeId: string) {
    const attribute = await this.prisma.attribute.findUnique({
      where: { id: attributeId },
    });

    if (!attribute) {
      throw new NotFoundException('Attribute not found');
    }

    const options = await this.prisma.attributeOption.findMany({
      where: { attributeId },
      orderBy: { sortOrder: 'asc' },
    });

    return options;
  }
}
