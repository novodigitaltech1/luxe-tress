import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { BullModule } from '@nestjs/bull';
import { ScheduleModule } from '@nestjs/schedule';
import {
  appConfig,
  databaseConfig,
  redisConfig,
  jwtConfig,
  s3Config,
  smtpConfig,
  throttleConfig,
} from './config/app.config';
import { PrismaModule } from './database/prisma.module';
import { RedisModule } from './database/redis.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { RolesModule } from './modules/roles/roles.module';
import { PermissionsModule } from './modules/permissions/permissions.module';
import { ProductsModule } from './modules/products/products.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { BrandsModule } from './modules/brands/brands.module';
import { OrdersModule } from './modules/orders/orders.module';
import { CustomersModule } from './modules/customers/customers.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { MediaModule } from './modules/media/media.module';
import { CouponsModule } from './modules/coupons/coupons.module';
import { GiftCardsModule } from './modules/gift-cards/gift-cards.module';
import { FlashSalesModule } from './modules/flash-sales/flash-sales.module';
import { BlogsModule } from './modules/blogs/blogs.module';
import { SettingsModule } from './modules/settings/settings.module';
import { ShippingModule } from './modules/shipping/shipping.module';
import { TaxesModule } from './modules/taxes/taxes.module';
import { PaymentModule } from './modules/payment/payment.module';
import { EmailModule } from './modules/email/email.module';
import { SearchModule } from './modules/search/search.module';
import { CmsModule } from './modules/cms/cms.module';
import { NewsletterModule } from './modules/newsletter/newsletter.module';
import { AttributesModule } from './modules/attributes/attributes.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { ReportsModule } from './modules/reports/reports.module';
import { BackupModule } from './modules/backup/backup.module';
import { AuditLogModule } from './modules/audit-log/audit-log.module';
import { HealthModule } from './modules/health/health.module';
import { ReferralModule } from './modules/referral/referral.module';
import { AffiliateModule } from './modules/affiliate/affiliate.module';
import { StoreLocatorModule } from './modules/store-locator/store-locator.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { UploadModule } from './modules/upload/upload.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, redisConfig, jwtConfig, s3Config, smtpConfig, throttleConfig],
      envFilePath: '.env',
    }),
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        {
          ttl: config.get<number>('throttle.ttl'),
          limit: config.get<number>('throttle.limit'),
        },
      ],
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        redis: {
          host: config.get<string>('redis.host'),
          port: config.get<number>('redis.port'),
          password: config.get<string>('redis.password'),
        },
      }),
    }),
    ScheduleModule.forRoot(),
    PrismaModule,
    RedisModule,
    AuthModule,
    UsersModule,
    RolesModule,
    PermissionsModule,
    ProductsModule,
    CategoriesModule,
    BrandsModule,
    OrdersModule,
    CustomersModule,
    ReviewsModule,
    MediaModule,
    CouponsModule,
    GiftCardsModule,
    FlashSalesModule,
    BlogsModule,
    SettingsModule,
    ShippingModule,
    TaxesModule,
    PaymentModule,
    EmailModule,
    SearchModule,
    CmsModule,
    NewsletterModule,
    AttributesModule,
    InventoryModule,
    AnalyticsModule,
    ReportsModule,
    BackupModule,
    AuditLogModule,
    HealthModule,
    ReferralModule,
    AffiliateModule,
    StoreLocatorModule,
    NotificationsModule,
    UploadModule,
  ],
})
export class AppModule {}
