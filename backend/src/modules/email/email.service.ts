import {
  Injectable,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { CACHE_TTL } from '@luxe-tress/shared';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async send(data: {
    to: string;
    subject: string;
    template?: string;
    html?: string;
    text?: string;
    data?: Record<string, any>;
  }) {
    this.logger.log(`Sending email to: ${data.to}, subject: ${data.subject}`);
    return {
      id: 'stub',
      message: 'Email sent successfully',
      to: data.to,
      subject: data.subject,
    };
  }

  async sendBulk(data: {
    recipients: string[];
    subject: string;
    template?: string;
    html?: string;
    text?: string;
    data?: Record<string, any>;
  }) {
    this.logger.log(
      `Sending bulk email to ${data.recipients.length} recipients, subject: ${data.subject}`,
    );
    return {
      message: `Email sent to ${data.recipients.length} recipients`,
      count: data.recipients.length,
    };
  }

  async getTemplates() {
    return [];
  }

  async createTemplate(data: any) {
    return { id: 'stub', ...data };
  }

  async updateTemplate(id: string, data: any) {
    return { id, ...data };
  }

  async deleteTemplate(id: string) {
    return { message: 'Template deleted successfully' };
  }

  async getLogs(params?: { page?: number; limit?: number }) {
    const { page = 1, limit = 20 } = params || {};
    return {
      data: [],
      meta: {
        total: 0,
        page,
        limit,
        totalPages: 0,
      },
    };
  }
}
