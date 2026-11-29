import { DomainError } from '../../../../shared/domain/domain_error.js';

export class ProjectId {
  private constructor(readonly value: string) {}

  static create(raw: string): ProjectId {
    const value = raw.trim();
    if (value.length === 0) {
      throw new DomainError('validation', 'project.err_invalid');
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
