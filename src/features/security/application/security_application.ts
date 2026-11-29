import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { DomainError } from '../../../shared/domain/domain_error.js';
import { IEventBus } from '../../../shared/ports/i_event_bus.js';
import { User } from '../domain/entities/user.js';
import { PasswordHasher } from '../domain/i_infra/ports/password_hasher.js';
import { TokenIssuer } from '../domain/i_infra/ports/token_issuer.js';
import { IUserRepository } from '../domain/i_infra/repositories/i_user_repository.js';
import { PasswordPolicy } from '../domain/services/policies/password_policy.js';
import { PasswordHash } from '../domain/values/password_hash.js';
import { Roles } from '../domain/values/roles.js';
import { Username } from '../domain/values/username.js';
import type { LoginCommand } from './commands/login_command.js';
import type { RegisterUserCommand } from './commands/register_user_command.js';
import type { GetUserProfileQuery } from './queries/get_user_profile_query.js';
import { UserProfileReadModel } from './read_models/user_profile_read_model.js';
import type { LoginResult } from './results/login_result.js';

@Injectable()
export class SecurityApplication {
  constructor(
    private userRepository: IUserRepository,
    private passwordHasher: PasswordHasher,
    private tokenIssuer: TokenIssuer,
    private eventBus: IEventBus,
  ) {}

  async register(command: RegisterUserCommand): Promise<void> {
    const username = Username.create(command.username);
    PasswordPolicy.assertValid(command.password);
    if (command.password !== command.confirmPassword) {
      throw new DomainError('validation', 'security.err_password_mismatch');
    }

    const existing = await this.userRepository.findByUsername(username.value);
    if (existing) throw new DomainError('conflict', 'security.err_username_exists');

    const passwordHash = await this.passwordHasher.hash(command.password);
    const user = User.register({
      id: randomUUID(),
      username,
      passwordHash: PasswordHash.create(passwordHash),
      roles: Roles.default(),
      now: Date.now(),
    });
    await this.userRepository.save(user);
    for (const event of user.pullEvents()) {
      await this.eventBus.publish(event);
    }
  }

  async login(command: LoginCommand): Promise<LoginResult> {
    const user = await this.userRepository.findByUsername(command.username.trim());
    const matched =
      user !== null &&
      (await this.passwordHasher.verify(command.password, user.passwordHashValue.value));
    if (!user || !matched) {
      throw new DomainError('unauthenticated', 'security.err_invalid_credentials');
    }

    return {
      token: await this.tokenIssuer.issue(user),
      user: UserProfileReadModel.fromEntity(user),
    };
  }

  async me(query: GetUserProfileQuery): Promise<UserProfileReadModel> {
    const user = await this.userRepository.findById(query.actorId);
    if (!user) throw new DomainError('unauthenticated', 'security.err_session_expired');
    return UserProfileReadModel.fromEntity(user);
  }
}
