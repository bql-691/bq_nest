import { DomainError } from '../../../../../shared/domain/domain_error.js';

export class PasswordPolicy {
  static assertValid(password: string): void {
    if (password.length < 6) {
      throw new DomainError('validation', 'security.err_password_length');
    }
  }
}
