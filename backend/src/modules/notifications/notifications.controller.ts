import { Controller, Get, Patch, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Notifications')
@Controller('notifications')
@Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.MANAGER)
@ApiBearerAuth()
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all notifications' })
  async findAll(@Query('unreadOnly') unreadOnly?: string) {
    return this.notificationsService.findAll({
      unreadOnly: unreadOnly === 'true',
    });
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark notification as read' })
  async markAsRead(@Param('id') id: string) {
    return this.notificationsService.markAsRead(id);
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'Mark all notifications as read' })
  async markAllAsRead() {
    return this.notificationsService.markAllAsRead();
  }

  @Get('seed')
  @ApiOperation({ summary: 'Seed notifications from recent data' })
  async seed() {
    await this.notificationsService.seedAll();
    return { message: 'Notifications seeded successfully' };
  }
}
