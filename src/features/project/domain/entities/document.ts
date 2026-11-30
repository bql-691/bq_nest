import { DomainError } from '../../../../shared/domain/domain_error.js';
import { DomainErrorEnum } from '../../../../shared/domain/domain_error_enum.js';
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
        throw new DomainError(DomainErrorEnum.Validation, 'project.err_shape_duplicate');
      }
      ids.add(id);
    }
    return new Document([...shapes]);
  }

  static restore(shapes: readonly Shape[]): Document {
    return new Document([...shapes]);
  }
}
