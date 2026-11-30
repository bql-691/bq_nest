import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { Actor } from '../../shared/contracts/actor.js';
import { BusinessError } from '../../shared/domain/business_error.js';
import { BusinessErrorEnum } from '../../shared/domain/business_error_enum.js';

export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): Actor => {
  const request = ctx.switchToHttp().getRequest<Request & { user?: Actor }>();
  if (!request.user) throw new BusinessError(BusinessErrorEnum.SecurityUnauthenticated);
  return request.user;
});
