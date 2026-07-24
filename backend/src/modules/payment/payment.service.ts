import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { CACHE_TTL } from '@luxe-tress/shared';
import { Prisma, PaymentStatus } from '@prisma/client';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async getSettings() {
    const cacheKey = 'payment:settings';
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const settings = await this.prisma.setting.findMany({
      where: {
        key: {
          in: [
            'payment_stripe_enabled',
            'payment_stripe_public_key',
            'payment_stripe_secret_key',
            'payment_paypal_enabled',
            'payment_paypal_client_id',
            'payment_paypal_client_secret',
            'payment_cod_enabled',
            'payment_bank_transfer_enabled',
          ],
        },
      },
    });

    const settingsMap = settings.reduce(
      (acc, setting) => ({
        ...acc,
        [setting.key]: setting.value,
      }),
      {} as Record<string, string>,
    );

    await this.redis.set(cacheKey, JSON.stringify(settingsMap), CACHE_TTL.MEDIUM);
    return settingsMap;
  }

  async updateSettings(data: Record<string, string>) {
    const updates = Object.entries(data).map(([key, value]) =>
      this.prisma.setting.upsert({
        where: { key },
        update: { value },
        create: { key, value, group: 'payment' },
      }),
    );

    await this.prisma.$transaction(updates);
    await this.redis.del('payment:settings');

    this.logger.log('Payment settings updated');

    return { message: 'Payment settings updated successfully' };
  }

  async processWebhook(provider: string, payload: any) {
    this.logger.log(`Processing ${provider} webhook`);

    switch (provider) {
      case 'stripe':
        return this.handleStripeWebhook(payload);
      case 'paypal':
        return this.handlePaypalWebhook(payload);
      default:
        throw new BadRequestException(`Unknown payment provider: ${provider}`);
    }
  }

  private async handleStripeWebhook(payload: any) {
    const eventType = payload.type;

    switch (eventType) {
      case 'payment_intent.succeeded': {
        const paymentIntent = payload.data.object;
        await this.prisma.payment.updateMany({
          where: { transactionId: paymentIntent.id },
          data: { status: PaymentStatus.COMPLETED },
        });

        if (paymentIntent.metadata?.orderId) {
          await this.prisma.order.update({
            where: { id: paymentIntent.metadata.orderId },
            data: { paymentStatus: PaymentStatus.COMPLETED },
          });
        }

        return { received: true };
      }

      case 'payment_intent.payment_failed': {
        const failedIntent = payload.data.object;
        await this.prisma.payment.updateMany({
          where: { transactionId: failedIntent.id },
          data: { status: PaymentStatus.FAILED },
        });

        return { received: true };
      }

      case 'charge.refunded': {
        const charge = payload.data.object;
        await this.prisma.payment.updateMany({
          where: { transactionId: charge.payment_intent },
          data: { status: PaymentStatus.REFUNDED },
        });

        return { received: true };
      }

      default:
        return { received: true, message: `Unhandled event type: ${eventType}` };
    }
  }

  private async handlePaypalWebhook(payload: any) {
    const eventType = payload.event_type;

    switch (eventType) {
      case 'PAYMENT.CAPTURE.COMPLETED': {
        const capture = payload.resource;
        await this.prisma.payment.updateMany({
          where: { transactionId: capture.id },
          data: { status: PaymentStatus.COMPLETED },
        });

        if (capture.custom_id) {
          await this.prisma.order.update({
            where: { id: capture.custom_id },
            data: { paymentStatus: PaymentStatus.COMPLETED },
          });
        }

        return { received: true };
      }

      case 'PAYMENT.CAPTURE.DENIED':
      case 'PAYMENT.CAPTURE.DECLINED': {
        const deniedCapture = payload.resource;
        await this.prisma.payment.updateMany({
          where: { transactionId: deniedCapture.id },
          data: { status: PaymentStatus.FAILED },
        });

        return { received: true };
      }

      default:
        return { received: true, message: `Unhandled event type: ${eventType}` };
    }
  }
}
