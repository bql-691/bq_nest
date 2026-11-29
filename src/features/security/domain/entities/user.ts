import type { DomainEvent } from '../../../../shared/domain/domain_event.js';
import { UserRegisteredEvent } from '../events/user_registered_event.js';
import { PasswordHash } from '../values/password_hash.js';
import { Roles } from '../values/roles.js';
import { Username } from '../values/username.js';

export class User {
  private constructor(
    readonly id: string,
    private username: Username,
    private passwordHash: PasswordHash,
    private roles: Roles,
    private readonly events: DomainEvent[] = [],
  ) {}

  static register(input: {
    id: string;
    username: Username;
    passwordHash: PasswordHash;
    roles: Roles;
    now: number;
  }): User {
    const user = new User(input.id, input.username, input.passwordHash, input.roles);
    user.events.push(new UserRegisteredEvent(input.id, input.username.value, input.now));
    return user;
  }

  static restore(input: {
    id: string;
    username: string;
    passwordHash: string;
    roles: string[];
  }): User {
    return new User(
      input.id,
      Username.restore(input.username),
      PasswordHash.restore(input.passwordHash),
      Roles.restore(input.roles),
    );
  }

  pullEvents(): readonly DomainEvent[] {
    const events = [...this.events];
    this.events.length = 0;
    return events;
  }

  hasPermission(permission: string): boolean {
    return this.roles.hasPermission(permission);
  }

  get usernameValue(): Username {
    return this.username;
  }

  get passwordHashValue(): PasswordHash {
    return this.passwordHash;
  }

  get rolesValue(): Roles {
    return this.roles;
  }
}
