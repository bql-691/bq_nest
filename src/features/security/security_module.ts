import './i18n/index.js';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import type { Algorithm, SignOptions } from 'jsonwebtoken';
import { PRINCIPAL_READER } from '../../app/auth/i_principal_reader.js';
import { PlatformModule } from '../../app/platform/platform_module.js';
import { PrismaModule } from '../../app/prisma/prisma_module.js';
import { SecurityApplication } from './application/security_application.js';
import { PasswordHasher } from './domain/i_infra/ports/password_hasher.js';
import { TokenIssuer } from './domain/i_infra/ports/token_issuer.js';
import { IRefreshTokenRepository } from './domain/i_infra/repositories/i_refresh_token_repository.js';
import { IUserRepository } from './domain/i_infra/repositories/i_user_repository.js';
import { JwtPrincipalReader } from './infra/auth/jwt_principal_reader.js';
import { JwtTokenIssuer } from './infra/auth/jwt_token_issuer.js';
import { Argon2PasswordHasher } from './infra/crypto/argon2_password_hasher.js';
import { PrismaRefreshTokenRepository } from './infra/persistence/prisma_refresh_token_repository.js';
import { PrismaUserRepository } from './infra/persistence/prisma_user_repository.js';
import { AuthController } from './presentation/auth_controller.js';

@Module({
  imports: [
    PrismaModule,
    PlatformModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: (config.get<string>('JWT_ACCESS_EXPIRES_IN') ??
            config.get<string>('JWT_EXPIRES_IN') ??
            '15m') as NonNullable<SignOptions['expiresIn']>,
          issuer: config.get<string>('JWT_ISSUER') ?? 'bq_nest',
          audience: config.get<string>('JWT_AUDIENCE') ?? 'bq_nest',
          algorithm: (config.get<string>('JWT_ALGORITHM') ?? 'HS256') as Algorithm,
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    SecurityApplication,
    { provide: IUserRepository, useClass: PrismaUserRepository },
    { provide: IRefreshTokenRepository, useClass: PrismaRefreshTokenRepository },
    { provide: PasswordHasher, useClass: Argon2PasswordHasher },
    { provide: TokenIssuer, useClass: JwtTokenIssuer },
    { provide: PRINCIPAL_READER, useClass: JwtPrincipalReader },
  ],
  exports: [PRINCIPAL_READER],
})
export class SecurityModule {}
