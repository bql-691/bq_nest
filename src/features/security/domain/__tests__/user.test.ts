import { BusinessError } from '../../../../shared/domain/business_error.js';
import { User } from '../entities/user.js';
import { PasswordHash } from '../values/password_hash.js';
import { Roles } from '../values/roles.js';
import { Username } from '../values/username.js';

describe('User', () => {
  it('trims the username and keeps the roles', () => {
    const user = User.register({
      id: 'u1',
      username: Username.create('  ada  '),
      passwordHash: PasswordHash.create('hashed:secret1'),
      roles: Roles.create(['user']),
      now: 10,
    });

    expect(user.usernameValue.value).toBe('ada');
    expect(user.rolesValue.values).toEqual(['user']);
  });

  it('rejects a username shorter than 3 characters', () => {
    expect(() => Username.create(' ab ')).toThrow(BusinessError);
  });

  it('rejects an empty role list', () => {
    expect(() => Roles.create([])).toThrow(BusinessError);
  });

  it('lets an admin pass any permission check', () => {
    expect(Roles.create(['admin']).hasPermission('project:write')).toBe(true);
    expect(Roles.create(['user']).hasPermission('project:write')).toBe(false);
  });

  it('restores a user without re-validating the stored values', () => {
    const user = User.restore({
      id: 'u1',
      username: 'ada',
      passwordHash: 'hashed:secret1',
      roles: ['user'],
    });

    expect(user.passwordHashValue.value).toBe('hashed:secret1');
  });
});
