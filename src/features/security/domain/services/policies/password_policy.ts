import { BusinessError } from '../../../../../shared/domain/business_error.js';
import { BusinessErrorEnum } from '../../../../../shared/domain/business_error_enum.js';

export class PasswordPolicy {
  static assertValid(password: string): void {
    if (password.length < 6) {
      throw new BusinessError(BusinessErrorEnum.SecurityPasswordTooShort);
    }
  }
}
