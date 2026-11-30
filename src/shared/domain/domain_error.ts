import { DomainErrorEnum } from './domain_error_enum.js';

export class DomainError extends Error {
  constructor(
    readonly type: DomainErrorEnum,
    readonly messageKey: string,
    readonly details?: Record<string, unknown>,
  ) {
    super(messageKey);
    this.name = 'DomainError';
  }
}
