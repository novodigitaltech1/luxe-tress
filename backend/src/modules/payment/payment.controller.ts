import {
  Controller,
  Get,
  Put,
  Post,
  Body,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { PaymentService } from './payment.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { UserRole } from '@prisma/client';
import { Request } from 'express';

@ApiTags('Payment')
@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Get('settings')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get payment settings' })
  async getSettings() {
    return this.paymentService.getSettings();
  }

  @Put('settings')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update payment settings' })
  async updateSettings(@Body() data: Record<string, string>) {
    return this.paymentService.updateSettings(data);
  }

  @Post('webhook/:provider')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Process payment webhook' })
  async processWebhook(
    @Req() req: Request,
    @Body() payload: any,
  ) {
    const provider = (req.params as any).provider;
    return this.paymentService.processWebhook(provider, payload);
  }
}
