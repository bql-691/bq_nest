import type { DomainEvent } from '../../../../shared/domain/domain_event.js';
import { DomainError } from '../../../../shared/domain/domain_error.js';
import { IEventBus } from '../../../../shared/ports/i_event_bus.js';
import { User } from '../../domain/entities/user.js';
import { PasswordHasher } from '../../domain/i_infra/ports/password_hasher.js';
import { TokenIssuer } from '../../domain/i_infra/ports/token_issuer.js';
import { IUserRepository } from '../../domain/i_infra/repositories/i_user_repository.js';
import { LoginCommand } from '../commands/login_command.js';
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
  issue(user: User): Promise<string> {
    return Promise.resolve(`token:${user.id}`);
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
    const application = new SecurityApplication(users, new FakeHasher(), new FakeTokens(), events);

    await application.register(new RegisterUserCommand('ada', 'secret1', 'secret1'));
    const result = await application.login(new LoginCommand('ada', 'secret1'));

    expect(result.token.startsWith('token:')).toBe(true);
    expect(result.user).toEqual({
      id: users.items[0]?.id,
      username: 'ada',
      roles: ['user'],
    });
    expect(result.user).not.toHaveProperty('passwordHash');
    expect(events.events).toHaveLength(1);
  });

  it('rejects a mismatched confirmation password', async () => {
    const application = new SecurityApplication(
      new InMemoryUsers(),
      new FakeHasher(),
      new FakeTokens(),
      new FakeEventBus(),
    );
    await expect(
      application.register(new RegisterUserCommand('ada', 'secret1', 'secret2')),
    ).rejects.toMatchObject({
      kind: 'validation',
      messageKey: 'security.err_password_mismatch',
    });
  });

  it('rejects a duplicated username', async () => {
    const application = new SecurityApplication(
      new InMemoryUsers(),
      new FakeHasher(),
      new FakeTokens(),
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
    const application = new SecurityApplication(users, new FakeHasher(), new FakeTokens(), events);

    await expect(application.login(new LoginCommand('ada', 'nope'))).rejects.toMatchObject({
      kind: 'unauthenticated',
      messageKey: 'security.err_invalid_credentials',
    });
    await expect(application.login(new LoginCommand('missing', 'secret1'))).rejects.toMatchObject({
      kind: 'unauthenticated',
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
    const application = new SecurityApplication(users, new FakeHasher(), new FakeTokens(), events);

    await expect(application.me(new GetUserProfileQuery('1'))).resolves.toEqual({
      id: '1',
      username: 'ada',
      roles: ['admin'],
    });
  });
});
