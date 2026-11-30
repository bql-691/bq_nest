import { DomainError } from '../../../../shared/domain/domain_error.js';
import { DomainErrorEnum } from '../../../../shared/domain/domain_error_enum.js';

export class ProjectId {
  private constructor(readonly value: string) {}

  static create(raw: string): ProjectId {
    const value = raw.trim();
    if (value.length === 0) {
      throw new DomainError(DomainErrorEnum.Validation, 'project.err_invalid');
    }
    return new ProjectId(value);
  }

  static restore(value: string): ProjectId {
    return new ProjectId(value);
  }

  equals(other: ProjectId): boolean {
    return this.value === other.value;
  }
}
