import type { DomainEvent } from '../../../../shared/domain/domain_event.js';
import { DomainError } from '../../../../shared/domain/domain_error.js';
import { DomainErrorEnum } from '../../../../shared/domain/domain_error_enum.js';
import { IEventBus } from '../../../../shared/ports/i_event_bus.js';
import { RefreshToken } from '../../domain/entities/refresh_token.js';
import { User } from '../../domain/entities/user.js';
import { PasswordHasher } from '../../domain/i_infra/ports/password_hasher.js';
import { TokenIssuer } from '../../domain/i_infra/ports/token_issuer.js';
import type { IssuedTokens } from '../../domain/i_infra/ports/issued_tokens.type.js';
import type { RefreshTokenPayload } from '../../domain/i_infra/ports/refresh_token_payload.type.js';
import { IRefreshTokenRepository } from '../../domain/i_infra/repositories/i_refresh_token_repository.js';
import { IUserRepository } from '../../domain/i_infra/repositories/i_user_repository.js';
import { LoginCommand } from '../commands/login_command.js';
import { RefreshTokenCommand } from '../commands/refresh_token_command.js';
import { RegisterUserCommand } from '../commands/register_user_command.js';
import { GetUserProfileQuery } from '../queries/get_user_profile_query.js';
import { SecurityApplication } from '../security_application.js';

class InMemoryUsers extends IUserRepository {
  readonly items: User[] = [];

  findByUsername(username: string): Promise<User | null> {
    return Promise.resolve(
      this.items.find((user) => user.usernameValue.value === username) ?? null,
    );
  }

  findById(id: string): Promise<User | null> {
    return Promise.resolve(this.items.find((user) => user.id === id) ?? null);
  }

  save(user: User): Promise<void> {
    this.items.push(user);
    return Promise.resolve();
  }
}

class FakeHasher extends PasswordHasher {
  hash(plain: string): Promise<string> {
    return Promise.resolve(`hashed:${plain}`);
  }

  verify(plain: string, passwordHash: string): Promise<boolean> {
    return Promise.resolve(passwordHash === `hashed:${plain}`);
  }
}

class FakeTokens extends TokenIssuer {
  private sequence = 0;
  private readonly refreshTokens = new Map<string, RefreshTokenPayload>();

  issue(user: User): Promise<IssuedTokens> {
    this.sequence += 1;
    const refreshTokenId = `refresh-${this.sequence}`;
    const refreshToken = `refresh-token:${user.id}:${refreshTokenId}`;
    this.refreshTokens.set(refreshToken, { userId: user.id, tokenId: refreshTokenId });
    return Promise.resolve({
      accessToken: `token:${user.id}`,
      refreshToken,
      refreshTokenId,
      refreshExpiresAt: new Date(Date.now() + 60_000),
    });
  }

  verifyRefresh(token: string): Promise<RefreshTokenPayload> {
    const payload = this.refreshTokens.get(token);
    if (!payload) throw new Error('unknown refresh token');
    return Promise.resolve(payload);
  }
}

class InMemoryRefreshTokens extends IRefreshTokenRepository {
  private readonly items = new Map<string, { token: RefreshToken; revoked: boolean }>();

  save(token: RefreshToken): Promise<void> {
    this.items.set(token.id, { token, revoked: false });
    return Promise.resolve();
  }

  findById(id: string): Promise<RefreshToken | null> {
    const row = this.items.get(id);
    if (!row) return Promise.resolve(null);
    return Promise.resolve(
      RefreshToken.restore({
        id: row.token.id,
        userId: row.token.userId,
        expiresAt: row.token.expiresAt,
        revokedAt: row.revoked ? new Date() : null,
        replacedBy: null,
      }),
    );
  }

  revoke(id: string): Promise<boolean> {
    const row = this.items.get(id);
    if (!row || row.revoked) return Promise.resolve(false);
    row.revoked = true;
    return Promise.resolve(true);
  }

  revokeAllForUser(userId: string): Promise<void> {
    for (const row of this.items.values()) {
      if (row.token.userId === userId) row.revoked = true;
    }
    return Promise.resolve();
  }
}

class FakeEventBus extends IEventBus {
  readonly events: DomainEvent[] = [];

  publish(event: DomainEvent): Promise<void> {
    this.events.push(event);
    return Promise.resolve();
  }
}

