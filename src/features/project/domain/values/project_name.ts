import { DomainError } from '../../../../shared/domain/domain_error.js';
import { DomainErrorEnum } from '../../../../shared/domain/domain_error_enum.js';

export class ProjectName {
  private constructor(readonly value: string) {}

  static create(raw: string): ProjectName {
    const value = raw.trim();
    if (value.length === 0) {
      throw new DomainError(DomainErrorEnum.Validation, 'project.err_name_empty');
    }
    return new ProjectName(value);
  }

  static restore(value: string): ProjectName {
    return new ProjectName(value);
  }

  equals(other: ProjectName): boolean {
    return this.value === other.value;
  }
}
