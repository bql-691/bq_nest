import { AppError } from '../../../../shared/domain/app_error.js';

export class PasswordHash {
  private constructor(readonly value: string) {}

  static create(raw: string): PasswordHash {
    if (raw.length === 0) {
      throw AppError.unprocessable('security.err_password_length');
    }
    return new PasswordHash(raw);
  }

  static restore(value: string): PasswordHash {
    return new PasswordHash(value);
  }
}
