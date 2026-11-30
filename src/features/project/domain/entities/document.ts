import { BusinessError } from '../../../../shared/domain/business_error.js';
import { BusinessErrorEnum } from '../../../../shared/domain/business_error_enum.js';
import type { Shape } from './shape.type.js';

export class Document {
  private constructor(readonly shapes: readonly Shape[]) {}

  static empty(): Document {
    return new Document([]);
  }

  static create(shapes: readonly Shape[]): Document {
    const ids = new Set<string>();
    for (const shape of shapes) {
      const id = shape.id.value;
      if (ids.has(id)) {
        throw new BusinessError(BusinessErrorEnum.ProjectShapeDuplicate);
      }
      ids.add(id);
    }
    return new Document([...shapes]);
  }

  static restore(shapes: readonly Shape[]): Document {
    return new Document([...shapes]);
  }
}
