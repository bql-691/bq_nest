import { AppError } from '../../../../shared/domain/app_error.js';

export class ShapeId {
  private constructor(readonly value: string) {}

  static create(raw: string): ShapeId {
    const value = raw.trim();
    if (value.length === 0) {
      throw AppError.unprocessable('project.err_invalid');
    }
    return new ShapeId(value);
  }

  static restore(value: string): ShapeId {
    return new ShapeId(value);
  }
}
