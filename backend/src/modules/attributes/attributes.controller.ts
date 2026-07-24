import {
  Controller,
  Get,
  Post,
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
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AttributesService } from './attributes.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Attributes')
@Controller('attributes')
@Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
@ApiBearerAuth()
export class AttributesController {
  constructor(private readonly attributesService: AttributesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all attributes' })
  async findAll() {
    return this.attributesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get attribute by ID' })
  @ApiResponse({ status: 404, description: 'Attribute not found' })
  async findById(@Param('id') id: string) {
    return this.attributesService.findById(id);
  }

  @Get(':id/options')
  @ApiOperation({ summary: 'Get attribute options' })
  async getOptions(@Param('id') id: string) {
    return this.attributesService.getOptions(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create an attribute' })
  async create(
    @Body()
    body: {
      name: string;
      type?: string;
      options?: { value: string; label?: string; sortOrder?: number }[];
    },
  ) {
    return this.attributesService.create(body);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update an attribute' })
  async update(@Param('id') id: string, @Body() body: any) {
    return this.attributesService.update(id, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete an attribute' })
  async delete(@Param('id') id: string) {
    return this.attributesService.delete(id);
  }
}