describe('SecurityApplication', () => {
  it('registers a user and logs in with the same password', async () => {
    const users = new InMemoryUsers();
    const events = new FakeEventBus();
    const application = new SecurityApplication(
      users,
      new FakeHasher(),
      new FakeTokens(),
      new InMemoryRefreshTokens(),
      events,
    );

    await application.register(new RegisterUserCommand('ada', 'secret1', 'secret1'));
    const result = await application.login(new LoginCommand('ada', 'secret1'));

    expect(result.accessToken.startsWith('token:')).toBe(true);
    expect(result.refreshToken).toContain('refresh-token:');
    expect(result.user).toEqual({
      id: users.items[0]?.id,
      username: 'ada',
      roles: ['user'],
    });
    expect(result.user).not.toHaveProperty('passwordHash');
    expect(events.events).toHaveLength(1);
  });

  it('rotates a refresh token once', async () => {
    const users = new InMemoryUsers();
    const tokens = new FakeTokens();
    const refreshTokens = new InMemoryRefreshTokens();
    const application = new SecurityApplication(
      users,
      new FakeHasher(),
      tokens,
      refreshTokens,
      new FakeEventBus(),
    );

    await application.register(new RegisterUserCommand('ada', 'secret1', 'secret1'));
    const login = await application.login(new LoginCommand('ada', 'secret1'));
    const rotated = await application.refresh(new RefreshTokenCommand(login.refreshToken));

    expect(rotated.accessToken.startsWith('token:')).toBe(true);
    expect(rotated.refreshToken).not.toBe(login.refreshToken);
    await expect(
      application.refresh(new RefreshTokenCommand(login.refreshToken)),
    ).rejects.toMatchObject({
      type: DomainErrorEnum.Unauthenticated,
      messageKey: 'security.err_session_expired',
    });
  });

  it('rejects a mismatched confirmation password', async () => {
    const application = new SecurityApplication(
      new InMemoryUsers(),
      new FakeHasher(),
      new FakeTokens(),
      new InMemoryRefreshTokens(),
      new FakeEventBus(),
    );
    await expect(
      application.register(new RegisterUserCommand('ada', 'secret1', 'secret2')),
    ).rejects.toMatchObject({
      type: DomainErrorEnum.Validation,
      messageKey: 'security.err_password_mismatch',
    });
  });

  it('rejects a duplicated username', async () => {
    const application = new SecurityApplication(
      new InMemoryUsers(),
      new FakeHasher(),
      new FakeTokens(),
      new InMemoryRefreshTokens(),
      new FakeEventBus(),
    );
    await application.register(new RegisterUserCommand('ada', 'secret1', 'secret1'));
    await expect(
      application.register(new RegisterUserCommand('ada', 'secret1', 'secret1')),
    ).rejects.toBeInstanceOf(DomainError);
  });

  it('hides whether the username exists when the password is wrong', async () => {
    const users = new InMemoryUsers();
    users.items.push(
      User.restore({
        id: '1',
        username: 'ada',
        passwordHash: 'hashed:secret1',
        roles: ['user'],
      }),
    );
    const events = new FakeEventBus();
    const application = new SecurityApplication(
      users,
      new FakeHasher(),
      new FakeTokens(),
      new InMemoryRefreshTokens(),
      events,
    );

    await expect(application.login(new LoginCommand('ada', 'nope'))).rejects.toMatchObject({
      type: DomainErrorEnum.Unauthenticated,
      messageKey: 'security.err_invalid_credentials',
    });
    await expect(application.login(new LoginCommand('missing', 'secret1'))).rejects.toMatchObject({
      type: DomainErrorEnum.Unauthenticated,
      messageKey: 'security.err_invalid_credentials',
    });
  });

  it('returns the current user read model', async () => {
    const users = new InMemoryUsers();
    users.items.push(
      User.restore({
        id: '1',
        username: 'ada',
        passwordHash: 'hashed:secret1',
        roles: ['admin'],
      }),
    );
    const events = new FakeEventBus();
    const application = new SecurityApplication(
      users,
      new FakeHasher(),
      new FakeTokens(),
      new InMemoryRefreshTokens(),
      events,
    );

    await expect(application.me(new GetUserProfileQuery('1'))).resolves.toEqual({
      id: '1',
      username: 'ada',
      roles: ['admin'],
    });
  });
});
