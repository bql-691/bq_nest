import type { DomainErrorKind } from './domain_error_kind.type.js';

export class DomainError extends Error {
  constructor(
    readonly kind: DomainErrorKind,
    readonly messageKey: string,
    readonly details?: Record<string, unknown>,
  ) {
    super(messageKey);
    this.name = 'DomainError';
  }
}
