import { DomainError } from '../../../../../shared/domain/domain_error.js';
import { DomainErrorEnum } from '../../../../../shared/domain/domain_error_enum.js';

export class PasswordPolicy {
  static assertValid(password: string): void {
    if (password.length < 6) {
      throw new DomainError(DomainErrorEnum.Validation, 'security.err_password_length');
    }
  }
}
