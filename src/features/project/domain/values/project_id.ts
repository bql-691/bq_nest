import { BusinessError } from '../../../../shared/domain/business_error.js';
import { BusinessErrorEnum } from '../../../../shared/domain/business_error_enum.js';

export class ProjectId {
  private constructor(readonly value: string) {}

  static create(raw: string): ProjectId {
    const value = raw.trim();
    if (value.length === 0) {
      throw new BusinessError(BusinessErrorEnum.ProjectInvalid);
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
