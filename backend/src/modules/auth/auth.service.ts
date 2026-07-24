import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../database/redis.service';
import { hashPassword, comparePasswords, generateToken } from '../../common/utils';
import { CreateUserDto, LoginDto } from '@luxe-tress/shared';
import { JwtPayload, TokenResponse } from '../../common/interfaces';
import { UserRole } from '@prisma/client';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly redis: RedisService,
  ) {}

  async register(dto: CreateUserDto): Promise<TokenResponse> {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await hashPassword(dto.password);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        password: hashedPassword,
        firstName: dto.firstName,
        lastName: dto.lastName,
        phone: dto.phone,
        role: dto.role || UserRole.CUSTOMER,
      },
    });

    this.logger.log(`New user registered: ${user.email}`);

    return this.generateTokens(user.id, user.email, user.role);
  }

  async login(dto: LoginDto): Promise<TokenResponse> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new UnauthorizedException('Account is temporarily locked. Please try again later');
    }

    const isPasswordValid = await comparePasswords(dto.password, user.password);

    if (!isPasswordValid) {
      await this.handleFailedLogin(user.id, user.loginAttempts);
      throw new UnauthorizedException('Invalid email or password');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date(),
        loginAttempts: 0,
        lockedUntil: null,
      },
    });

    this.logger.log(`User logged in: ${user.email}`);

    return this.generateTokens(user.id, user.email, user.role);
  }

  async logout(userId: string, refreshToken?: string): Promise<void> {
    if (refreshToken) {
      await this.redis.del(`refresh_token:${refreshToken}`);
    }

    await this.redis.delPattern(`user_sessions:${userId}:*`);
    this.logger.log(`User logged out: ${userId}`);
  }

  async refreshTokens(refreshToken: string): Promise<TokenResponse> {
    let tokenData: string | null = null;
    try {
      tokenData = await this.redis.get(`refresh_token:${refreshToken}`);
    } catch {
      // Redis down — try JWT validation as fallback
    }

    let payload: JwtPayload;

    if (tokenData) {
      payload = JSON.parse(tokenData) as JwtPayload;
    } else {
      // Fallback: validate the JWT directly when Redis is unavailable
      try {
        payload = await this.jwtService.verifyAsync(refreshToken, {
          secret: this.configService.get<string>('jwt.refreshSecret'),
        });
      } catch {
        throw new UnauthorizedException('Invalid refresh token');
      }
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }

    try { await this.redis.del(`refresh_token:${refreshToken}`); } catch {}

    return this.generateTokens(user.id, user.email, user.role);
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const isPasswordValid = await comparePasswords(currentPassword, user.password);

    if (!isPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    const hashedPassword = await hashPassword(newPassword);

    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    await this.redis.delPattern(`refresh_token:*:${userId}`);

    this.logger.log(`Password changed for user: ${userId}`);
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      return { message: 'If the email exists, a reset link has been sent' };
    }

    const resetToken = generateToken();
    await this.redis.set(`password_reset:${resetToken}`, user.id, 3600);

    this.logger.log(`Password reset requested for: ${user.email}`);

    return { message: 'If the email exists, a reset link has been sent' };
  }

  async resetPassword(
    token: string,
    newPassword: string,
  ): Promise<void> {
    const userId = await this.redis.get(`password_reset:${token}`);

    if (!userId) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const hashedPassword = await hashPassword(newPassword);

    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    await this.redis.del(`password_reset:${token}`);
    await this.redis.delPattern(`refresh_token:*:${userId}`);

    this.logger.log(`Password reset completed for user: ${userId}`);
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        avatar: true,
        role: true,
        isActive: true,
        isEmailVerified: true,
        twoFactorEnabled: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }

  async verifyToken(token: string): Promise<JwtPayload> {
    try {
      return await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>('jwt.secret'),
      });
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }

  private async generateTokens(
    userId: string,
    email: string,
    role: UserRole,
  ): Promise<TokenResponse> {
    const payload: JwtPayload = { sub: userId, email, role };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
        expiresIn: this.configService.get<string>('jwt.refreshExpiresIn'),
      }),
    ]);

    const refreshTokenExpiry = 7 * 24 * 60 * 60;

    // Store in Redis but don't block login if Redis is down
    Promise.allSettled([
      this.redis.set(
        `refresh_token:${refreshToken}`,
        JSON.stringify(payload),
        refreshTokenExpiry,
      ),
      this.redis.setWithJson(`user_sessions:${userId}:${refreshToken}`, {
        userAgent: 'system',
        createdAt: new Date().toISOString(),
      }, refreshTokenExpiry),
    ]).catch(() => {});

    return {
      accessToken,
      refreshToken,
      expiresIn: 900,
    };
  }

  private async handleFailedLogin(userId: string, attempts: number): Promise<void> {
    const newAttempts = attempts + 1;
    const maxAttempts = 5;

    if (newAttempts >= maxAttempts) {
      const lockDuration = 30 * 60 * 1000;
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          loginAttempts: newAttempts,
          lockedUntil: new Date(Date.now() + lockDuration),
        },
      });
      this.logger.warn(`User account locked: ${userId}`);
    } else {
      await this.prisma.user.update({
        where: { id: userId },
        data: { loginAttempts: newAttempts },
      });
    }
  }
}
