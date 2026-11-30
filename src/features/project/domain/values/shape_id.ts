import { BusinessError } from '../../../../shared/domain/business_error.js';
import { BusinessErrorEnum } from '../../../../shared/domain/business_error_enum.js';

export class ShapeId {
  private constructor(readonly value: string) {}

  static create(raw: string): ShapeId {
    const value = raw.trim();
    if (value.length === 0) {
      throw new BusinessError(BusinessErrorEnum.ProjectInvalid);
    }
    return new ShapeId(value);
  }

  static restore(value: string): ShapeId {
    return new ShapeId(value);
  }
}
