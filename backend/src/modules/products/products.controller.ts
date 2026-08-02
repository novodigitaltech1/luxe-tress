import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { UserRole, Prisma, ProductStatus } from '@prisma/client';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all products' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'categoryId', required: false, type: String })
  @ApiQuery({ name: 'brandId', required: false, type: String })
  @ApiQuery({ name: 'minPrice', required: false, type: Number })
  @ApiQuery({ name: 'maxPrice', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, enum: ProductStatus })
  @ApiQuery({ name: 'isFeatured', required: false, type: Boolean })
  @ApiQuery({ name: 'isNewArrival', required: false, type: Boolean })
  @ApiQuery({ name: 'sortBy', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'] })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('categoryId') categoryId?: string,
    @Query('brandId') brandId?: string,
    @Query('minPrice') minPrice?: number,
    @Query('maxPrice') maxPrice?: number,
    @Query('status') status?: ProductStatus,
    @Query('isFeatured') isFeatured?: string,
    @Query('isNewArrival') isNewArrival?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
  ) {
    return this.productsService.findAll({
      page,
      limit,
      search,
      categoryId,
      brandId,
      minPrice,
      maxPrice,
      status,
      isFeatured: isFeatured ? isFeatured === 'true' : undefined,
      isNewArrival: isNewArrival ? isNewArrival === 'true' : undefined,
      sortBy,
      sortOrder,
    });
  }

  @Get('featured')
  @ApiOperation({ summary: 'Get featured products' })
  async getFeatured() {
    return this.productsService.getFeatured();
  }

  @Get('new-arrivals')
  @ApiOperation({ summary: 'Get new arrival products' })
  async getNewArrivals() {
    return this.productsService.getNewArrivals();
  }

  @Get('best-sellers')
  @ApiOperation({ summary: 'Get best selling products' })
  async getBestSellers() {
    return this.productsService.getBestSellers();
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Get product by slug (legacy)' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async findBySlugLegacy(@Param('slug') slug: string) {
    return this.productsService.findBySlug(slug);
  }

  @Get(':idOrSlug/related')
  @ApiOperation({ summary: 'Get related products' })
  async getRelatedProducts(@Param('idOrSlug') idOrSlug: string) {
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
    const product = isUUID
      ? await this.productsService.findById(idOrSlug)
      : await this.productsService.findBySlug(idOrSlug);
    return this.productsService.getRelatedProducts(product.id);
  }

  @Get(':idOrSlug')
  @ApiOperation({ summary: 'Get product by ID or slug' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async findByIdOrSlug(@Param('idOrSlug') idOrSlug: string) {
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
    if (isUUID) {
      return this.productsService.findById(idOrSlug);
    }
    return this.productsService.findBySlug(idOrSlug);
  }

  @Post()
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new product' })
  @ApiResponse({ status: 409, description: 'SKU or barcode already exists' })
  async create(@Body() data: Prisma.ProductCreateInput) {
    return this.productsService.create(data);
  }

  @Put(':id')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update product' })
  async update(@Param('id') id: string, @Body() data: Prisma.ProductUpdateInput) {
    return this.productsService.update(id, data);
  }

  @Put('bulk-update')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Bulk update products' })
  async bulkUpdate(
    @Body() body: { ids: string[]; data: Prisma.ProductUpdateInput },
  ) {
    return this.productsService.bulkUpdate(body.ids, body.data);
  }

  @Delete(':id')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete product' })
  async delete(@Param('id') id: string) {
    return this.productsService.delete(id);
  }

  @Post(':id/images')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add image to product' })
  async addImage(
    @Param('id') id: string,
    @Body() data: Prisma.ProductImageCreateInput,
  ) {
    return this.productsService.addImage(id, data);
  }

  @Delete('images/:imageId')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remove product image' })
  async removeImage(@Param('imageId') imageId: string) {
    return this.productsService.removeImage(imageId);
  }

  @Put(':id/images/reorder')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Reorder product images' })
  async reorderImages(
    @Param('id') id: string,
    @Body('imageIds') imageIds: string[],
  ) {
    return this.productsService.reorderImages(id, imageIds);
  }

  @Post(':id/variants')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add variant to product' })
  async createVariant(
    @Param('id') id: string,
    @Body() data: Prisma.ProductVariantCreateInput,
  ) {
    return this.productsService.createVariant(id, data);
  }

  @Put('variants/:variantId')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update product variant' })
  async updateVariant(
    @Param('variantId') variantId: string,
    @Body() data: Prisma.ProductVariantUpdateInput,
  ) {
    return this.productsService.updateVariant(variantId, data);
  }

  @Delete('variants/:variantId')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete product variant' })
  async deleteVariant(@Param('variantId') variantId: string) {
    return this.productsService.deleteVariant(variantId);
  }

  @Post('import')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Bulk import products from CSV/JSON' })
  @ApiResponse({ status: 400, description: 'Invalid data' })
  async importProducts(@Body() body: { products: any[] }) {
    return this.productsService.importProducts(body.products);
  }
}
