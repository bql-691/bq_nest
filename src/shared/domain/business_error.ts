import type { BusinessErrorEnum } from './business_error_enum.js';

export class BusinessError extends Error {
  constructor(
    readonly code: BusinessErrorEnum,
    readonly details?: Record<string, unknown>,
  ) {
    super(code);
    this.name = 'BusinessError';
  }
}
