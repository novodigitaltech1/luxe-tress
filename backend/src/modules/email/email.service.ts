import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService implements OnModuleInit {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private readonly config: ConfigService) {}

  onModuleInit() {
    const host = this.config.get('smtp.host', 'smtp.gmail.com');
    const port = this.config.get('smtp.port', 587);
    const user = this.config.get('smtp.user');
    const password = this.config.get('smtp.password');

    if (!user || !password) {
      this.logger.warn('SMTP credentials not configured. Emails will be logged only.');
    }

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: user && password ? { user, password } : undefined,
    });
  }

  private getFrom(): string {
    return this.config.get('smtp.from', 'Luxe Tress <noreply@luxetress.com>');
  }

  async send(data: {
    to: string;
    subject: string;
    html?: string;
    text?: string;
  }) {
    this.logger.log(`Sending email to: ${data.to}, subject: ${data.subject}`);

    const user = this.config.get('smtp.user');
    if (!user) {
      this.logger.log(`[STUB] Email to ${data.to}: ${data.subject}`);
      return { id: 'stub', message: 'Email logged (SMTP not configured)', to: data.to, subject: data.subject };
    }

    const result = await this.transporter.sendMail({
      from: this.getFrom(),
      to: data.to,
      subject: data.subject,
      html: data.html,
      text: data.text,
    });

    this.logger.log(`Email sent: ${result.messageId}`);
    return { id: result.messageId, message: 'Email sent successfully', to: data.to, subject: data.subject };
  }

  async sendOrderConfirmation(order: {
    orderNumber: string;
    email: string;
    firstName: string;
    items: { name: string; quantity: number; price: number }[];
    total: number;
  }) {
    const itemsHtml = order.items
      .map((i) => `<tr><td style="padding:8px;border-bottom:1px solid #eee">${i.name}</td><td style="padding:8px;border-bottom:1px solid #eee;text-align:center">${i.quantity}</td><td style="padding:8px;border-bottom:1px solid #eee;text-align:right">$${i.price.toFixed(2)}</td></tr>`)
      .join('');

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
        <div style="background:#1a1a2e;padding:20px;text-align:center">
          <h1 style="color:#d4af37;margin:0">LUXE TRESS</h1>
        </div>
        <div style="padding:30px;background:#fff">
          <h2 style="color:#1a1a2e">Order Confirmed!</h2>
          <p>Hi ${order.firstName},</p>
          <p>Thank you for your order <strong>${order.orderNumber}</strong>.</p>
          <table style="width:100%;border-collapse:collapse;margin:20px 0">
            <thead><tr style="background:#f8f9fa"><th style="padding:8px;text-align:left">Item</th><th style="padding:8px;text-align:center">Qty</th><th style="padding:8px;text-align:right">Price</th></tr></thead>
            <tbody>${itemsHtml}</tbody>
          </table>
          <div style="text-align:right;font-size:18px;font-weight:bold;padding:10px 0;border-top:2px solid #1a1a2e">
            Total: $${order.total.toFixed(2)}
          </div>
          <p style="color:#666;margin-top:20px">We'll notify you when your order ships.</p>
        </div>
        <div style="background:#f8f9fa;padding:20px;text-align:center;color:#666;font-size:12px">
          Luxe Tress &copy; ${new Date().getFullYear()}
        </div>
      </div>`;

    return this.send({
      to: order.email,
      subject: `Order Confirmed - ${order.orderNumber}`,
      html,
    });
  }

  async sendOrderShipped(order: {
    orderNumber: string;
    email: string;
    firstName: string;
    trackingNumber?: string;
    shippingCarrier?: string;
  }) {
    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
        <div style="background:#1a1a2e;padding:20px;text-align:center">
          <h1 style="color:#d4af37;margin:0">LUXE TRESS</h1>
        </div>
        <div style="padding:30px;background:#fff">
          <h2 style="color:#1a1a2e">Your Order Has Shipped!</h2>
          <p>Hi ${order.firstName},</p>
          <p>Your order <strong>${order.orderNumber}</strong> has been shipped.</p>
          ${order.trackingNumber ? `<p><strong>Tracking:</strong> ${order.trackingNumber}</p>` : ''}
          ${order.shippingCarrier ? `<p><strong>Carrier:</strong> ${order.shippingCarrier}</p>` : ''}
        </div>
        <div style="background:#f8f9fa;padding:20px;text-align:center;color:#666;font-size:12px">
          Luxe Tress &copy; ${new Date().getFullYear()}
        </div>
      </div>`;

    return this.send({
      to: order.email,
      subject: `Order Shipped - ${order.orderNumber}`,
      html,
    });
  }

  async sendOrderDelivered(order: {
    orderNumber: string;
    email: string;
    firstName: string;
  }) {
    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
        <div style="background:#1a1a2e;padding:20px;text-align:center">
          <h1 style="color:#d4af37;margin:0">LUXE TRESS</h1>
        </div>
        <div style="padding:30px;background:#fff">
          <h2 style="color:#1a1a2e">Order Delivered!</h2>
          <p>Hi ${order.firstName},</p>
          <p>Your order <strong>${order.orderNumber}</strong> has been delivered.</p>
          <p>We hope you love your purchase! If you have a moment, please leave a review.</p>
        </div>
        <div style="background:#f8f9fa;padding:20px;text-align:center;color:#666;font-size:12px">
          Luxe Tress &copy; ${new Date().getFullYear()}
        </div>
      </div>`;

    return this.send({
      to: order.email,
      subject: `Order Delivered - ${order.orderNumber}`,
      html,
    });
  }

  async sendBulk(data: {
    recipients: string[];
    subject: string;
    html?: string;
    text?: string;
  }) {
    let sent = 0;
    for (const to of data.recipients) {
      try {
        await this.send({ to, subject: data.subject, html: data.html, text: data.text });
        sent++;
      } catch (err) {
        this.logger.error(`Failed to send email to ${to}: ${err.message}`);
      }
    }
    return { message: `Email sent to ${sent}/${data.recipients.length} recipients`, count: sent };
  }

  async getTemplates() { return []; }
  async createTemplate(data: any) { return { id: 'stub', ...data }; }
  async updateTemplate(id: string, data: any) { return { id, ...data }; }
  async deleteTemplate(id: string) { return { message: 'Template deleted successfully' }; }

  async getLogs(params?: { page?: number; limit?: number }) {
    const { page = 1, limit = 20 } = params || {};
    return { data: [], meta: { total: 0, page, limit, totalPages: 0 } };
  }
}
