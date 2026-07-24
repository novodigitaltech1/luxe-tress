import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    this.client = new Redis({
      host: this.configService.get<string>('redis.host'),
      port: this.configService.get<number>('redis.port'),
      password: this.configService.get<string>('redis.password') || undefined,
      db: this.configService.get<number>('redis.db') || 0,
      connectTimeout: 2000,
      commandTimeout: 1500,
      maxRetriesPerRequest: 20,
      retryStrategy: (times: number) => {
        if (times > 50) {
          this.logger.error('Redis: Max reconnection attempts reached');
          return null;
        }
        const delay = Math.min(times * 300, 5000);
        this.logger.warn(`Redis: Reconnecting in ${delay}ms (attempt ${times})`);
        return delay;
      },
      enableReadyCheck: true,
      lazyConnect: false,
    });

    this.client.on('connect', () => {
      this.logger.log('Redis connected successfully');
    });

    this.client.on('ready', () => {
      this.logger.log('Redis ready');
    });

    this.client.on('error', (error) => {
      this.logger.error('Redis connection error', error.message);
    });

    this.client.on('close', () => {
      this.logger.warn('Redis connection closed, will retry...');
    });

    this.client.on('reconnecting', (delay: number) => {
      this.logger.log(`Redis reconnecting in ${delay}ms...`);
    });
  }

  async onModuleDestroy() {
    if (this.client) {
      await this.client.quit();
      this.logger.log('Redis disconnected');
    }
  }

  getClient(): Redis {
    return this.client;
  }

  async get(key: string): Promise<string | null> {
    try { return await this.client.get(key); } catch { return null; }
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    try {
      if (ttl) {
        await this.client.setex(key, ttl, value);
      } else {
        await this.client.set(key, value);
      }
    } catch (e) { this.logger.error(`Redis SET failed: ${e.message}`); }
  }

  async del(key: string): Promise<void> {
    try { await this.client.del(key); } catch { /* ignore */ }
  }

  async delPattern(pattern: string): Promise<void> {
    try {
      const keys = await this.client.keys(pattern);
      if (keys.length > 0) {
        await this.client.del(...keys);
      }
    } catch { /* ignore */ }
  }

  async exists(key: string): Promise<boolean> {
    try {
      const result = await this.client.exists(key);
      return result === 1;
    } catch { return false; }
  }

  async incr(key: string): Promise<number> {
    try { return await this.client.incr(key); } catch { return 0; }
  }

  async decr(key: string): Promise<number> {
    try { return await this.client.decr(key); } catch { return 0; }
  }

  async incrby(key: string, value: number): Promise<number> {
    try { return await this.client.incrby(key, value); } catch { return 0; }
  }

  async expire(key: string, ttl: number): Promise<void> {
    try { await this.client.expire(key, ttl); } catch { /* ignore */ }
  }

  async ttl(key: string): Promise<number> {
    try { return await this.client.ttl(key); } catch { return -1; }
  }

  async hset(key: string, field: string, value: string): Promise<void> {
    try { await this.client.hset(key, field, value); } catch { /* ignore */ }
  }

  async hget(key: string, field: string): Promise<string | null> {
    try { return await this.client.hget(key, field); } catch { return null; }
  }

  async hgetall(key: string): Promise<Record<string, string>> {
    try { return await this.client.hgetall(key); } catch { return {}; }
  }

  async hdel(key: string, ...fields: string[]): Promise<void> {
    try { await this.client.hdel(key, ...fields); } catch { /* ignore */ }
  }

  async lpush(key: string, ...values: string[]): Promise<void> {
    try { await this.client.lpush(key, ...values); } catch { /* ignore */ }
  }

  async rpop(key: string): Promise<string | null> {
    try { return await this.client.rpop(key); } catch { return null; }
  }

  async lrange(key: string, start: number, stop: number): Promise<string[]> {
    try { return await this.client.lrange(key, start, stop); } catch { return []; }
  }

  async sadd(key: string, ...members: string[]): Promise<void> {
    try { await this.client.sadd(key, ...members); } catch { /* ignore */ }
  }

  async smembers(key: string): Promise<string[]> {
    try { return await this.client.smembers(key); } catch { return []; }
  }

  async srem(key: string, ...members: string[]): Promise<void> {
    try { await this.client.srem(key, ...members); } catch { /* ignore */ }
  }

  async setWithJson<T>(key: string, value: T, ttl?: number): Promise<void> {
    try { await this.set(key, JSON.stringify(value), ttl); } catch { /* ignore */ }
  }

  async getWithJson<T>(key: string): Promise<T | null> {
    try {
      const json = await this.get(key);
      if (!json) return null;
      return JSON.parse(json) as T;
    } catch { return null; }
  }

  async flushdb(): Promise<void> {
    try { await this.client.flushdb(); } catch { /* ignore */ }
  }
}
