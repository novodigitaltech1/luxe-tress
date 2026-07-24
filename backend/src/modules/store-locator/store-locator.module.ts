import { Module } from '@nestjs/common';
import { StoreLocatorService } from './store-locator.service';
import { StoreLocatorController } from './store-locator.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [StoreLocatorController],
  providers: [StoreLocatorService],
  exports: [StoreLocatorService],
})
export class StoreLocatorModule {}
