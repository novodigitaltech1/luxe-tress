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
import { CmsService } from './cms.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole, Prisma } from '@prisma/client';

@ApiTags('CMS')
@Controller('cms')
export class CmsController {
  constructor(private readonly cmsService: CmsService) {}

  @Get()
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all CMS pages' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'isPublished', required: false, type: Boolean })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('isPublished') isPublished?: string,
  ) {
    return this.cmsService.findAll({
      page,
      limit,
      search,
      isPublished: isPublished ? isPublished === 'true' : undefined,
    });
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Get CMS page by slug (public)' })
  @ApiResponse({ status: 404, description: 'Page not found' })
  async findBySlug(@Param('slug') slug: string) {
    return this.cmsService.findBySlug(slug);
  }

  @Get(':id')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get CMS page by ID' })
  @ApiResponse({ status: 404, description: 'Page not found' })
  async findById(@Param('id') id: string) {
    return this.cmsService.findById(id);
  }

  @Post()
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a CMS page' })
  async create(
    @Body() data: Prisma.CmsPageCreateInput,
  ) {
    return this.cmsService.create(data);
  }

  @Put(':id')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update CMS page' })
  async update(
    @Param('id') id: string,
    @Body() data: Prisma.CMSPageUpdateInput,
  ) {
    return this.cmsService.update(id, data);
  }

  @Delete(':id')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete CMS page' })
  async delete(@Param('id') id: string) {
    return this.cmsService.delete(id);
  }
}
