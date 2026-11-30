import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Algorithm } from 'jsonwebtoken';
import type { Request } from 'express';
import { IPrincipalReader } from '../../../../app/auth/i_principal_reader.js';
import { Actor } from '../../../../shared/contracts/actor.js';
import { BusinessError } from '../../../../shared/domain/business_error.js';
import { BusinessErrorEnum } from '../../../../shared/domain/business_error_enum.js';
import { IUserRepository } from '../../domain/i_infra/repositories/i_user_repository.js';

type AccessTokenPayload = {
  sub?: string;
  typ?: string;
};

@Injectable()
export class JwtPrincipalReader extends IPrincipalReader {
  private readonly issuer: string;
  private readonly audience: string;
  private readonly algorithm: Algorithm;

  constructor(
    private jwtService: JwtService,
    private userRepository: IUserRepository,
    config: ConfigService,
  ) {
    super();
    this.issuer = config.get<string>('JWT_ISSUER') ?? 'bq_nest';
    this.audience = config.get<string>('JWT_AUDIENCE') ?? 'bq_nest';
    this.algorithm = (config.get<string>('JWT_ALGORITHM') ?? 'HS256') as Algorithm;
  }

  async resolve(request: Request): Promise<Actor> {
    const header = request.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      throw new BusinessError(BusinessErrorEnum.SecurityUnauthenticated);
    }

    const token = header.slice('Bearer '.length).trim();
    if (!token) throw new BusinessError(BusinessErrorEnum.SecurityUnauthenticated);

    let payload: AccessTokenPayload;
    try {
      payload = await this.jwtService.verifyAsync<AccessTokenPayload>(token, {
        issuer: this.issuer,
        audience: this.audience,
        algorithms: [this.algorithm],
      });
    } catch {
      throw new BusinessError(BusinessErrorEnum.SecuritySessionExpired);
    }

    if (payload.typ !== 'access' || !payload.sub) {
      throw new BusinessError(BusinessErrorEnum.SecuritySessionExpired);
    }
    const user = await this.userRepository.findById(payload.sub);
    if (!user) throw new BusinessError(BusinessErrorEnum.SecuritySessionExpired);

    return new Actor(
      user.id,
      user.usernameValue.value,
      [...user.rolesValue.values],
      user.rolesValue.toPermissions(),
    );
  }
}
