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
import { Prisma, ProductStatus } from '@prisma/client';

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    categoryId?: string;
    brandId?: string;
    minPrice?: number;
    maxPrice?: number;
    status?: ProductStatus;
    isFeatured?: boolean;
    isNewArrival?: boolean;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const {
      page = 1,
      limit = 20,
      search,
      categoryId,
      brandId,
      minPrice,
      maxPrice,
      status,
      isFeatured,
      isNewArrival,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = params;

    const safePage = (!page || isNaN(page) || page < 1) ? 1 : page;
    const safeLimit = (!limit || isNaN(limit) || limit < 1) ? 20 : limit;
    const skip = (safePage - 1) * safeLimit;

    const priceFilter: Prisma.FloatFilter = {};
    if (minPrice !== undefined && minPrice !== null && !isNaN(minPrice)) {
      priceFilter.gte = minPrice;
    }
    if (maxPrice !== undefined && maxPrice !== null && !isNaN(maxPrice)) {
      priceFilter.lte = maxPrice;
    }

    const where: Prisma.ProductWhereInput = {
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
          { sku: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(categoryId && { categoryId }),
      ...(brandId && { brandId }),
      ...(Object.keys(priceFilter).length > 0 && { price: priceFilter }),
      ...(status && { status }),
      ...(isFeatured !== undefined && { isFeatured }),
      ...(isNewArrival !== undefined && { isNewArrival }),
    };

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          brand: { select: { id: true, name: true, slug: true } },
          images: { orderBy: { sortOrder: 'asc' }, take: 1 },
          variants: true,
          inventory: true,
          _count: { select: { reviews: true } },
        },
        skip,
        take: safeLimit,
        orderBy: { [sortBy]: sortOrder },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      data: products,
      meta: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(total / safeLimit),
        hasNextPage: safePage < Math.ceil(total / safeLimit),
        hasPreviousPage: safePage > 1,
      },
    };
  }

  async findById(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        brand: true,
        images: { orderBy: { sortOrder: 'asc' } },
        variants: true,
        attributes: {
          include: { attribute: true },
        },
        reviews: {
          where: { isApproved: true },
          include: {
            user: {
              select: { id: true, firstName: true, lastName: true, avatar: true },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        _count: { select: { reviews: true, orderItems: true } },
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async findBySlug(slug: string) {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        brand: true,
        images: { orderBy: { sortOrder: 'asc' } },
        inventory: true,
        variants: true,
        attributes: {
          include: { attribute: true },
        },
        reviews: {
          where: { isApproved: true },
          include: {
            user: {
              select: { id: true, firstName: true, lastName: true, avatar: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: { select: { reviews: true } },
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async create(data: Prisma.ProductCreateInput) {
    if (data.sku) {
      const existingSku = await this.prisma.product.findUnique({
        where: { sku: data.sku },
      });
      if (existingSku) {
        throw new ConflictException('Product with this SKU already exists');
      }
    }

    if (data.barcode) {
      const existingBarcode = await this.prisma.product.findFirst({
        where: { barcode: data.barcode },
      });
      if (existingBarcode) {
        throw new ConflictException('Product with this barcode already exists');
      }
    }

    if (data.category) {
      const cat = await this.prisma.category.findUnique({ where: { id: data.category.connect?.id } });
      if (!cat) {
        throw new BadRequestException('Category not found');
      }
    }

    if (data.brand) {
      const brand = await this.prisma.brand.findUnique({ where: { id: data.brand.connect?.id } });
      if (!brand) {
        throw new BadRequestException('Brand not found');
      }
    }

    const product = await this.prisma.product.create({
      data,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true } },
        images: true,
      },
    });

    await this.redis.delPattern('products:*');
    this.logger.log(`Product created: ${product.id}`);

    return product;
  }

  async update(id: string, data: Prisma.ProductUpdateInput) {
    const product = await this.prisma.product.findUnique({ where: { id } });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (data.sku) {
      const existingSku = await this.prisma.product.findFirst({
        where: { sku: data.sku as string, id: { not: id } },
      });
      if (existingSku) {
        throw new ConflictException('Product with this SKU already exists');
      }
    }

    if (data.categoryId) {
      const cat = await this.prisma.category.findUnique({ where: { id: data.categoryId as string } });
      if (!cat) {
        throw new BadRequestException('Category not found');
      }
    }

    if (data.brandId) {
      const brand = await this.prisma.brand.findUnique({ where: { id: data.brandId as string } });
      if (!brand) {
        throw new BadRequestException('Brand not found');
      }
    }

    const updatedProduct = await this.prisma.product.update({
      where: { id },
      data,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true } },
        images: true,
      },
    });

    await this.redis.delPattern('products:*');
    this.logger.log(`Product updated: ${id}`);

    return updatedProduct;
  }

  async delete(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { _count: { select: { orderItems: true } } },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (product._count.orderItems > 0) {
      throw new BadRequestException('Cannot delete product with existing orders');
    }

    await this.prisma.product.delete({ where: { id } });
    await this.redis.delPattern('products:*');

    this.logger.log(`Product deleted: ${id}`);

    return { message: 'Product deleted successfully' };
  }

  async getFeatured() {
    const cacheKey = 'products:featured';
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const products = await this.prisma.product.findMany({
      where: {
        isFeatured: true,
        status: ProductStatus.ACTIVE,
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: 'asc' }, take: 1 },
        inventory: true,
        _count: { select: { reviews: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    await this.redis.set(cacheKey, JSON.stringify(products), CACHE_TTL.SHORT);
    return products;
  }

  async getNewArrivals() {
    const cacheKey = 'products:new-arrivals';
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const products = await this.prisma.product.findMany({
      where: {
        isNewArrival: true,
        status: ProductStatus.ACTIVE,
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: 'asc' }, take: 1 },
        inventory: true,
        _count: { select: { reviews: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    await this.redis.set(cacheKey, JSON.stringify(products), CACHE_TTL.SHORT);
    return products;
  }

  async getBestSellers() {
    const cacheKey = 'products:best-sellers';
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const products = await this.prisma.product.findMany({
      where: { status: ProductStatus.ACTIVE },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: 'asc' }, take: 1 },
        inventory: true,
        _count: { select: { orderItems: true, reviews: true } },
      },
      orderBy: { orderItems: { _count: 'desc' } },
      take: 20,
    });

    await this.redis.set(cacheKey, JSON.stringify(products), CACHE_TTL.SHORT);
    return products;
  }

  async getRelatedProducts(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      select: { categoryId: true, brandId: true },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const related = await this.prisma.product.findMany({
      where: {
        id: { not: id },
        status: ProductStatus.ACTIVE,
        OR: [
          ...(product.categoryId ? [{ categoryId: product.categoryId }] : []),
          ...(product.brandId ? [{ brandId: product.brandId }] : []),
        ],
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: 'asc' }, take: 1 },
        _count: { select: { reviews: true } },
      },
      take: 8,
      orderBy: { createdAt: 'desc' },
    });

    return related;
  }

  async bulkUpdate(
    ids: string[],
    data: Prisma.ProductUpdateInput,
  ) {
    const result = await this.prisma.product.updateMany({
      where: { id: { in: ids } },
      data,
    });

    await this.redis.delPattern('products:*');
    this.logger.log(`Bulk updated ${result.count} products`);

    return { updated: result.count };
  }

  async addImage(
    productId: string,
    data: Prisma.ProductImageCreateInput,
  ) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const maxSort = await this.prisma.productImage.findFirst({
      where: { productId },
      orderBy: { sortOrder: 'desc' },
      select: { sortOrder: true },
    });

    const image = await this.prisma.productImage.create({
      data: {
        ...data,
        product: { connect: { id: productId } },
        sortOrder: (maxSort?.sortOrder ?? -1) + 1,
      },
    });

    return image;
  }

  async removeImage(imageId: string) {
    const image = await this.prisma.productImage.findUnique({
      where: { id: imageId },
    });

    if (!image) {
      throw new NotFoundException('Image not found');
    }

    await this.prisma.productImage.delete({ where: { id: imageId } });

    return { message: 'Image removed successfully' };
  }

  async reorderImages(productId: string, imageIds: string[]) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const updates = imageIds.map((imageId, index) =>
      this.prisma.productImage.update({
        where: { id: imageId },
        data: { sortOrder: index },
      }),
    );

    await this.prisma.$transaction(updates);

    return { message: 'Images reordered successfully' };
  }

  async createVariant(
    productId: string,
    data: Prisma.ProductVariantCreateInput,
  ) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const variant = await this.prisma.productVariant.create({
      data: {
        ...data,
        product: { connect: { id: productId } },
      },
      include: { images: true },
    });

    return variant;
  }

  async updateVariant(
    variantId: string,
    data: Prisma.ProductVariantUpdateInput,
  ) {
    const variant = await this.prisma.productVariant.findUnique({
      where: { id: variantId },
    });

    if (!variant) {
      throw new NotFoundException('Variant not found');
    }

    const updated = await this.prisma.productVariant.update({
      where: { id: variantId },
      data,
      include: { images: true },
    });

    return updated;
  }

  async deleteVariant(variantId: string) {
    const variant = await this.prisma.productVariant.findUnique({
      where: { id: variantId },
      include: { _count: { select: { orderItems: true } } },
    });

    if (!variant) {
      throw new NotFoundException('Variant not found');
    }

    if (variant._count.orderItems > 0) {
      throw new BadRequestException('Cannot delete variant with existing orders');
    }

    await this.prisma.productVariant.delete({ where: { id: variantId } });

    return { message: 'Variant deleted successfully' };
  }

  async importProducts(products: any[]) {
    const results = { created: 0, skipped: 0, errors: [] as string[] };

    for (let i = 0; i < products.length; i++) {
      const p = products[i];
      try {
        if (!p.name || !p.price) {
          results.errors.push(`Row ${i + 1}: Missing name or price`);
          results.skipped++;
          continue;
        }

        const slug = (p.slug || p.name)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');

        const existing = await this.prisma.product.findFirst({
          where: { OR: [{ slug }, ...(p.sku ? [{ sku: p.sku }] : [])] },
        });

        if (existing) {
          results.skipped++;
          continue;
        }

        const product = await this.prisma.product.create({
          data: {
            name: p.name,
            slug,
            sku: p.sku || undefined,
            description: p.description || undefined,
            shortDescription: p.shortDescription || undefined,
            price: parseFloat(p.price),
            compareAtPrice: p.compareAtPrice ? parseFloat(p.compareAtPrice) : undefined,
            costPrice: p.costPrice ? parseFloat(p.costPrice) : undefined,
            status: p.status || 'ACTIVE',
            isFeatured: p.isFeatured === 'true' || p.isFeatured === true,
            isNewArrival: p.isNewArrival === 'true' || p.isNewArrival === true,
            metaTitle: p.metaTitle || undefined,
            metaDescription: p.metaDescription || undefined,
            tags: p.tags ? (typeof p.tags === 'string' ? p.tags.split(',').map((t: string) => t.trim()) : p.tags) : [],
            category: p.categoryId && p.categoryId.trim() ? { connect: { id: p.categoryId } } : undefined,
            brand: p.brandId && p.brandId.trim() ? { connect: { id: p.brandId } } : undefined,
            inventory: {
              create: {
                quantity: p.stock ? parseInt(p.stock) : 0,
                lowStockThreshold: p.lowStockThreshold ? parseInt(p.lowStockThreshold) : 5,
              },
            },
            ...(p.imageUrl ? {
              images: {
                create: { url: p.imageUrl, alt: p.name, sortOrder: 0, isPrimary: true },
              },
            } : {}),
          },
          include: {
            category: { select: { id: true, name: true, slug: true } },
            brand: { select: { id: true, name: true, slug: true } },
            images: true,
            inventory: true,
          },
        });

        results.created++;
      } catch (err: any) {
        results.errors.push(`Row ${i + 1}: ${err.message}`);
        results.skipped++;
      }
    }

    await this.redis.delPattern('products:*');
    this.logger.log(`Import complete: ${results.created} created, ${results.skipped} skipped`);
    return results;
  }
}
