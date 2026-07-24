import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { BackupService } from './backup.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Backup')
@Controller('backup')
@Auth(UserRole.SUPER_ADMIN)
@ApiBearerAuth()
export class BackupController {
  constructor(private readonly backupService: BackupService) {}

  @Get()
  @ApiOperation({ summary: 'Get all backups' })
  async getBackups() {
    return this.backupService.getBackups();
  }

  @Post()
  @ApiOperation({ summary: 'Create a new backup' })
  async createBackup(@Body() body?: { name?: string }) {
    return this.backupService.createBackup(body);
  }

  @Post(':id/restore')
  @ApiOperation({ summary: 'Restore a backup' })
  async restoreBackup(@Param('id') id: string) {
    return this.backupService.restoreBackup(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a backup' })
  async deleteBackup(@Param('id') id: string) {
    return this.backupService.deleteBackup(id);
  }
}
