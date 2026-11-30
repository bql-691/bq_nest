import { BusinessError } from '../../../../shared/domain/business_error.js';
import { BusinessErrorEnum } from '../../../../shared/domain/business_error_enum.js';

export class PasswordHash {
  private constructor(readonly value: string) {}

  static create(raw: string): PasswordHash {
    if (raw.length === 0) {
      throw new BusinessError(BusinessErrorEnum.SecurityPasswordTooShort);
    }
    return new PasswordHash(raw);
  }

  static restore(value: string): PasswordHash {
    return new PasswordHash(value);
  }
}
