import { DomainError } from '../../../../shared/domain/domain_error.js';
import { DomainErrorEnum } from '../../../../shared/domain/domain_error_enum.js';

export class ShapeId {
  private constructor(readonly value: string) {}

  static create(raw: string): ShapeId {
    const value = raw.trim();
    if (value.length === 0) {
      throw new DomainError(DomainErrorEnum.Validation, 'project.err_invalid');
    }
    return new ShapeId(value);
  }

  static restore(value: string): ShapeId {
    return new ShapeId(value);
  }
}
