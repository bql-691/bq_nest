import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { IPrincipalReader } from '../../../../app/auth/i_principal_reader.js';
import { Actor } from '../../../../shared/contracts/actor.js';
import { DomainError } from '../../../../shared/domain/domain_error.js';
import { IUserRepository } from '../../domain/i_infra/repositories/i_user_repository.js';

type AccessTokenPayload = {
  sub?: string;
};

@Injectable()
export class JwtPrincipalReader extends IPrincipalReader {
  constructor(
    private jwtService: JwtService,
    private userRepository: IUserRepository,
  ) {
    super();
  }

  async resolve(request: Request): Promise<Actor> {
    const header = request.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      throw new DomainError('unauthenticated', 'security.err_unauthenticated');
    }

    const token = header.slice('Bearer '.length).trim();
    if (!token) throw new DomainError('unauthenticated', 'security.err_unauthenticated');

    let payload: AccessTokenPayload;
    try {
      payload = await this.jwtService.verifyAsync<AccessTokenPayload>(token);
    } catch {
      throw new DomainError('unauthenticated', 'security.err_session_expired');
    }

    if (!payload.sub) throw new DomainError('unauthenticated', 'security.err_session_expired');
    const user = await this.userRepository.findById(payload.sub);
    if (!user) throw new DomainError('unauthenticated', 'security.err_session_expired');

    return new Actor(
      user.id,
      user.usernameValue.value,
      [...user.rolesValue.values],
      user.rolesValue.toPermissions(),
    );
  }
}
