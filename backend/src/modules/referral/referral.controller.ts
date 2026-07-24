import {
  Controller,
  Get,
  Post,
  Body,
  Param,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ReferralService } from './referral.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Referral')
@Controller('referral')
export class ReferralController {
  constructor(private readonly referralService: ReferralService) {}

  @Post('code')
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create or get referral code' })
  async createCode(@CurrentUser('id') userId: string) {
    return this.referralService.createCode(userId);
  }

  @Get('my-codes')
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get referral codes for current user' })
  async getByUser(@CurrentUser('id') userId: string) {
    return this.referralService.getByUser(userId);
  }

  @Get('my-stats')
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get referral stats for current user' })
  async getStats(@CurrentUser('id') userId: string) {
    return this.referralService.getStats(userId);
  }

  @Post('track')
  @ApiOperation({ summary: 'Track a referral' })
  async trackReferral(@Body() body: { code: string; email: string }) {
    return this.referralService.trackReferral(body.code, body.email);
  }
}
