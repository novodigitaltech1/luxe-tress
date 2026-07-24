import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Inventory')
@Controller('inventory')
@Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
@ApiBearerAuth()
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get('stock/:productId')
  @ApiOperation({ summary: 'Get stock for a product' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async getStock(@Param('productId') productId: string) {
    return this.inventoryService.getStock(productId);
  }

  @Post('stock/:productId')
  @ApiOperation({ summary: 'Update stock for a product' })
  async updateStock(
    @Param('productId') productId: string,
    @Body()
    body: {
      quantity: number;
      type: 'ADJUSTMENT' | 'RESTOCK' | 'RETURN' | 'DAMAGE';
      note?: string;
      variantId?: string;
    },
  ) {
    return this.inventoryService.updateStock(productId, body);
  }

  @Get('movements/:productId')
  @ApiOperation({ summary: 'Get inventory movements for a product' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'type', required: false, type: String })
  async getMovements(
    @Param('productId') productId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('type') type?: string,
  ) {
    return this.inventoryService.getMovements(productId, { page, limit, type });
  }

  @Post('bulk-update')
  @ApiOperation({ summary: 'Bulk update inventory' })
  async bulkUpdate(
    @Body()
    items: {
      productId: string;
      quantity: number;
      type: 'ADJUSTMENT' | 'RESTOCK' | 'RETURN' | 'DAMAGE';
      note?: string;
      variantId?: string;
    }[],
  ) {
    return this.inventoryService.bulkUpdate(items);
  }
}
