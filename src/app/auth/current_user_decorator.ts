import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { Actor } from '../../shared/contracts/actor.js';
import { DomainError } from '../../shared/domain/domain_error.js';
import { DomainErrorEnum } from '../../shared/domain/domain_error_enum.js';

export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): Actor => {
  const request = ctx.switchToHttp().getRequest<Request & { user?: Actor }>();
  if (!request.user)
    throw new DomainError(DomainErrorEnum.Unauthenticated, 'security.err_unauthenticated');
  return request.user;
});
