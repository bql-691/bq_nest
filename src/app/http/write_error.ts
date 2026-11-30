import type { Response } from 'express';

export function writeError(
  response: Response,
  input: {
    status: number;
    code: string;
    message: string;
    details?: Record<string, unknown>;
  },
): void {
  response.status(input.status).json({
    code: input.status,
    error: input.code,
    message: input.message,
    data: null,
    ...(input.details ? { details: input.details } : {}),
  });
}
