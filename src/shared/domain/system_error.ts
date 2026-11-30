import type { SystemErrorEnum } from './system_error_enum.js';

export class SystemError extends Error {
  constructor(
    readonly code: SystemErrorEnum,
    readonly details?: Record<string, unknown>,
  ) {
    super(code);
    this.name = 'SystemError';
  }
}
