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
import { GiftCardsService } from './gift-cards.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Gift Cards')
@Controller('gift-cards')
export class GiftCardsController {
  constructor(private readonly giftCardsService: GiftCardsService) {}

  @Get()
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all gift cards' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('isActive') isActive?: string,
  ) {
    return this.giftCardsService.findAll({
      page,
      limit,
      isActive: isActive ? isActive === 'true' : undefined,
    });
  }

  @Get(':id')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get gift card by ID' })
  @ApiResponse({ status: 404, description: 'Gift card not found' })
  async findById(@Param('id') id: string) {
    return this.giftCardsService.findById(id);
  }

  @Get(':id/balance')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get gift card balance' })
  async getBalance(@Param('id') id: string) {
    return this.giftCardsService.getBalance(id);
  }

  @Post()
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a gift card' })
  async create(
    @CurrentUser('id') userId: string,
    @Body()
    body: {
      amount: number;
      recipientEmail: string;
      recipientName?: string;
      message?: string;
      expiresAt?: string;
    },
  ) {
    return this.giftCardsService.create({ ...body, senderId: userId });
  }

  @Post(':id/redeem')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Redeem a gift card' })
  async redeem(
    @Param('id') id: string,
    @Body() body: { orderId: string; amount: number },
  ) {
    return this.giftCardsService.redeem(id, body);
  }
}
