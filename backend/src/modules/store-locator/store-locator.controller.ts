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
import { StoreLocatorService } from './store-locator.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { UserRole, Prisma } from '@prisma/client';

@ApiTags('Store Locator')
@Controller('store-locator')
export class StoreLocatorController {
  constructor(private readonly storeLocatorService: StoreLocatorService) {}

  @Get()
  @ApiOperation({ summary: 'Get all store locations' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiQuery({ name: 'city', required: false, type: String })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('isActive') isActive?: string,
    @Query('city') city?: string,
  ) {
    return this.storeLocatorService.findAll({
      page,
      limit,
      isActive: isActive ? isActive === 'true' : undefined,
      city,
    });
  }

  @Get('nearby')
  @ApiOperation({ summary: 'Find nearby stores' })
  @ApiQuery({ name: 'latitude', required: true, type: Number })
  @ApiQuery({ name: 'longitude', required: true, type: Number })
  @ApiQuery({ name: 'radius', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findNearby(
    @Query('latitude') latitude: number,
    @Query('longitude') longitude: number,
    @Query('radius') radius?: number,
    @Query('limit') limit?: number,
  ) {
    return this.storeLocatorService.findNearby({
      latitude,
      longitude,
      radius,
      limit,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get store by ID' })
  @ApiResponse({ status: 404, description: 'Store not found' })
  async findById(@Param('id') id: string) {
    return this.storeLocatorService.findById(id);
  }

  @Post()
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a store location' })
  async create(@Body() data: Prisma.StoreLocationCreateInput) {
    return this.storeLocatorService.create(data);
  }

  @Put(':id')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update store location' })
  async update(
    @Param('id') id: string,
    @Body() data: Prisma.StoreLocationUpdateInput,
  ) {
    return this.storeLocatorService.update(id, data);
  }

  @Delete(':id')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete store location' })
  async delete(@Param('id') id: string) {
    return this.storeLocatorService.delete(id);
  }
}
