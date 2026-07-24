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
import { TaxesService } from './taxes.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { UserRole, Prisma } from '@prisma/client';

@ApiTags('Taxes')
@Controller('taxes')
export class TaxesController {
  constructor(private readonly taxesService: TaxesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all tax rates' })
  async findAll() {
    return this.taxesService.findAll();
  }

  @Get('calculate')
  @ApiOperation({ summary: 'Calculate tax for an amount in a state' })
  async calculateTax(@Param('state') state: string, @Param('amount') amount: number) {
    return this.taxesService.calculateTax(state, amount);
  }

  @Get(':id')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get tax rate by ID' })
  @ApiResponse({ status: 404, description: 'Tax rate not found' })
  async findById(@Param('id') id: string) {
    return this.taxesService.findById(id);
  }

  @Post()
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a tax rate' })
  async create(@Body() data: Prisma.TaxRateCreateInput) {
    return this.taxesService.create(data);
  }

  @Put(':id')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update tax rate' })
  async update(@Param('id') id: string, @Body() data: Prisma.TaxRateUpdateInput) {
    return this.taxesService.update(id, data);
  }

  @Delete(':id')
  @Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete tax rate' })
  async delete(@Param('id') id: string) {
    return this.taxesService.delete(id);
  }
}
