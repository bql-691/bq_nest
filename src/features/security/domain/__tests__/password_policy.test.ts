import { DomainError } from '../../../../shared/domain/domain_error.js';
import { PasswordPolicy } from '../services/policies/password_policy.js';

describe('PasswordPolicy', () => {
  it('accepts a password with 6 characters', () => {
    expect(() => PasswordPolicy.assertValid('secret')).not.toThrow();
  });

  it('rejects a password shorter than 6 characters', () => {
    expect(() => PasswordPolicy.assertValid('short')).toThrow(DomainError);
  });
});
