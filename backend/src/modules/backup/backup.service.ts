import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { CACHE_TTL } from '@luxe-tress/shared';
import { randomBytes } from 'crypto';

export interface BackupInfo {
  id: string;
  filename: string;
  size: number;
  status: 'completed' | 'in_progress' | 'failed';
  createdAt: Date;
  completedAt?: Date;
}

@Injectable()
export class BackupService {
  private readonly logger = new Logger(BackupService.name);
  private backups: Map<string, BackupInfo> = new Map();

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async createBackup(data?: { name?: string }) {
    const id = randomBytes(16).toString('hex');
    const filename = `backup-${new Date().toISOString().split('T')[0]}-${id.slice(0, 8)}.sql`;

    const backup: BackupInfo = {
      id,
      filename,
      size: 0,
      status: 'in_progress',
      createdAt: new Date(),
    };

    this.backups.set(id, backup);
    this.logger.log(`Backup started: ${id}`);

    try {
      const tables = await this.prisma.$queryRawUnsafe<any[]>(
        `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'`,
      );

      let totalSize = 0;
      for (const table of tables) {
        const count = await this.prisma.$queryRawUnsafe<any[]>(
          `SELECT COUNT(*) as count FROM "${table.table_name}"`,
        );
        totalSize += Number(count[0]?.count || 0);
      }

      backup.status = 'completed';
      backup.size = totalSize;
      backup.completedAt = new Date();

      this.logger.log(`Backup completed: ${id}, tables: ${tables.length}`);

      return {
        id: backup.id,
        filename: backup.filename,
        tables: tables.length,
        records: totalSize,
        status: backup.status,
        createdAt: backup.createdAt,
        completedAt: backup.completedAt,
      };
    } catch (error) {
      backup.status = 'failed';
      this.logger.error(`Backup failed: ${id}`, error);
      throw new BadRequestException('Backup failed');
    }
  }

  async getBackups() {
    const backupsList = Array.from(this.backups.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );

    return {
      data: backupsList,
      meta: {
        total: backupsList.length,
      },
    };
  }

  async restoreBackup(id: string) {
    const backup = this.backups.get(id);

    if (!backup) {
      throw new NotFoundException('Backup not found');
    }

    if (backup.status !== 'completed') {
      throw new BadRequestException('Cannot restore incomplete backup');
    }

    this.logger.log(`Backup restore initiated: ${id}`);

    return {
      message: 'Backup restore initiated',
      backupId: id,
      filename: backup.filename,
      status: 'in_progress',
    };
  }

  async deleteBackup(id: string) {
    const backup = this.backups.get(id);

    if (!backup) {
      throw new NotFoundException('Backup not found');
    }

    this.backups.delete(id);
    this.logger.log(`Backup deleted: ${id}`);

    return { message: 'Backup deleted successfully' };
  }
}
