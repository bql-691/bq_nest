import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import type { Request } from 'express';
import { I18n, resolveLanguage } from '../i18n/i18n.js';
import { map, type Observable } from 'rxjs';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  constructor(private i18n: I18n) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const language = resolveLanguage(request.headers['accept-language']);
    return next.handle().pipe(
      map((data: unknown) => {
        if (isApiBody(data)) return data;
        return {
          code: 200,
          message: this.i18n.translate('common.ok', language),
          data: data ?? null,
        };
      }),
    );
  }
}

function isApiBody(data: unknown): boolean {
  return (
    typeof data === 'object' &&
    data !== null &&
    'code' in data &&
    'data' in data &&
    typeof data.code === 'number'
  );
}
