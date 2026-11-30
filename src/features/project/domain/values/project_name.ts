import { BusinessError } from '../../../../shared/domain/business_error.js';
import { BusinessErrorEnum } from '../../../../shared/domain/business_error_enum.js';

export class ProjectName {
  private constructor(readonly value: string) {}

  static create(raw: string): ProjectName {
    const value = raw.trim();
    if (value.length === 0) {
      throw new BusinessError(BusinessErrorEnum.ProjectNameEmpty);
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
