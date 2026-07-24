import {
  Controller,
  Get,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Settings')
@Controller('settings')
@Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
@ApiBearerAuth()
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all settings grouped' })
  async getAll() {
    return this.settingsService.getAll();
  }

  @Get('group/:group')
  @ApiOperation({ summary: 'Get settings by group' })
  async getByGroup(@Param('group') group: string) {
    return this.settingsService.getByGroup(group);
  }

  @Get(':key')
  @ApiOperation({ summary: 'Get setting by key' })
  async get(@Param('key') key: string) {
    return this.settingsService.get(key);
  }

  @Put(':key')
  @ApiOperation({ summary: 'Set a setting value' })
  async set(
    @Param('key') key: string,
    @Body() body: { value: any; group?: string },
  ) {
    return this.settingsService.set(key, body.value, body.group);
  }

  @Put()
  @ApiOperation({ summary: 'Bulk update settings' })
  async bulkSet(
    @Body() items: { key: string; value: any; group?: string }[],
  ) {
    return this.settingsService.bulkSet(items);
  }

  @Delete(':key')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a setting' })
  async delete(@Param('key') key: string) {
    return this.settingsService.delete(key);
  }
}
