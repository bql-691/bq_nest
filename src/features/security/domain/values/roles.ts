import { DomainError } from '../../../../shared/domain/domain_error.js';
import { DomainErrorEnum } from '../../../../shared/domain/domain_error_enum.js';

export class Roles {
  private constructor(readonly values: readonly string[]) {}

  static create(raw: readonly string[] = ['user']): Roles {
    const values = [...new Set(raw.map((value) => value.trim()).filter(Boolean))];
    if (values.length === 0) {
      throw new DomainError(DomainErrorEnum.Validation, 'security.err_role_empty');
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
