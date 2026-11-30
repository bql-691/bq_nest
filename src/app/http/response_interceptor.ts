import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { I18n } from '../i18n/i18n.js';
import { RequestContextService } from '../context/request_context_service.js';
import { map, type Observable } from 'rxjs';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  constructor(
    private i18n: I18n,
    private requestContext: RequestContextService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const language = this.requestContext.language;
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
