import { BusinessError } from '../../../../shared/domain/business_error.js';
import { BusinessErrorEnum } from '../../../../shared/domain/business_error_enum.js';

export class Username {
  private constructor(readonly value: string) {}

  static create(raw: string): Username {
    const value = raw.trim();
    if (value.length < 3) {
      throw new BusinessError(BusinessErrorEnum.SecurityUsernameTooShort);
    }
    return new Username(value);
  }

  static restore(value: string): Username {
    return new Username(value);
  }

  equals(other: Username): boolean {
    return this.value === other.value;
  }
}
