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
import { ShippingService } from './shipping.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { UserRole, Prisma } from '@prisma/client';

@ApiTags('Shipping')
@Controller('shipping')
@Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
@ApiBearerAuth()
export class ShippingController {
  constructor(private readonly shippingService: ShippingService) {}

  @Get('zones')
  @ApiOperation({ summary: 'Get all shipping zones' })
  async getZones() {
    return this.shippingService.getZones();
  }

  @Post('zones')
  @ApiOperation({ summary: 'Create a shipping zone' })
  async createZone(@Body() data: Prisma.ShippingZoneCreateInput) {
    return this.shippingService.createZone(data);
  }

  @Put('zones/:id')
  @ApiOperation({ summary: 'Update shipping zone' })
  async updateZone(
    @Param('id') id: string,
    @Body() data: Prisma.ShippingZoneUpdateInput,
  ) {
    return this.shippingService.updateZone(id, data);
  }

  @Delete('zones/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete shipping zone' })
  async deleteZone(@Param('id') id: string) {
    return this.shippingService.deleteZone(id);
  }

  @Get('methods')
  @ApiOperation({ summary: 'Get shipping methods' })
  @ApiQuery({ name: 'zoneId', required: false, type: String })
  async getMethods(@Query('zoneId') zoneId?: string) {
    return this.shippingService.getMethods(zoneId);
  }

  @Post('methods')
  @ApiOperation({ summary: 'Create a shipping method' })
  async createMethod(@Body() data: Prisma.ShippingMethodCreateInput) {
    return this.shippingService.createMethod(data);
  }

  @Put('methods/:id')
  @ApiOperation({ summary: 'Update shipping method' })
  async updateMethod(
    @Param('id') id: string,
    @Body() data: Prisma.ShippingMethodUpdateInput,
  ) {
    return this.shippingService.updateMethod(id, data);
  }

  @Delete('methods/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete shipping method' })
  async deleteMethod(@Param('id') id: string) {
    return this.shippingService.deleteMethod(id);
  }
}
