import { DomainError } from '../../../../shared/domain/domain_error.js';
import { DomainErrorEnum } from '../../../../shared/domain/domain_error_enum.js';
import { ShapeId } from '../values/shape_id.js';

export class LineShape {
  private constructor(
    readonly id: ShapeId,
    readonly x1: number,
    readonly y1: number,
    readonly x2: number,
    readonly y2: number,
  ) {}

  static create(input: { id: ShapeId; x1: number; y1: number; x2: number; y2: number }): LineShape {
    for (const value of [input.x1, input.y1, input.x2, input.y2]) {
      if (!Number.isFinite(value)) {
        throw new DomainError(DomainErrorEnum.Validation, 'project.err_invalid');
      }
    }
    return new LineShape(input.id, input.x1, input.y1, input.x2, input.y2);
  }

  static restore(input: { id: string; x1: number; y1: number; x2: number; y2: number }): LineShape {
    return new LineShape(ShapeId.restore(input.id), input.x1, input.y1, input.x2, input.y2);
  }
}
