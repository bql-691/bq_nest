import { DomainError } from '../../../../shared/domain/domain_error.js';
import { DomainErrorEnum } from '../../../../shared/domain/domain_error_enum.js';

export class PasswordHash {
  private constructor(readonly value: string) {}

  static create(raw: string): PasswordHash {
    if (raw.length === 0) {
      throw new DomainError(DomainErrorEnum.Validation, 'security.err_password_length');
    }
    return new PasswordHash(raw);
  }

  static restore(value: string): PasswordHash {
    return new PasswordHash(value);
  }
}
