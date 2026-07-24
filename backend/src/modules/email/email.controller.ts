import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { EmailService } from './email.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { UserRole, Prisma } from '@prisma/client';

@ApiTags('Email')
@Controller('email')
@Auth(UserRole.ADMIN, UserRole.SUPER_ADMIN)
@ApiBearerAuth()
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Post('send')
  @ApiOperation({ summary: 'Send an email' })
  async send(
    @Body()
    body: {
      to: string;
      subject: string;
      template?: string;
      html?: string;
      text?: string;
      data?: Record<string, any>;
    },
  ) {
    return this.emailService.send(body);
  }

  @Post('send-bulk')
  @ApiOperation({ summary: 'Send bulk emails' })
  async sendBulk(
    @Body()
    body: {
      recipients: string[];
      subject: string;
      template?: string;
      html?: string;
      text?: string;
      data?: Record<string, any>;
    },
  ) {
    return this.emailService.sendBulk(body);
  }

  @Get('templates')
  @ApiOperation({ summary: 'Get all email templates' })
  async getTemplates() {
    return this.emailService.getTemplates();
  }

  @Post('templates')
  @ApiOperation({ summary: 'Create an email template' })
  async createTemplate(@Body() data: Prisma.EmailTemplateCreateInput) {
    return this.emailService.createTemplate(data);
  }

  @Put('templates/:id')
  @ApiOperation({ summary: 'Update an email template' })
  async updateTemplate(
    @Param('id') id: string,
    @Body() data: Prisma.EmailTemplateUpdateInput,
  ) {
    return this.emailService.updateTemplate(id, data);
  }

  @Delete('templates/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete an email template' })
  async deleteTemplate(@Param('id') id: string) {
    return this.emailService.deleteTemplate(id);
  }

  @Get('logs')
  @ApiOperation({ summary: 'Get email logs' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getLogs(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.emailService.getLogs({ page, limit });
  }
}
