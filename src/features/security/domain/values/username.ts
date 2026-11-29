import { DomainError } from '../../../../shared/domain/domain_error.js';

export class Username {
  private constructor(readonly value: string) {}

  static create(raw: string): Username {
    const value = raw.trim();
    if (value.length < 3) {
      throw new DomainError('validation', 'security.err_username_length');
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
