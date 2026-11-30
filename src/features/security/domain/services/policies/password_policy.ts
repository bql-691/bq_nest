import { AppError } from '../../../../../shared/domain/app_error.js';

export class PasswordPolicy {
  static assertValid(password: string): void {
    if (password.length < 6) {
      throw AppError.unprocessable('security.err_password_length');
    }
  }
}
