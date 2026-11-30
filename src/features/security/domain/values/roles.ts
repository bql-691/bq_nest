import { BusinessError } from '../../../../shared/domain/business_error.js';
import { BusinessErrorEnum } from '../../../../shared/domain/business_error_enum.js';

export class Roles {
  private constructor(readonly values: readonly string[]) {}

  static create(raw: readonly string[] = ['user']): Roles {
    const values = [...new Set(raw.map((value) => value.trim()).filter(Boolean))];
    if (values.length === 0) {
      throw new BusinessError(BusinessErrorEnum.SecurityRoleEmpty);
    }
    return new Roles(values);
  }

  static restore(raw: readonly string[]): Roles {
    return new Roles([...raw]);
  }

  static default(): Roles {
    return new Roles(['user']);
  }

  toPermissions(): ReadonlySet<string> {
    return new Set(this.values.includes('admin') ? ['*'] : this.values);
  }

  hasPermission(permission: string): boolean {
    return this.values.includes('admin') || this.values.includes(permission);
  }
}
