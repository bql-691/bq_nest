import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthGuard } from './app/auth/auth_guard.js';
import { AllExceptionsFilter } from './app/http/all_exceptions_filter.js';
import { HealthModule } from './app/health/health_module.js';
import { I18nModule } from './app/i18n/i18n_module.js';
import { PrismaModule } from './app/prisma/prisma_module.js';
import { envSchema } from './app/config/env.js';
import { AppController } from './app_controller.js';
import { ProjectModule } from './features/project/project_module.js';
import { SecurityModule } from './features/security/security_module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: (config) => envSchema.parse(config) }),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    HealthModule,
    PrismaModule,
    I18nModule,
    SecurityModule,
    ProjectModule,
  ],
  controllers: [AppController],
  providers: [
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule {}
