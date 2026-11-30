import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { ClsModule } from 'nestjs-cls';
import { AuthGuard } from './auth/auth_guard.js';
import { HealthModule } from './health/health_module.js';
import { I18nModule } from './i18n/i18n_module.js';
import { RequestContextModule } from './context/request_context_module.js';
import { resolveLanguage } from './i18n/i18n.js';
import { InfraModule } from '../infra/infra_module.js';
import { envSchema } from './config/env.js';
import { ProjectModule } from '../features/project/project_module.js';
import { SecurityModule } from '../features/security/security_module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: (config) => envSchema.parse(config) }),
    RequestContextModule,
    ClsModule.forRoot({
      global: true,
      middleware: {
        mount: true,
        generateId: true,
        setup: (cls, req, res) => {
          const language = resolveLanguage(req.headers['accept-language']);
          cls.set('language', language);
          cls.set('startedAt', Date.now());
          res.setHeader('X-Request-Id', cls.getId());
        },
      },
    }),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    HealthModule,
    InfraModule,
    I18nModule,
    SecurityModule,
    ProjectModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
