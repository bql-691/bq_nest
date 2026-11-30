import type { Response } from 'express';

export function writeError(
  response: Response,
  input: { status: number; message: string; details?: Record<string, unknown> },
): void {
  response.status(input.status).json({
    code: input.status,
    message: input.message,
    data: null,
    ...(input.details ? { details: input.details } : {}),
  });
}
