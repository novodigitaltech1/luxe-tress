import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { AffiliateService } from './affiliate.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Affiliate')
@Controller('affiliate')
export class AffiliateController {
  constructor(private readonly affiliateService: AffiliateService) {}

  @Post()
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create affiliate account' })
  async create(
    @CurrentUser('id') userId: string,
    @Body() body: { website?: string; paymentMethod?: string; paymentDetails?: string },
  ) {
    return this.affiliateService.create(userId, body);
  }

  @Get('my-account')
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user affiliate account' })
  async getByUser(@CurrentUser('id') userId: string) {
    return this.affiliateService.getByUser(userId);
  }

  @Get('my-stats')
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get affiliate stats' })
  async getStats(@CurrentUser('id') userId: string) {
    return this.affiliateService.getStats(userId);
  }

  @Post('track/click')
  @ApiOperation({ summary: 'Track affiliate click' })
  async trackClick(
    @Body() body: { code: string; url: string; ipAddress?: string; userAgent?: string },
  ) {
    return this.affiliateService.trackClick(body.code, {
      url: body.url,
      ipAddress: body.ipAddress,
      userAgent: body.userAgent,
    });
  }

  @Post('track/conversion')
  @ApiOperation({ summary: 'Track affiliate conversion' })
  async trackConversion(
    @Body()
    body: {
      code: string;
      orderId: string;
      amount: number;
      commission: number;
    },
  ) {
    return this.affiliateService.trackConversion(body.code, body);
  }

  @Get('admin/all')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all affiliates (admin)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, type: String })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: string,
  ) {
    return this.affiliateService.findAll({ page, limit, status });
  }

  @Put('admin/:id/status')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update affiliate status (admin)' })
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: 'ACTIVE' | 'INACTIVE' | 'PENDING',
  ) {
    return this.affiliateService.updateStatus(id, status);
  }
}
