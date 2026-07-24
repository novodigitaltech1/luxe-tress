import { Module } from '@nestjs/common';
import { UploadController } from './upload.controller';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../../database/prisma.module';

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [UploadController],
})
export class UploadModule {}
