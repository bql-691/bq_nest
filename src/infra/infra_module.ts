import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { ConfigService } from '@nestjs/config';
import KeyvRedis from '@keyv/redis';
import { ICache } from '../shared/ports/i_cache.js';
import { IEventBus } from '../shared/ports/i_event_bus.js';
import { PrismaModule } from './prisma/prisma_module.js';
import { CacheService } from './cache/cache_service.js';
import { InProcessEventBus } from './events/in_process_event_bus.js';

@Module({
  imports: [
    PrismaModule,
    CacheModule.registerAsync({
      isGlobal: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const redisUrl = config.get<string>('REDIS_URL');
        return {
          namespace: 'bq_nest',
          ttl: Number(config.get<string>('CACHE_TTL_MS') ?? 60_000),
          ...(redisUrl ? { stores: new KeyvRedis(redisUrl) } : {}),
        };
      },
    }),
  ],
  providers: [
    { provide: IEventBus, useClass: InProcessEventBus },
    { provide: ICache, useClass: CacheService },
  ],
  exports: [PrismaModule, IEventBus, ICache],
})
export class InfraModule {}
