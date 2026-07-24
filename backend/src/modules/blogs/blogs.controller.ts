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
import { BlogsService } from './blogs.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole, Prisma, PostStatus } from '@prisma/client';

@ApiTags('Blogs')
@Controller('blogs')
export class BlogsController {
  constructor(private readonly blogsService: BlogsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all blog posts' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: PostStatus })
  @ApiQuery({ name: 'categoryId', required: false, type: String })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('status') status?: PostStatus,
    @Query('categoryId') categoryId?: string,
  ) {
    return this.blogsService.findAll({
      page,
      limit,
      search,
      status,
      categoryId,
    });
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Get blog post by slug' })
  @ApiResponse({ status: 404, description: 'Blog post not found' })
  async findBySlug(@Param('slug') slug: string) {
    return this.blogsService.findBySlug(slug);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get blog post by ID' })
  @ApiResponse({ status: 404, description: 'Blog post not found' })
  async findById(@Param('id') id: string) {
    return this.blogsService.findById(id);
  }

  @Post()
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a blog post' })
  async create(
    @CurrentUser('id') authorId: string,
    @Body() data: Prisma.BlogPostCreateInput,
  ) {
    return this.blogsService.create({
      ...data,
      author: { connect: { id: authorId } },
    });
  }

  @Put(':id')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update blog post' })
  async update(
    @Param('id') id: string,
    @Body() data: Prisma.BlogPostUpdateInput,
  ) {
    return this.blogsService.update(id, data);
  }

  @Delete(':id')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete blog post' })
  async delete(@Param('id') id: string) {
    return this.blogsService.delete(id);
  }

  @Post(':id/views')
  @ApiOperation({ summary: 'Increment blog post views' })
  async incrementViews(@Param('id') id: string) {
    return this.blogsService.incrementViews(id);
  }
}
