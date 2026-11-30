import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Algorithm, SignOptions } from 'jsonwebtoken';
import { DomainError } from '../../../../shared/domain/domain_error.js';
import { DomainErrorEnum } from '../../../../shared/domain/domain_error_enum.js';
import { User } from '../../domain/entities/user.js';
import { TokenIssuer } from '../../domain/i_infra/ports/token_issuer.js';
import type { IssuedTokens } from '../../domain/i_infra/ports/issued_tokens.type.js';
import type { RefreshTokenPayload } from '../../domain/i_infra/ports/refresh_token_payload.type.js';

@Injectable()
export class JwtTokenIssuer extends TokenIssuer {
  private readonly refreshSecret: string;
  private readonly refreshTtl: NonNullable<SignOptions['expiresIn']>;
  private readonly refreshTtlMs: number;
  private readonly issuer: string;
  private readonly audience: string;
  private readonly algorithm: Algorithm;

  constructor(
    private jwtService: JwtService,
    config: ConfigService,
  ) {
    super();
    this.refreshSecret = config.getOrThrow<string>('JWT_REFRESH_SECRET');
    this.refreshTtl = (config.get<string>('JWT_REFRESH_EXPIRES_IN') ?? '7d') as NonNullable<
      SignOptions['expiresIn']
    >;
    this.refreshTtlMs = durationToMs(String(this.refreshTtl));
    this.issuer = config.get<string>('JWT_ISSUER') ?? 'bq_nest';
    this.audience = config.get<string>('JWT_AUDIENCE') ?? 'bq_nest';
    this.algorithm = (config.get<string>('JWT_ALGORITHM') ?? 'HS256') as Algorithm;
  }

  async issue(user: User): Promise<IssuedTokens> {
    const refreshTokenId = randomUUID();
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      username: user.usernameValue.value,
      roles: user.rolesValue.values,
      typ: 'access',
    });
    const refreshToken = await this.jwtService.signAsync(
      { sub: user.id, typ: 'refresh' },
      {
        secret: this.refreshSecret,
        expiresIn: this.refreshTtl,
        issuer: this.issuer,
        audience: this.audience,
        algorithm: this.algorithm,
        jwtid: refreshTokenId,
      },
    );

    return {
      accessToken,
      refreshToken,
      refreshTokenId,
      refreshExpiresAt: new Date(Date.now() + this.refreshTtlMs),
    };
  }

  async verifyRefresh(token: string): Promise<RefreshTokenPayload> {
    try {
      const payload = await this.jwtService.verifyAsync<{
        sub?: string;
        jti?: string;
        typ?: string;
      }>(token, {
        secret: this.refreshSecret,
        issuer: this.issuer,
        audience: this.audience,
        algorithms: [this.algorithm],
      });
      if (payload.typ !== 'refresh' || !payload.sub || !payload.jti) {
        throw new Error('invalid refresh token payload');
      }
      return { userId: payload.sub, tokenId: payload.jti };
    } catch {
      throw new DomainError(DomainErrorEnum.Unauthenticated, 'security.err_session_expired');
    }
  }
}

function durationToMs(value: string): number {
  if (/^\d+$/.test(value)) return Number(value) * 1000;
  const match = /^(\d+)([smhd])$/.exec(value);
  if (!match) throw new Error(`JWT_REFRESH_EXPIRES_IN 格式无效: ${value}`);
  const amount = Number(match[1]);
  const unit = match[2];
  const multiplier =
    unit === 's' ? 1000 : unit === 'm' ? 60_000 : unit === 'h' ? 3_600_000 : 86_400_000;
  return amount * multiplier;
}
