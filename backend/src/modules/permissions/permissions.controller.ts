import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { PermissionsService } from './permissions.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Permissions')
@Controller('permissions')
@Auth(UserRole.SUPER_ADMIN)
@ApiBearerAuth()
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all permissions' })
  @ApiQuery({ name: 'module', required: false, type: String })
  async findAll(@Query('module') module?: string) {
    if (module) {
      return this.permissionsService.findByModule(module);
    }
    return this.permissionsService.findAll();
  }

  @Get('modules')
  @ApiOperation({ summary: 'Get all permission modules' })
  async getModules() {
    return this.permissionsService.getModules();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get permission by ID' })
  @ApiResponse({ status: 404, description: 'Permission not found' })
  async findById(@Param('id') id: string) {
    return this.permissionsService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new permission' })
  @ApiResponse({ status: 409, description: 'Permission name already exists' })
  async create(
    @Body() data: { name: string; description?: string; module: string; action: string },
  ) {
    return this.permissionsService.create(data);
  }

  @Post('bulk')
  @ApiOperation({ summary: 'Create multiple permissions' })
  async createBulk(
    @Body()
    permissions: Array<{
      name: string;
      description?: string;
      module: string;
      action: string;
    }>,
  ) {
    return this.permissionsService.createBulk(permissions);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete permission' })
  async delete(@Param('id') id: string) {
    return this.permissionsService.delete(id);
  }
}
