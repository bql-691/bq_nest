import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Injectable } from '@nestjs/common';
import type { Request, Response } from 'express';
import { I18n, resolveLanguage } from '../i18n/i18n.js';
import { httpErrorCatalog } from './http_error_catalog.js';
import { writeError } from './write_error.js';

@Injectable()
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly i18n: I18n) {}

  catch(exception: HttpException, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const status = exception.getStatus();
    const language = resolveLanguage(request.headers['accept-language']);
    const definition = httpErrorCatalog[status] ?? {
      code: 'http.error',
      messageKey: 'common.http_error',
    };
    const rawMessage = exceptionMessage(exception);
    const parts = rawMessage.split('; ');
    const message =
      parts.length > 0 && parts.every((part) => this.i18n.has(part, language))
        ? this.i18n.translateMessage(rawMessage, language)
        : this.i18n.translate(definition.messageKey, language);

    writeError(response, { status, code: definition.code, message });
  }
}

export function exceptionMessage(exception: HttpException): string {
  const raw = exception.getResponse();
  if (typeof raw === 'string') return raw;
  if (typeof raw === 'object' && raw && 'message' in raw) {
    const message = raw.message;
    if (Array.isArray(message)) return message.map(String).join('; ');
    if (typeof message === 'string') return message;
  }
  return exception.message;
}
