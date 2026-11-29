import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from '../../domain/entities/user.js';
import { TokenIssuer } from '../../domain/i_infra/ports/token_issuer.js';

@Injectable()
export class JwtTokenIssuer extends TokenIssuer {
  constructor(private jwtService: JwtService) {
    super();
  }

  issue(user: User): Promise<string> {
    return this.jwtService.signAsync({
      sub: user.id,
      username: user.usernameValue.value,
      roles: user.rolesValue.values,
    });
  }
}
