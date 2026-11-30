import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Injectable,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { httpStatusByDomainErrorEnum } from './http_status_by_domain_error_enum.js';
import { httpMessageKeyByStatus } from './http_message_key_by_status.js';
import { DomainError } from '../../shared/domain/domain_error.js';
import { I18n, resolveLanguage } from '../i18n/i18n.js';

@Injectable()
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(private readonly i18n: I18n) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const language = resolveLanguage(request.headers['accept-language']);

    if (exception instanceof DomainError) {
      const status = httpStatusByDomainErrorEnum[exception.type];
      response.status(status).json({
        code: status,
        message: this.i18n.translateMessage(exception.messageKey, language),
        data: null,
        ...(exception.details ? { details: exception.details } : {}),
      });
      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const rawMessage = exceptionMessage(exception);
      const parts = rawMessage.split('; ');
      const messageKey =
        parts.every((part) => this.i18n.has(part, language)) && parts.length > 0
          ? rawMessage
          : (httpMessageKeyByStatus[status] ?? 'common.http_error');
      response.status(status).json({
        code: status,
        message: this.i18n.translateMessage(messageKey, language),
        data: null,
      });
      return;
    }

    this.logger.error(exception);
    response.status(500).json({
      code: 500,
      message: this.i18n.translate('common.server_error', language),
      data: null,
    });
  }
}

function exceptionMessage(exception: HttpException): string {
  const raw = exception.getResponse();
  if (typeof raw === 'string') return raw;
  if (typeof raw === 'object' && raw && 'message' in raw) {
    const message = raw.message;
    if (Array.isArray(message)) return message.map(String).join('; ');
    if (typeof message === 'string') return message;
  }
  return exception.message;
}
