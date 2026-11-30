import { AppError } from '../../../../shared/domain/app_error.js';

export class Roles {
  private constructor(readonly values: readonly string[]) {}

  static create(raw: readonly string[] = ['user']): Roles {
    const values = [...new Set(raw.map((value) => value.trim()).filter(Boolean))];
    if (values.length === 0) {
      throw AppError.unprocessable('security.err_role_empty');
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
