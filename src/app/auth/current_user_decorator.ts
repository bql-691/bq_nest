import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { Actor } from '../../shared/contracts/actor.js';
import { AppError } from '../../shared/domain/app_error.js';

export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): Actor => {
  const request = ctx.switchToHttp().getRequest<Request & { user?: Actor }>();
  if (!request.user) throw AppError.unauthorized('security.err_unauthenticated');
  return request.user;
});
