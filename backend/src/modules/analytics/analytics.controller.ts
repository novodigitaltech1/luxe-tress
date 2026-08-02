import {
  Controller,
  Get,
  Post,
  Query,
  Body,
  Req,
  Res,
} from '@nestjs/common';
import { Request, Response } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
  ApiBody,
} from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Post('track')
  @ApiOperation({ summary: 'Track a page view (public)' })
  @ApiBody({ schema: { properties: { path: { type: 'string' }, referrer: { type: 'string' } } } })
  async trackPageView(@Body() body: { path: string; referrer?: string; sessionId?: string }, @Req() req: Request) {
    const ip = req.headers['x-forwarded-for'] as string || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];
    return this.analyticsService.trackPageView({
      path: body.path,
      referrer: body.referrer,
      userAgent,
      ip,
      sessionId: body.sessionId,
    });
  }

  @Get('traffic')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get website traffic analytics' })
  @ApiQuery({ name: 'dateFrom', required: false, type: String })
  @ApiQuery({ name: 'dateTo', required: false, type: String })
  async getTrafficAnalytics(
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
  ) {
    return this.analyticsService.getTrafficAnalytics({ dateFrom, dateTo });
  }

  @Get('dashboard')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get dashboard statistics' })
  @ApiQuery({ name: 'dateFrom', required: false, type: String })
  @ApiQuery({ name: 'dateTo', required: false, type: String })
  async getDashboardStats(
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
  ) {
    return this.analyticsService.getDashboardStats({ dateFrom, dateTo });
  }

  @Get('sales')
  @ApiOperation({ summary: 'Get sales analytics' })
  @ApiQuery({ name: 'dateFrom', required: false, type: String })
  @ApiQuery({ name: 'dateTo', required: false, type: String })
  @ApiQuery({ name: 'groupBy', required: false, enum: ['day', 'week', 'month'] })
  async getSalesAnalytics(
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('groupBy') groupBy?: 'day' | 'week' | 'month',
  ) {
    return this.analyticsService.getSalesAnalytics({ dateFrom, dateTo, groupBy });
  }

  @Get('products')
  @ApiOperation({ summary: 'Get product analytics' })
  @ApiQuery({ name: 'dateFrom', required: false, type: String })
  @ApiQuery({ name: 'dateTo', required: false, type: String })
  async getProductAnalytics(
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
  ) {
    return this.analyticsService.getProductAnalytics({ dateFrom, dateTo });
  }

  @Get('users')
  @ApiOperation({ summary: 'Get user analytics' })
  async getUserAnalytics() {
    return this.analyticsService.getUserAnalytics();
  }

  @Get('search')
  @ApiOperation({ summary: 'Global search across orders, products, customers' })
  @ApiQuery({ name: 'q', required: true, type: String })
  async globalSearch(@Query('q') query: string) {
    return this.analyticsService.globalSearch(query);
  }

  @Get('export/products')
  @ApiOperation({ summary: 'Export products as CSV' })
  async exportProducts(@Res() res: Response) {
    const rows = await this.analyticsService.exportProducts();
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=products.csv');
    res.send(csv);
  }

  @Get('export/customers')
  @ApiOperation({ summary: 'Export customers as CSV' })
  async exportCustomers(@Res() res: Response) {
    const rows = await this.analyticsService.exportCustomers();
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=customers.csv');
    res.send(csv);
  }
}
