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
} from '@nestjs/swagger';
import { CategoriesService } from './categories.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { UserRole, Prisma } from '@prisma/client';

@ApiTags('Categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all categories (flat list)' })
  async findAll() {
    return this.categoriesService.findAll();
  }

  @Get('tree')
  @ApiOperation({ summary: 'Get categories as tree structure' })
  async getTree() {
    return this.categoriesService.getTree();
  }

  @Get(':slug/products')
  @ApiOperation({ summary: 'Get products by category slug' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  async getProductsBySlug(
    @Param('slug') slug: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('sort') sort?: string,
    @Query('isFeatured') isFeatured?: string,
    @Query('isNewArrival') isNewArrival?: string,
    @Query('isBestSeller') isBestSeller?: string,
  ) {
    return this.categoriesService.getProductsBySlug(slug, {
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20,
      sort,
      isFeatured: isFeatured === 'true',
      isNewArrival: isNewArrival === 'true',
      isBestSeller: isBestSeller === 'true',
    });
  }

  @Get(':idOrSlug')
  @ApiOperation({ summary: 'Get category by ID or slug' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  async findByIdOrSlug(@Param('idOrSlug') idOrSlug: string) {
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
    if (isUUID) {
      return this.categoriesService.findById(idOrSlug);
    }
    return this.categoriesService.findBySlug(idOrSlug);
  }

  @Post()
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new category' })
  @ApiResponse({ status: 409, description: 'Slug already exists' })
  async create(@Body() data: Prisma.CategoryCreateInput) {
    return this.categoriesService.create(data);
  }

  @Put(':id')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update category' })
  async update(
    @Param('id') id: string,
    @Body() data: Prisma.CategoryUpdateInput,
  ) {
    return this.categoriesService.update(id, data);
  }

  @Put('reorder/batch')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Reorder categories' })
  async reorder(
    @Body() items: { id: string; sortOrder: number; parentId?: string }[],
  ) {
    return this.categoriesService.reorder(items);
  }

  @Delete(':id')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete category' })
  async delete(@Param('id') id: string) {
    return this.categoriesService.delete(id);
  }
}
