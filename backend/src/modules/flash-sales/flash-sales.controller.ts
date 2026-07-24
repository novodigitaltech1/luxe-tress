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
import { FlashSalesService } from './flash-sales.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Flash Sales')
@Controller('flash-sales')
export class FlashSalesController {
  constructor(private readonly flashSalesService: FlashSalesService) {}

  @Get()
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all flash sales' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('isActive') isActive?: string,
  ) {
    return this.flashSalesService.findAll({
      page,
      limit,
      isActive: isActive ? isActive === 'true' : undefined,
    });
  }

  @Get('active')
  @ApiOperation({ summary: 'Get active flash sales' })
  async getActive() {
    return this.flashSalesService.getActive();
  }

  @Get(':id')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get flash sale by ID' })
  @ApiResponse({ status: 404, description: 'Flash sale not found' })
  async findById(@Param('id') id: string) {
    return this.flashSalesService.findById(id);
  }

  @Post()
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a flash sale' })
  async create(
    @Body()
    body: {
      name: string;
      description?: string;
      discountPercentage: number;
      startDate: string;
      endDate: string;
      productIds?: string[];
    },
  ) {
    return this.flashSalesService.create(body);
  }

  @Put(':id')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update flash sale' })
  async update(@Param('id') id: string, @Body() body: any) {
    return this.flashSalesService.update(id, body);
  }

  @Delete(':id')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete flash sale' })
  async delete(@Param('id') id: string) {
    return this.flashSalesService.delete(id);
  }
}
