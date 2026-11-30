import { BusinessError } from '../../../../shared/domain/business_error.js';
import { BusinessErrorEnum } from '../../../../shared/domain/business_error_enum.js';
import { ShapeId } from '../values/shape_id.js';

export class RectShape {
  private constructor(
    readonly id: ShapeId,
    readonly x: number,
    readonly y: number,
    readonly width: number,
    readonly height: number,
  ) {}

  static create(input: {
    id: ShapeId;
    x: number;
    y: number;
    width: number;
    height: number;
  }): RectShape {
    for (const value of [input.x, input.y, input.width, input.height]) {
      if (!Number.isFinite(value)) {
        throw new BusinessError(BusinessErrorEnum.ProjectInvalid);
      }
    }
    if (input.width <= 0 || input.height <= 0) {
      throw new BusinessError(BusinessErrorEnum.ProjectInvalid);
    }
    return new RectShape(input.id, input.x, input.y, input.width, input.height);
  }

  static restore(input: {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }): RectShape {
    return new RectShape(ShapeId.restore(input.id), input.x, input.y, input.width, input.height);
  }
}
