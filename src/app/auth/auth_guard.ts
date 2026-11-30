import { CanActivate, ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import type { Actor } from '../../shared/contracts/actor.js';
import { IPrincipalReader, PRINCIPAL_READER } from './i_principal_reader.js';
import { IS_PUBLIC } from './public_decorator.js';
import { RequestContextService } from '../context/request_context_service.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @Inject(PRINCIPAL_READER) private principalReader: IPrincipalReader,
    private requestContext: RequestContextService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<Request & { user?: Actor }>();
    const actor = await this.principalReader.resolve(request);
    request.user = actor;
    this.requestContext.setActor(actor);
    return true;
  }
}
