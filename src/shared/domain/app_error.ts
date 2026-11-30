export class AppError extends Error {
  private constructor(
    readonly status: number,
    readonly messageKey: string,
    readonly details?: Record<string, unknown>,
  ) {
    super(messageKey);
    this.name = 'AppError';
  }

  static badRequest(messageKey: string, details?: Record<string, unknown>): AppError {
    return new AppError(400, messageKey, details);
  }

  static unauthorized(messageKey: string, details?: Record<string, unknown>): AppError {
    return new AppError(401, messageKey, details);
  }

  static forbidden(messageKey: string, details?: Record<string, unknown>): AppError {
    return new AppError(403, messageKey, details);
  }

  static notFound(messageKey: string, details?: Record<string, unknown>): AppError {
    return new AppError(404, messageKey, details);
  }

  static conflict(messageKey: string, details?: Record<string, unknown>): AppError {
    return new AppError(409, messageKey, details);
  }

  static unprocessable(messageKey: string, details?: Record<string, unknown>): AppError {
    return new AppError(422, messageKey, details);
  }

  static internal(messageKey: string, details?: Record<string, unknown>): AppError {
    return new AppError(500, messageKey, details);
  }

  static unavailable(messageKey: string, details?: Record<string, unknown>): AppError {
    return new AppError(503, messageKey, details);
  }
}
